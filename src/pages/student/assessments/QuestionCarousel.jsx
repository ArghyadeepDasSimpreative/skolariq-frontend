import { useState, useEffect, useRef } from 'react';
import Button from '../../../components/Button';
import QuestionNavigator from './QuestionNavigator';
import Timer from '../../../components/Timer';
import { useNavigate } from 'react-router-dom';
import Swal from 'sweetalert2';
import HtmlRenderer from '../../../components/HtmlRenderer';
import { handleTemporaryAnswerSubmit } from '../../../api/exam/examApi';
import { toast } from 'react-toastify';
import { MdInfoOutline } from "react-icons/md";
import ModalComponent from '../../../components/Modal';
import ReportModal from './ReportModal';
import { RiFlagFill } from "react-icons/ri";
import { RiFlagOffFill } from "react-icons/ri";
import { MdQuiz } from "react-icons/md";
import QuestionsModal from './QuestionsModal';
import CodeEditor from '../../../components/CodeEditor';
import { extractCommaSeparatedValues } from '../../../utils/string';
import { checkCodeSyntax, submitCodingPracticeSession } from '../../../api/practice/practiceApi';

const QuestionCarousel = ({ questions = [], section, testId, onSubmit, examStatus, sectionWiseAnswers, setSectionWiseAnswers, currentSectionIndex, sectionNumber, startDate, endDate, schedule_id, sections, duration, section_type }) => {

  const [questionsList, setQuestionsList] = useState([]);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [cameraStream, setCameraStream] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(questions[0]);
  const [loading, setLoading] = useState({ next: false, previous: false, skip: false });
  const videoRef = useRef(null);
  const carouselRef = useRef(null);
  const [screenshot, setScreenshot] = useState(null);
  const [temporarySubmitLoading, setTemporarySubmitLoading] = useState(false);
  const [questionLoading, setQuestionLoading] = useState(true);
  const [currentQuestionFlagged, setCurrentQuestionFlagged] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [questionsModalOpen, setQuestionsModalOpen] = useState(false);
  const [codeRunLoading, setCodeRunLoading] = useState(false);
  const [runResponse, setRunResponse] = useState(null);

  const optionClass = "flex items-center gap-2 my-2 text-lg";
  const radioClass = "scale-150";

  useEffect(() => {
    setCurrentQuestion(questionsList && questionsList[current]);
    setCurrentQuestionFlagged(currentQuestion.flagged);
  }, [current])

  useEffect(() => {
    const prepareQuestions = () => {
      return new Promise((resolve) => {
        const updatedQuestions = questions.map((question, index) => ({
          serialNumber: index,
          ...question,
          visitStatus: index == 0 ? "visited" : "none",
          flagged: false,
          answered: false
        }));
        setQuestionsList(updatedQuestions);
        setCurrentQuestion(updatedQuestions[0])
        resolve();
      });
    };

    prepareQuestions().then(() => {
      setQuestionLoading(false);
    });
  }, []);


  const navigate = useNavigate();

  const updateAnswer = (questionId, newAnswers, type) => {

    setAnswers((prev) => {
      const otherAnswers = prev.filter((a) => a.questionId !== questionId);

      let formattedAnswers;
      let codingLangugae;

      if (type === 'multiple_correct') {
        formattedAnswers = Array.isArray(newAnswers) ? newAnswers : [newAnswers];
      } else if (type === 'mcq' || type === 'fill') {
        formattedAnswers = [newAnswers];
      }
      else if (type == "code") {
        formattedAnswers = newAnswers[0].answer;
        codingLangugae = newAnswers[0].language;
      } else {
        formattedAnswers = [newAnswers];
      }


      return [...otherAnswers, { questionId, type, answers: formattedAnswers, language: codingLangugae }];
    });
    let answerExists = (section_type == "coding" ? newAnswers[0].answer : type === 'multiple_correct' ? newAnswers : newAnswers[0]).length > 0;

    setQuestionsList((prevQuestions) =>
      prevQuestions.map((question) =>
        question[question.type == "static" ? "id" : "question_id"] === questionId
          ? { ...question, answered: answerExists }
          : question
      )
    );
  };


  const handleMCQChange = (question, option) => {
    updateAnswer(question.question_id, [option], "MCQ");
  };

  const handleTimeUp = async () => {
    console.log("jiii")
    await onSubmit(() => handleTemporayAnswer(currentSectionIndex + 1 >= sectionNumber ? "manual" : ""), "auto", section, questionsList);
    turnOffCamera();
  };

  useEffect(() => {
    const requestCamera = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: true });
        setCameraStream(stream);
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        Swal.fire("Camera access is required to continue the test.");
      }
    };

    requestCamera();

    return () => {

      turnOffCamera();
    };
  }, []);

  const turnOffCamera = () => {
    console.log("camera stream is ", cameraStream)
    if (cameraStream) {
      cameraStream.getTracks().forEach(track => {
        console.log(track)
        track.stop();
        cameraStream.removeTrack(track);
      });

      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
      setCameraStream(null);
    }
  };


  const handleSkip = async () => {
    await handleTemporayAnswer("skip");
    setQuestionsList(prev => {
      return prev.map((question, index) => {
        if (index === current + 2) {
          return { ...question, visitStatus: "visited" };
        }
        return question;
      });
    });
  };

  const handleNext = async () => {
    await handleTemporayAnswer("next");
    setQuestionsList(prev => {
      return prev.map((question, index) => {
        if (index === current + 1) {
          return { ...question, visitStatus: "visited" };
        }
        return question;
      });
    });
  };

  const handlePrevious = async () => {
    await handleTemporayAnswer("previous");
    setQuestionsList(prev => {
      return prev.map((question, index) => {
        if (index === current - 1) {
          return { ...question, visitStatus: "visited" };
        }
        return question;
      });
    });
  };


  const getAnswerGiven = (questionDetails, option, type) => {

    if (answers.length > 0) {
      const requiredAnswer = answers.find((a) => {
        // console.log("question id is ", a);
        return a.questionId === questionDetails[type == "static" ? "id" : "question_id"]
      }
      )

      if (type == "MCQ" || type == "code") {
        return requiredAnswer?.answers[0] == option;
      }
      else if (type == "multiple_correct") {
        return requiredAnswer?.answers[0].includes(option);
      }
      else if (type == "static") {
        return requiredAnswer?.answers;
      }
      else {

        return requiredAnswer?.answers[0];
      }

    }
    else {
      return false;
    }
  }

  const handleTemporayAnswer = async (type, questionIndex) => {
    try {
      console.log("hjkllhjkl")
      setLoading(prev => ({ ...prev, [type]: true }));
      setTemporarySubmitLoading(true);
      // console.log("submiting answers is ", answers, " and the type is ", type);

      let answersPayload = answers.map(answer => {
        const questionForAnswer = questionsList.find(q =>
          q.question_id === answer.questionId || q.id === answer.questionId
        );

        const questionId =
          questionForAnswer?.type === "static"
            ? questionForAnswer?.id
            : questionForAnswer?.question_id;

        return {
          question_id: questionId,
          question_name: questionForAnswer?.question_text || "",
          answer_given: answer.type == "code" ? answer.answers : answer.answers?.[0] || "",
          language: answer.language

        };
      });

      const thisSectionAnswers = {
        section_name: section,
        section_type,
        answers: answersPayload
      };

      const otherSectionAnswers =
        sectionWiseAnswers?.filter(ans => ans.section_name !== section) || [];

      setSectionWiseAnswers([thisSectionAnswers, ...otherSectionAnswers]);

      const payload = {
        test_id: testId,
        student_id: JSON.parse(localStorage.getItem("userData")).user_id,
        section_wise_answers: [thisSectionAnswers, ...otherSectionAnswers],
        exam_completed: (type === "auto" || type === "manual"),
        start_date: startDate,
        end_date: endDate,
        schedule_id
      };

      console.log("payload for temporary submit is ", payload.section_wise_answers);

      throw new Error("Testing error handling for temporary submit");

      const response = await handleTemporaryAnswerSubmit(payload);

      if (response.success) {
        if (type === "next") {
          setCurrent(prev => Math.min(prev + 1, questionsList.length - 1));
        } else if (type === "previous") {
          setCurrent(prev => Math.max(prev - 1, 0));
        } else if (type === "skip") {
          setCurrent(prev => Math.min(prev + 2, questionsList.length - 1));
        } else if (type === "auto") {
          Swal.fire('Your examination has ended. Thank you.');
          navigate('/student/my-tests');
        } else if (type === "navigation") {
          setCurrent(questionIndex);
        }
      } else {
        toast.error("Some error happened while submitting the answer.");
      }

    } catch (error) {
      // console.error(error);
      toast.error("Some error happened while submitting the answer.");
    } finally {
      setLoading({ next: false, previous: false, skip: false });
      setTemporarySubmitLoading(false);
    }
  };


  const handleMultipleCorrectChange = (question, option) => {
    const existing = answers.find(a => a.questionId === question.question_id);
    let updatedAnswers = [];

    if (existing) {
      if (existing.answers.includes(option)) {

        updatedAnswers = existing.answers.filter(ans => ans !== option);
      } else {
        updatedAnswers = [...existing.answers, option];
      }
    } else {
      updatedAnswers = [option];
    }

    updateAnswer(question.question_id, updatedAnswers);
  };

  function handleQuestionSelection(val) {
    setQuestionsList(prev => {
      return prev.map((question, index) => {
        if (index === val) {
          return { ...question, visitStatus: "visited" };
        }
        return question;
      });
    });

    handleTemporayAnswer("navigation", val);
  }


  const handleQuestionFlagging = (questionId) => {
    // console.log("entering twice")
    console.log("flagging's questoin list is ", questionsList)
    console.log()
    setQuestionsList(prev => {
      const updatedList = prev.map((question) => {
        // console.log("entering upper inner ", questionId)
        if (question[question.type == "static" ? "id" : "question_id"] === questionId) {
          if (question.answered) {
            toast.warning("This question cant be flagged. You have answered this question");

          }
          else {
            const newFlagged = !question.flagged;
            return { ...question, flagged: newFlagged };
          }
        }
        return question;
      });

      return updatedList;
    });
    setCurrentQuestionFlagged(!currentQuestionFlagged)
  };

  const handleOptionChange = (question, option, questionType) => {
    // console.log("question is ", question, " and option is ", option, " adn question type is ", questionType);
    // console.log("answers are ", answers)
    if (questionType === "multiple_correct") {
      const existing = answers.find(a => a.questionId === question.question_id);
      let updatedAnswers = [];

      if (existing) {
        if (existing.answers.includes(option)) {
          updatedAnswers = existing.answers.filter(ans => ans !== option);
        } else {
          updatedAnswers = [...existing.answers, option];
        }
      } else {
        updatedAnswers = [option];
      }

      updateAnswer(question[question.type == "static" ? "id" : "question_id"], updatedAnswers, questionType);
    } else {
      updateAnswer(question[question.type == "static" ? "id" : "question_id"], [option], questionType);
    }
  };

  const runCodeWithAPI = async () => {
    try {
      setCodeRunLoading(true);
      const answerFound = answers.find(answer => answer.questionId == currentQuestion.id);
      console.log(answerFound);
      const student_id = JSON.parse(localStorage.getItem("userData"))?.user_id;

      const payload = {
        language: answerFound.language,
        sourceCode: answerFound.answers
      };
      console.log("jijijii")
      const response = await checkCodeSyntax(payload);

      console.log("response is ", response);
      setRunResponse(response);
    }
    catch (err) {

    }
    finally {
      setCodeRunLoading(false)
    }

  }

  useEffect(function () {
    setRunResponse(null);
  }, [currentQuestion.id])



  useEffect(() => {
    setCurrentQuestionFlagged(currentQuestion.flagged)
  }, [currentQuestion.flagged])

  // console.log("questions option is ", answers)

  return (
    <>
      {
        questionLoading ? <p>...loading</p>
          :
          <>
            <div className='flex justify-center items-center gap-4'>
              {
                sections?.map(item => <div className={item == section ? "bg-orange-500 text-white px-3 py-2 rounded-md text-lg" : "text-orange-500 bg-white border border-orange-500  px-3 py-2 rounded-md text-lg"}>{item}</div>)
              }
            </div>
            <div ref={carouselRef} className="w-[80vw] mx-auto p-6 bg-white shadow rounded flex gap-8 relative">
              <ModalComponent isOpen={questionsModalOpen} onClose={() => setQuestionsModalOpen(false)}>
                <QuestionsModal questions={questions} />
              </ModalComponent>
              <ModalComponent isOpen={reportModalOpen} onClose={() => setReportModalOpen(false)}>
                <ReportModal questionId={currentQuestion?.serialNumber + 1} onClose={() => setReportModalOpen(false)} />
              </ModalComponent>
              {/* <div className="fixed bottom-4 right-4 w-48 h-36 border border-gray-400 rounded shadow overflow-hidden bg-black z-50">
                <video ref={videoRef} autoPlay muted className="w-full h-full object-cover" />
              </div> */}

              <div className="w-[200px] flex flex-col gap-4">
                <QuestionNavigator
                  questions={questionsList}
                  activeQuestion={current}
                  onSelectQuestion={(val) => handleQuestionSelection(val)}
                  loading={temporarySubmitLoading}
                />
              </div>

              <div className="flex-1 flex flex-col">
                <div className="flex justify-end gap-5">
                  <button className='h-[46px] bg-blue-100 text-blue-600 rounded-md px-4 py-2 cursor-pointer text-lg flex font-medium items-center gap-2' onClick={() => setQuestionsModalOpen(true)}><MdQuiz />  <span>See All Questions</span></button>
                  <button className='h-[46px] bg-red-100 text-red-500 rounded-md px-4 py-2 cursor-pointer text-lg flex font-medium items-center gap-2' onClick={() => setReportModalOpen(true)}><MdInfoOutline />  <span>Report an issue</span></button>
                  <Timer minutes={duration} onFinish={handleTimeUp} />
                  {/* <Timer minutes={2} onFinish={() => console.log("kokok")} /> */}
                </div>
                <h2 className="text-xl font-semibold mt-4">
                  Question {current + 1} of {questionsList.length}
                </h2>


                <div className="mb-6">

                  {/* <div className="flex gap-8 text-sm text-gray-600 mt-2">
                    <span><strong>Difficulty:</strong> {currentQuestion?.difficulty}</span>
                    <span><strong>Marks:</strong> {currentQuestion?.marks}</span>
                    <span><strong>Negative:</strong> {currentQuestion?.negative_marks}</span>
                  </div> */}
                </div>
                <p className='font-regular text-md text-start bg-gray-200 rounded-lg p-4'><HtmlRenderer html={currentQuestion?.question_text} /></p>
                {currentQuestion?.type.toLowerCase() === "mcq" && (
                  <div className="mt-4 p-4 h-[200px] border border-slate-300 rounded-md overflow-y-scroll">
                    {
                      JSON.parse(currentQuestion?.answers[0].answer_text)?.map((option, idx) => (
                        <div key={idx} className={optionClass}>
                          <input
                            type="radio"
                            name={`q-${currentQuestion?.question_id}`}
                            value={option}
                            checked={getAnswerGiven(currentQuestion, option, "MCQ")}
                            onChange={() => handleOptionChange(currentQuestion, option, "MCQ")}
                            className={radioClass}
                          />
                          <HtmlRenderer html={option} />
                        </div>
                      ))}
                  </div>
                )}

                {currentQuestion?.type.toLowerCase() === "multiple_correct" && (
                  <div className="mt-4 p-4 h-[200px] border border-slate-300 rounded-md overflow-y-scroll">
                    {JSON.parse(currentQuestion?.answers[0].answer_text).map((option, idx) => (
                      <div key={idx} className={optionClass}>
                        <input
                          type="checkbox"
                          name={`q-${currentQuestion?.question_id}`}
                          value={option}
                          checked={getAnswerGiven(currentQuestion, option, "multiple_correct")}
                          onChange={() => handleOptionChange(currentQuestion, option, "multiple_correct")}
                          className={radioClass}
                        />
                        <HtmlRenderer html={option} />
                      </div>
                    ))}
                  </div>
                )}

                {currentQuestion?.type.toLowerCase() === "fill" && (
                  <div className="mt-4 p-4 h-[200px] border border-slate-300 rounded-md overflow-y-scroll">
                    <input
                      type="text"
                      value={getAnswerGiven(currentQuestion, null, "fill")}
                      onChange={(e) => handleOptionChange(currentQuestion, e.target.value, "fill")}
                      placeholder="Type your answer..."
                      className="border rounded p-2 w-full"
                    />
                  </div>
                )}
                {currentQuestion?.type.toLowerCase() === "static" && (
                  <div className="mt-4 p-4 h-[600px] border border-slate-300 rounded-md overflow-y-scroll">
                    <div className='flex justify-start items-center gap-2 ml-4 mt-3'>
                      {
                        extractCommaSeparatedValues(currentQuestion.language)?.map(language => <span className='bg-blue-800 px-3 py-2 rounded-md text-md text-white'>{language}</span>)
                      }
                    </div>
                    <CodeEditor
                      // label="Your Code"
                      // value={currentQuestion.option[0]}
                      languages={extractCommaSeparatedValues(currentQuestion.language)}
                      template={currentQuestion}
                      value={getAnswerGiven(currentQuestion, null, "static")}
                      onChange={(value) => handleOptionChange(currentQuestion, value, "code")}
                      required={true}
                      readOnly={false}
                      key={currentQuestion.id}

                    />
                  </div>
                )}

                <div className='flex gap-3 justify-start items-center'>
                  <button
                    className={`flex justify-center items-center gap-2 p-2 rounded-md mb-3 mt-5 cursor-pointer
              ${(!currentQuestionFlagged || currentQuestion.answered) ? "bg-red-500 text-red-200 w-[100px]" : "text-red-500 bg-red-200 w-[240px]"}`}
                    onClick={() => handleQuestionFlagging(currentQuestion.question_id)}
                  >
                    {(currentQuestionFlagged && !currentQuestion.answered) ? <RiFlagOffFill /> : <RiFlagFill />}
                    {(!currentQuestionFlagged || currentQuestion.answered) ? <span className=''>Flag</span> : <span className=''>Remove from flagged</span>}

                  </button>
                  {
                    section_type == "coding" && <button className='bg-green-600 rounded-md text-white flex justify-center items-center gap-2 p-2 mb-3 mt-5 cursor-pointer w-[100px]' onClick={runCodeWithAPI}>
                      <span>Run Code</span>
                    </button>
                  }

                </div>
                {runResponse && (
                  <div className="mt-4 p-4 rounded-md border text-sm font-medium transition-all duration-300 ease-in-out
                  bg-gray-900 text-white border-gray-700">
                    <div className={`text-lg font-semibold mb-2 ${runResponse.isValid ? 'text-green-400' : 'text-red-400'}`}>
                      {runResponse.isValid ? '✅ Code executed successfully!' : '❌ Code execution failed.'}
                    </div>
                    <pre className="whitespace-pre-wrap text-sm text-gray-200">
                      {runResponse.message || 'No additional output.'}
                    </pre>
                  </div>
                )}




                <div className="flex justify-between mt-10">
                  <Button
                    label="Previous Question"
                    onClick={handlePrevious}
                    disabled={current === 0 || temporarySubmitLoading}
                    isLoading={loading.previous}
                  />
                  {/* <Button
                    label="Skip Question"
                    onClick={handleSkip}
                    disabled={current >= questionsList.length - 1 || temporarySubmitLoading}
                    style={{ backgroundColor: 'gray' }}
                    isLoading={loading.skip}
                  /> */}
                  <Button
                    label="Next Question"
                    onClick={handleNext}
                    disabled={current >= questionsList.length - 1 || temporarySubmitLoading}
                    isLoading={loading.next}
                  />
                </div>
              </div>

            </div>
            <div className="mt-6">
              <Button label="Submit" onClick={() => {
                onSubmit(() => handleTemporayAnswer(currentSectionIndex + 1 >= sectionNumber ? "manual" : ""), "manual", section, questionsList);
                turnOffCamera();
              }} />
            </div>
            {screenshot && (
              <div>
                <h2 className="text-xl font-semibold mb-2">Screenshot Preview:</h2>
                <img src={screenshot} alt="Screenshot Preview" className="border rounded shadow" />
              </div>
            )}</>
      }
    </>
  );
};

export default QuestionCarousel;
