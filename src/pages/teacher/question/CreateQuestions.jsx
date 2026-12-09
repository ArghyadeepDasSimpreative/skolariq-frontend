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

const CreateQuestions = () => {
  const [questions, setQuestions] = useState([{
    question_text: '',
    question_type: '',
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
        child_question_type: "", // "MCQ", "fill", or "multiple_correct"
        // child_question_explanation_text: "",
        child_question_options: ["", ""], // for MCQ and multiple correct types
        child_question_correct_answer: "",
        child_question_marks: "",
        child_question_weightage: "",
        child_question_negative_marks: ""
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
    {
      id: 1, label: "Image", value: "image"
    },
    { id: 2, label: "Video", value: "video" },
    {
      id: 3, label: "Textual", value: "textual"
    }
  ]
  const [codeQuestionsModalOpen, setCodeQuestionsModalOpen] = useState(false)

  const questionTypes = [{ label: "MCQ", value: "MCQ" }, { label: "Fill in the blanks", value: "fill" },
    , { label: "Multiple correct option", value: "multiple_correct" }, { label: "Grouped Question", value: "grouped" },
  {
    label: "Code", value: "code"
  }
  ]

  const contextTypeConfig = { label: "label", key: "value" }

  const config = { label: 'name', key: 'child_institute_id' };

  const fetchInitialData = async () => {
    try {
      setLoading(true);
      const [levelResponse, codingQuestionsResponse] = await Promise.all([

        fetchLevel(),
        fetchCodingQuestions()
      ]);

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
        i === index
          ? {
            ...q,
            [field]: value,
          }
          : q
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
        console.log("hihihihi", q)
        if (i !== questionIndex) return q;

        const updatedOptions = [...q.options];
        updatedOptions[optionIndex] = value;

        return {
          ...q,
          options: updatedOptions
        };
      });
    });
  };

  const addQuestion = () => {
    setQuestions([
      ...questions,
      {
        question_text: '',
        question_type: '',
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
            child_question_type: "", // "MCQ", "fill", or "multiple_correct"
            // child_question_explanation_text: "",
            child_question_options: ["", ""], // for MCQ and multiple correct types
            child_question_correct_answer: "",
            child_question_marks: "",
            child_question_weightage: "",
            child_question_negative_marks: ""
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
          // child_question_explanation_text: "",
          child_question_options: ["", ""],
          child_question_correct_answer: "",
          child_question_marks: "",
          child_question_weightage: ""
        };

        return {
          ...q,
          child_questions: [...q.child_questions, newChild]
        };
      })
    );
    toast.success("New sub question added under question " + (index + 1));
  };

  const deleteOption = (questionIndex, optionIndex) => {
    console.log(optionIndex)
    setQuestions(prevQuestions =>
      prevQuestions.map((question, qIndex) => {
        if (qIndex === questionIndex) {
          const updatedOptions = question.options.filter((_, idx) => idx !== optionIndex);
          return {
            ...question,
            options: updatedOptions,
          };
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

        return {
          ...q,
          child_questions: updatedChildren
        };
      })
    );
  };

  const handleChildQuestionChange = (questionIndex, childIndex, field, value) => {
    console.log("enerting not allowed")
    setQuestions(prevQuestions =>
      prevQuestions.map((q, i) => {
        if (i !== questionIndex) return q;

        else {
          const updatedChildQuestions = q.child_questions.map((child, ci) => {
            if (ci !== childIndex) return child;
            else {
              return {
                ...child,
                [field]: value
              };
            }
          });

          return {
            ...q,
            child_questions: updatedChildQuestions
          };
        } s
      })
    );
  };

  const addOptionToChildQuestion = (questionIndex, childIndex) => {
    setQuestions((prevQuestions) => {
      return prevQuestions.map((q, i) => {
        if (i !== questionIndex) return q;

        const updatedChildQuestions = q.child_questions.map((child, ci) => {
          if (ci !== childIndex) return child;

          return {
            ...child,
            child_question_options: [...child.child_question_options, ""]
          };
        });

        return {
          ...q,
          child_questions: updatedChildQuestions
        };
      });
    });
  };


  const handleChildMultiCorrectChange = (questionIndex, childIndex, optionValue, isChecked) => {
    setQuestions((prevQuestions) => {
      const updatedQuestions = [...prevQuestions];
      const childQuestion = updatedQuestions[questionIndex].child_questions[childIndex];

      // Ensure correct_answer is an array
      if (!Array.isArray(childQuestion.child_question_correct_answer)) {
        childQuestion.child_question_correct_answer = [];
      }

      if (isChecked) {
        console.log("questionIndex", questionIndex, "childIndex", childIndex, "optionValue", optionValue, "checked", isChecked)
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

      // Make sure the options array exists
      if (!Array.isArray(childQuestion.child_question_options)) {
        childQuestion.child_question_options = [];
      }

      childQuestion.child_question_options[optionIndex] = newValue;

      // Update the state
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

      // Remove the option at the specified index
      childOptions.splice(optIndex, 1);

      // Also update the correct answer if it becomes invalid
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
        console.log("tags is array")
        question.tags = question.tags.filter((_, i) => i !== tagIndex);
      }

      updated[index] = question;
      console.log("after deletion the updated is ", updated)
      return updated;
    });
  }

  const validateAll = () => {
    // if (!selectedInstitute) {
    //   toast.error("Please select an institute");
    //   return false;
    // }

    if (Object.keys(selectedLevels).length <= 0) {
      toast.error("Please select level");
      return false;
    }

    for (let i = 0; i < questions.length; i++) {
      const q = questions[i];

      let baseFields;

      if (q.question_type === "grouped") {
        baseFields = ['question_text', 'question_type', 'difficulty', 'answer_explanation_text', 'question_context_type', 'tags'];
      }
      else if (q.question_type == "code") {
        baseFields = ['question_type', 'difficulty', 'marks', 'answer_explanation_text', 'question_context_type', 'tags'];
      }
      else baseFields = ['question_text', 'question_type', 'difficulty', 'marks', 'answer_explanation_text', 'question_context_type', 'tags'];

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
          // Grouped question - validate sub questions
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
              'child_question_negative_marks'
            ];

            for (const field of childFields) {
              if (!child[field] || child[field].toString().trim() === '') {
                toast.error(`Missing '${field}' in sub question ${j + 1} of question ${i + 1}`);
                return false;
              }
            }

            // Validate options and correct answer if type requires it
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

      if (!validateAll()) return;

      const user_id = JSON.parse(localStorage.getItem("userData")).user_id;

      const formattedQuestions = questions.map((q, idx) => {
        return {
          question_text: q.question_text,
          question_type: q.question_type,
          difficulty: q.difficulty,
          code_question_id: q.question_type == "code" ? q.code_question_id : null,
          question_context_type: q.question_context_type,
          tag: q.tags.length > 1 ? q.tags.join(",") : q.tags[0],
          marks: q.question_type == "grouped" ? null : parseFloat(q.marks || 0),
          weightage: q.question_type == "grouped" ? null : parseFloat(q.weightage || 0),
          negative_marks: q.question_type == "grouped" ? null : parseFloat(q.negative_marks || 0),
          flag: false,
          order_number: idx + 1,
          answers: (q.question_type == "MCQ" || q.question_type == "multiple_correct") ? q.options : null,
          correct_answer: Array.isArray(q.correct_answer) ? q.correct_answer : [q.correct_answer],
          answer_explanation_text: q.answer_explanation_text,
          answer_explanation_image: "",
          child_questions: q.question_type == "grouped" ? q.child_questions.map(question => ({
            question_text: question.child_question_text,
            question_type: question.child_question_type,
            marks: parseFloat(question.child_question_marks || 0),
            weightage: parseFloat(question.child_question_weightage || 0),
            negative_marks: parseFloat(question.child_question_negative_marks || 0),
            answers: question.child_question_options,
            correct_answer: Array.isArray(question.child_question_correct_answer) ? question.child_question_correct_answer : [question.child_question_correct_answer],
            // answer_explanation_text: question.child_question_explanation_text,
          })
          )
            :
            null
        };
      });

      const payload = {
        user_id:  JSON.parse(localStorage.getItem("userData")).user_id,
        institute_id: JSON.parse(localStorage.getItem("userData")).selectedInstituteId,
        levels: selectedLevels,
        questions: formattedQuestions
      };

      console.log("Final Payload:", payload);
      const response = await createQuestion(payload);
      if (response.success) {
        toast.success("Questions created successfully.");
        setTimeout(() => navigate("/teacher/questions"), 1000);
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
    setSelectedInstitute(institute);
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

  const handleAddTestCase = (questionIndex) => {
    setQuestions(prevQuestions => {
      const updatedQuestions = [...prevQuestions];
      console.log(updatedQuestions[questionIndex])
      updatedQuestions[questionIndex].test_cases.push({
        input: "",
        output: ""
      });
      return (updatedQuestions);
    });
  };

  const getCodingQuestionWithId = (questionId) => {
    let questionFound =  selectedCodingQuestions.find(question => question.questionId == questionId);
    return questionFound;
  }

  useEffect(() => {
    fetchInitialData();
  }, []);


  useEffect(() => {
    const isInvalid = questions.some(question => {
      const {
        question_text,
        question_type,
        difficulty,
        marks,
        options,
        correct_answer,
        answer_explanation_text,
        negative_marks,
        weightage,
        tags,
        question_context_type,
        child_questions
      } = question;

      // Check main question fields (always)
      if (
        !question_text ||
        !question_type ||
        !difficulty ||
        !marks ||
        !Array.isArray(options) || options.some(opt => !opt) ||
        !correct_answer ||
        !answer_explanation_text ||
        !negative_marks ||
        !weightage ||
        !question_context_type ||
        !Array.isArray(tags) || tags.some(tag => !tag)
      ) {
        return true;
      }

      // Only validate child_questions if grouped
      if (question_type === "grouped") {
        return child_questions.some(child => {
          const {
            child_question_text,
            child_question_type,
            child_question_options,
            child_question_correct_answer,
            child_question_marks,
            child_question_weightage,
            child_question_negative_marks
          } = child;

          return (
            !child_question_text ||
            !child_question_type ||
            !Array.isArray(child_question_options) || child_question_options.some(opt => !opt) ||
            !child_question_correct_answer ||
            !child_question_marks ||
            !child_question_weightage ||
            !child_question_negative_marks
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
  }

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



  return (

    <RootLayout title={"Create Questions"}>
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
            <CodeQuestionViewr questions={codingQuestions} onConfirm={(question) => handleCodingQuestionselect(question, tempCodingQuestionId)} />
          </ModalComponent>
          <div className="flex items-start justify-between">
            <div className="flex flex-col justify-between gap-3 items-start">
              {/* <CustomSelect data={institutes} config={config} label={"Select an Institute"} onSelect={handleInstituteSelect} /> */}
              {/* {selectedInstitute && (
                <div className='flex flex-col gap-2 items-start my-2'>
                  <span className='text-sm'>Adding questions for</span>
                  <span className="bg-blue-500 text-white px-3 py-1 rounded-md text-sm">
                    {selectedInstitute.label}
                  </span>
                </div>
              )} */}
              {
                <div className='flex flex-wrap gap-4'>
                  <MultiLevelSubjectSelect levelTree={levelTree} onChange={setSelectedLevels} />
                </div>
              }
            </div>

            <Button label="Add More Question" onClick={addQuestion} className="ml-auto" variant="primary" />

          </div>
          <form onSubmit={handleSubmit} className="mt-4 space-y-8">
            {questions.map((q, index) => (
              <div key={index} className="border border-orange-600 rounded-md p-4 shadow-sm space-y-4 bg-orange-100">
                <div className='flex justify-between w-full items-center'>
                  <h3 className="font-semibold text-lg">Question {index + 1}</h3>
                  <div className='flex justify-between items-center gap-2'>
                    <button type='button' className={` flex justify-between items-center ${questions.length > 1 ? "bg-red-500 text-red-200 hover:bg-red-200 hover:text-red-500 cursor-pointer" : "bg-gray-500 text-gray-200 cursor-not-allowed"}  transition-all duration-200 rounded-sm px-2 py-1 gap-2`} onClick={() => deleteQuestionFromList(index)}>
                      <FaRegTrashAlt />
                      <span>Delete</span>
                    </button>
                    <button type='button' className={`cursor-pointer flex justify-between items-center ${q.minimised ? "bg-blue-500 text-blue-200 hover:bg-blue-200 hover:text-blue-500 cursor-pointer" : "bg-orange-500 text-orange-200 hover:bg-orange-200 hover:text-orange-500"}  transition-all duration-200 rounded-sm px-2 py-1 gap-2`} onClick={() => { handleChange(index, "minimised", !q.minimised) }}>
                      {q.minimised ? <IoMdExpand /> : <FiMinimize2 />}
                      <span>{q.minimised ? "Expand" : "Minimize"}</span>
                    </button>
                  </div>
                </div>


                {
                  q.minimised ? <div className='mt-3 inline-flex justify-center items-center gap-2 bg-orange-200 text-white px-3 py-1 rounded-md text-sm mx-auto'>
                    <span className='text-lg'>Question is minimized</span>
                    <FiMinimize2 className='text-2xl' />
                  </div> :
                    <>
                      {q.question_type != "code" ? <TextEditor
                        label="Question Text"
                        value={q.question_text}
                        onChange={(val) => handleChange(index, 'question_text', val)}
                      />
                        :
                        <p className='p-2 bg-white rounded-md border border-slate-300 inline-block mb-4'>
                          {
                            q.question_text ? q.question_text : "Please select a coding question to see it"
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
                        config={{ label: 'label', key: 'value' }}
                        label="Question Type"
                        value={q.question_type ? { label: q.question_type, value: q.question_type } : null}
                        onSelect={(val) => handleChange(index, 'question_type', val.value)}
                      />
                      {/* {
                  !q.question_type ? <span className="mb-5">Please selecet questoin type</span>
                    :
                    q.question_type == "MCQ" ? <span className="mb-5">Please select one option to proceed</span>
                      :
                      q.question_type == "multiple_correct" ? <span className="mb-5">Please select the option(s) to proceed</span>
                        :
                        <span className="mb-5">Please fill the correct answer</span>
                } */}
                      {
                        q.question_type == "code" && (
                          <Button onClick={()=>showCodeQuestions(index)} label={"Show Code Questions"} />
                        )
                      }
                      < CustomSelect
                        data={[{ label: "Easy", value: "Easy" }, { label: "Medium", value: "Medium" }, { label: "Hard", value: "Hard" }]}
                        config={{ label: 'label', key: 'value' }}
                        label="Difficulty"
                        value={q.difficulty ? { label: q.difficulty, value: q.difficulty } : null}
                        onSelect={(val) => handleChange(index, 'difficulty', val.value)}
                      />

                      <CustomSelect data={contextTypes}
                        config={contextTypeConfig}
                        label={"Please select the context type"}
                        onSelect={(val) => handleChange(index, 'question_context_type', val.value)}
                      />

                      {
                        q.question_type == "grouped" && <Button label="Add Sub Question" type="button" onClick={() => addChildQuestion(index)} className="mt-2" />
                      }

                      {
                        !q.question_type && <p className='bg-orange-300 p-4 rounded-md text-md max-w-[40vw] my-3'>Please select the question type to see the option(s)</p>
                      }

                      {(q.question_type === 'MCQ' || q.question_type === "multiple_correct") && (
                        <>
                          <div className='grid grid-cols-2 gap-10'>
                            {q.options.map((opt, optIndex) => {
                              const isSelected =
                                q.question_type === "MCQ"
                                  ? q.correct_answer === opt
                                  : Array.isArray(q.correct_answer) && q.correct_answer.includes(opt);

                              return (
                                <div key={optIndex} className='flex gap-5 justify-start items-center'>
                                  <TextEditor
                                    label={`Option ${optIndex + 1}`}
                                    value={opt}
                                    onChange={(val) => handleOptionChange(index, optIndex, val)}
                                  />

                                  {/* Tooltip Wrapper */}
                                  <div className="relative group">
                                    <div className="absolute -top-9 left-1/2 -translate-x-1/2 bg-black text-white text-xs px-3 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-50 whitespace-nowrap">
                                      Select as correct answer
                                    </div>

                                    {q.question_type === "MCQ" ? (
                                      <input
                                        type="radio"
                                        name={`correct_option_${index}`}
                                        value={opt}
                                        checked={q.correct_answer === opt}
                                        onChange={() => handleCorrectAnswerChange(index, opt)}
                                        className="w-5 h-5 text-blue-600 focus:ring-blue-500 border-gray-300 cursor-pointer"
                                      />
                                    ) : (
                                      <input
                                        type="checkbox"
                                        name={`correct_option_${index}_${optIndex}`}
                                        value={opt}
                                        checked={Array.isArray(q.correct_answer) && q.correct_answer.includes(opt)}
                                        onChange={(e) => handleMultiCorrectChange(index, opt, e.target.checked)}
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
                                      if (!isSelected) deleteOption(index, optIndex);
                                    }}
                                  />
                                </div>
                              );
                            })}

                          </div>
                          <Button label="Add Option" type="button" onClick={() => addOption(index)} className="mt-2" />
                        </>
                      )}


                      {
                        (q.question_type == "fill") && (
                          <TextEditor
                            label="Correct Answer"
                            value={q.correct_answer}
                            onChange={(val) => handleChange(index, 'correct_answer', val)}

                          />
                        )
                      }
                      {
                        q.question_type == "grouped" && (
                          <div className='flex flex-col gap-6'>
                            {
                              q.child_questions?.map((childQ, childIndex) => (
                                <div key={childIndex} className='border border-orange-700 rounded-md p-8 shadow-sm space-y-4 bg-orange-300'>
                                  <div className='flex justify-between w-full items-center'>
                                    <h3 className="font-semibold text-sm">Sub question {childIndex + 1}</h3>
                                    <button
                                      type='button'
                                      className={`flex justify-between items-center ${q.child_questions.length > 1
                                        ? "bg-red-500 text-red-200 hover:bg-red-200 hover:text-red-500 cursor-pointer"
                                        : "bg-gray-500 text-gray-200 cursor-not-allowed"} transition-all duration-200 rounded-sm px-2 py-1 gap-2`}
                                      onClick={() => deleteChildQuestion(index, childIndex)}
                                      disabled={q.child_questions.length <= 1}
                                    >
                                      <FaRegTrashAlt />
                                      <span>Delete</span>
                                    </button>
                                  </div>

                                  <TextEditor
                                    label="Sub Question Text"
                                    value={childQ.child_question_text}
                                    onChange={(val) => handleChildQuestionChange(index, childIndex, 'child_question_text', val)}
                                  />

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

                                  {(childQ.child_question_type === 'MCQ' || childQ.child_question_type === "multiple_correct") && (
                                    <>
                                      {childQ.child_question_options.map((opt, optIndex) => {
                                        const isSelected =
                                          childQ.child_question_type === "MCQ"
                                            ? childQ.child_question_correct_answer === opt
                                            : Array.isArray(childQ.child_question_correct_answer) && childQ.child_question_correct_answer.includes(opt);

                                        return (
                                          <div key={optIndex} className='flex gap-5 justify-start items-center'>
                                            <TextEditor
                                              label={`Option ${optIndex + 1}`}
                                              value={opt}
                                              onChange={(val) => handleChildOptionChange(index, childIndex, optIndex, val)}
                                            />

                                            <div className="relative group">
                                              <div className="absolute -top-9 left-1/2 -translate-x-1/2 bg-black text-white text-xs px-3 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-50 whitespace-nowrap">
                                                Select as correct answer
                                              </div>

                                              {childQ.child_question_type === "MCQ" ? (
                                                <input
                                                  type="radio"
                                                  name={`correct_option_${index}_${childIndex}`}
                                                  value={opt}
                                                  checked={childQ.child_question_correct_answer === opt}
                                                  onChange={() => handleChildCorrectAnswerChange(index, childIndex, opt)}
                                                  className="w-5 h-5 text-blue-600 focus:ring-blue-500 border-gray-300 cursor-pointer"
                                                />
                                              ) : (
                                                <input
                                                  type="checkbox"
                                                  name={`correct_option_${index}_${childIndex}_${optIndex}`}
                                                  value={opt}
                                                  checked={Array.isArray(childQ.child_question_correct_answer) && childQ.child_question_correct_answer.includes(opt)}
                                                  onChange={(e) => handleChildMultiCorrectChange(index, childIndex, opt, e.target.checked)}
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
                                                if (!isSelected) deleteChildOption(index, childIndex, optIndex);
                                              }}
                                            />
                                          </div>
                                        );
                                      })}
                                      <Button label="Add Option" type="button" onClick={() => addOptionToChildQuestion(index, childIndex)} className="mt-2" />
                                    </>
                                  )}

                                  {childQ.child_question_type === "fill" && (
                                    <TextEditor
                                      label="Correct Answer for the sub question"
                                      value={childQ.child_question_correct_answer}
                                      onChange={(val) =>
                                        handleChildCorrectAnswerChange(index, childIndex, "child_question_correct_answer", val)
                                      }
                                    />
                                  )}


                                  {/* <TextEditor
                                    label="Sub question Explanation Text"
                                    value={childQ.child_question_explanation_text}
                                    onChange={(val) => handleChildQuestionChange(index, childIndex, 'child_question_explanation_text', val)}
                                  /> */}

                                  <InputField
                                    label="Sub Question Marks"
                                    name="child_question_marks"
                                    type="number"
                                    value={childQ.child_question_marks}
                                    onChange={(e) => handleChildQuestionChange(index, childIndex, 'child_question_marks', e.target.value)}
                                  />

                                  <InputField
                                    label="Sub Question Weightage"
                                    type="number"
                                    name="child_question_weightage"
                                    value={childQ.child_question_weightage}
                                    onChange={(e) => handleChildQuestionChange(index, childIndex, 'child_question_weightage', e.target.value)}
                                  />

                                  <InputField
                                    label="Sub Question Negative Marks"
                                    type="number"
                                    name="child_question_negative_marks"
                                    value={childQ.child_question_negative_marks}
                                    onChange={(e) => handleChildQuestionChange(index, childIndex, 'child_question_negative_marks', e.target.value)}
                                  />
                                </div>

                              ))
                            }
                          </div>
                        )

                      }


                      <TextEditor
                        label="Answer Explanation Text"
                        value={q.answer_explanation_text}
                        onChange={(val) => handleChange(index, 'answer_explanation_text', val)}
                      />
                      {
                        q.question_type == "grouped" ? <span className="my-8 text-lg font-semibold">Grouped question's marks are only for the sub questions.</span> :
                          <>
                            <InputField label="Marks" name="marks" type="number" value={q.marks} onChange={(e) => handleChange(index, 'marks', e.target.value)} />
                            <InputField label="Weightage" type="number" name="weightage" value={q.weightage} onChange={(e) => handleChange(index, 'weightage', e.target.value)} />
                            <InputField label="Negative Marks" type="number" name="negative_marks" value={q.negative_marks} onChange={(e) => handleChange(index, 'negative_marks', e.target.value)} />
                          </>
                      }
                      <div className='"flex flex-col justify-between gap-2 items-start my-2'>
                        <div className="flex justify-between items-center">
                          <p className=''>Add tags</p>

                        </div>
                        <div className='grid grid-cols-3 gap-5'>
                          {
                            q.tags.map((tag, tagIndex) =>
                              <div className='flex justify-start items-center gap-4'>
                                <InputField label={`Tag ${tagIndex + 1}`} type='text' name="tags" value={tag} onChange={(e) => handleTagChange(index, tagIndex, e.target.value)} />
                                <FaRegTrashAlt
                                  className={`transition-all duration-300 h-7 w-7 rounded-sm p-1 ${q.tags.length < 2
                                    ? "text-gray-400 bg-gray-200 cursor-not-allowed"
                                    : "text-red-700 bg-red-300 hover:bg-red-700 hover:text-red-300 cursor-pointer"
                                    }`}
                                  onClick={() => {
                                    console.log("tagIndex is ", tagIndex, " and q.tags.length is ", q.tags.length)
                                    if (q.tags.length > 1) {
                                      handleDeleteTag(index, tagIndex);
                                    }
                                  }}
                                />
                              </div>)
                          }
                        </div>
                        <Button label={"Add new tag"} type='button' variant='text' onClick={() => handleAddTag(index)} className="text-sm" />
                      </div>

                    </>
                }


                {/* <InputField label="Question Order" type='number' name="order_id" value={q.order_id} onChange={(e) => handleChange(index, 'order_id', e.target.value)} /> */}

              </div>
            ))}
            {error && <p className="text-red-600 font-semibold text-sm mt-2 text-center">{error}</p>}
            <div className="text-right">
              <Button type="submit" label="Submit All Questions" isLoading={submitLoading} variant="primary" />

            </div>
          </form>
        </>
      )
      }
    </RootLayout >
  );
};

export default CreateQuestions;
