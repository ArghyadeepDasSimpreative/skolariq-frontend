import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import Swal from 'sweetalert2';
import Button from '../../../components/Button';
import QuestionCarousel from './QuestionCarousel';
import { getStudentQuestionsPerExam, handleTemporaryAnswerSubmit, startStudentExam } from '../../../api/exam/examApi';
import { useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import Spinner from '../../../components/Spinner';
import ExamInfoCard from './ExamInfoCard';
import { IoWarningOutline } from "react-icons/io5";
import { parse, isBefore, isAfter, isWithinInterval } from 'date-fns';
import { recordCheatingHistory } from '../../../api/question/questionApi';
import { scrollToTop } from '../../../utils/scroll';

const StudentAssessment = () => {
  const [searchParams] = useSearchParams();

  const [examDetails, setExamDetails] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fullScreen, setFullScreen] = useState("unset");
  const [examError, setExamError] = useState(false);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [sectionWiseAnswers, setSectionWiseAnswers] = useState([]);
  const [examStartLoading, setExamStartLoading] = useState(false);
  const [sections, setSections] = useState([]);
  // const [questions, setQuestions] = useState([]);
  const [cheatingRecords, setCheatingRecords] = useState({});
  const [cheatingRecordLoading, setCheatingRecordLoading] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams();

  const currentTime = new Date()

  const [startTime] = useState(searchParams.get("start_time"));
  const [endTime] = useState(searchParams.get("end_time"));
  const [schedule_id] = useState(searchParams.get("schedule_id"));

  const parsedStart = parse(startTime, 'dd MMM yyyy HH:mm', new Date());
  const parsedEnd = parse(endTime, 'dd MMM yyyy HH:mm', new Date());

  const handleStartExam = async () => {
    try {
      // if (isDevToolsOpen()) {
      //   toast.error("Please close Developer Tools before starting the exam.");
      //   return;
      // }

      setExamStartLoading(true);

      let payload = {
        student_id: JSON.parse(localStorage.getItem("userData")).user_id,
        test_id: id,
        start_date: startTime,
        end_date: endTime,
        schedule_id
      };

      const response = await startStudentExam(payload);

      // if (response.success) {
      //   // await enterFullScreen();
      //   setFullScreen("entered");
      //   setIsExamStarted(true);
      // } else {
      //   throw new Error(response.message);
      // }
      setIsExamStarted(true);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setExamStartLoading(false);
    }
  };


  const isDevToolsOpen = () => {
    const threshold = 160;
    const widthThreshold = window.outerWidth - window.innerWidth > threshold;
    const heightThreshold = window.outerHeight - window.innerHeight > threshold;
    return widthThreshold || heightThreshold;
  };

  const [isExamStarted, setIsExamStarted] = useState(false);
  // Show browser leave confirmation ONLY on this exam page
  useEffect(() => {
    const handleBeforeUnload = (e) => {
      // If you want it only after exam starts, uncomment this line:
      // if (!isExamStarted) return;

      e.preventDefault();
      e.returnValue = ""; // required to trigger the browser dialog
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isExamStarted]);

  let content;

  if (isWithinInterval(currentTime, { start: parsedStart, end: parsedEnd })) {
    content =
      <>
        <Button isLoading={examStartLoading} label="Start the exam" onClick={handleStartExam} />
        <div className='p-3 rounded-md bg-orange-100 border border-orange-800 text-orange-800 max-w-[800px] mb-1 text-lg'>
          This examination has {examDetails?.test_question_bank[0].test_questions.length} section{examDetails?.test_question_bank[0].test_questions.length > 1 ? "s. On submitting a section you will be directed to the next section automatically. You can not get back to the previous section. Please be careful." : ""}
        </div>
      </>;
  } else if (isBefore(currentTime, parsedStart)) {
    content = <span className='text-2xl font-semibold my-4'>This test not started yet</span>;
  } else if (isAfter(currentTime, parsedEnd)) {
    content = <span className='text-2xl font-semibold my-4'>This test has ended</span>;
  }
  else {
    content = <p></p>
  }

  const enterFullScreen = async () => {
    const elem = document.documentElement;
    try {
      if (elem.requestFullscreen) {
        await elem.requestFullscreen();
      } else if (elem.webkitRequestFullscreen) {
        await elem.webkitRequestFullscreen();
      } else if (elem.msRequestFullscreen) {
        await elem.msRequestFullscreen();
      }
    } catch (err) {
      console.error('Failed to enter fullscreen:', err);
    }
  };



  const handleExitFullScreen = async () => {
    setFullScreen("exited");
  };

  const handleFullScreenChange = () => {
    const inFullscreen =
      document.fullscreenElement ||
      document.webkitFullscreenElement ||
      document.msFullscreenElement;

    if (!inFullscreen && isExamStarted) {
      handleExitFullScreen();
    }
  };

  // useEffect(() => {
  //   document.addEventListener('fullscreenchange', handleFullScreenChange);
  //   document.addEventListener('webkitfullscreenchange', handleFullScreenChange);
  //   document.addEventListener('msfullscreenchange', handleFullScreenChange);

  //   return () => {
  //     document.removeEventListener('fullscreenchange', handleFullScreenChange);
  //     document.removeEventListener('webkitfullscreenchange', handleFullScreenChange);
  //     document.removeEventListener('msfullscreenchange', handleFullScreenChange);
  //   };
  // }, [isExamStarted]);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      // console.log("User switched tabs or minimized the browser");
      // You can auto-submit the exam, alert, etc.
      // alert("you are minimising")
    }
  });

  function getQuestionStats(questions) {
    let notVisitedCount = 0;
    let flaggedCount = 0;
    let notAnsweredCount = 0;
    let answeredCount = 0; // Keeping this for completeness, though not explicitly requested
    let notFlaggedCount = 0; // Keeping this for completeness, though not explicitly requested

    for (const question of questions) {
      if (question.visitStatus === "not_visited" || question.visitStatus === "none") {
        notVisitedCount++;
      }
      if (question.flagged) { // This correctly counts flagged questions
        flaggedCount++;
      } else { // This counts not flagged questions
        notFlaggedCount++;
      }
      if (!question.answered) { // This correctly counts not answered questions
        notAnsweredCount++;
      } else { // This counts answered questions
        answeredCount++;
      }
    }

    return {
      notVisited: notVisitedCount,
      flagged: flaggedCount, // This is the count you need!
      notAnswered: notAnsweredCount, // This is the count you need!
      answered: answeredCount,
      notFlagged: notFlaggedCount
    };
  }




  const handleSubmit = async (cb, type = "manual", section, questionsList) => {
    const exitFullscreen = async () => {
      const doc = document;
      if (
        doc.fullscreenElement ||
        doc.webkitFullscreenElement ||
        doc.msFullscreenElement
      ) {
        if (doc.exitFullscreen) {
          await doc.exitFullscreen();
        } else if (doc.webkitExitFullscreen) {
          await doc.webkitExitFullscreen();
        } else if (doc.msExitFullscreen) {
          await doc.msExitFullscreen();
        }
      }
    };

    try {
      if (type === "manual") {
        const result = await Swal.fire({
          title: 'Submit Section?',
          text: `Are you sure you wish to submit the section - ${section}?\n${(stats => { let parts = []; if (stats.notAnswered > 0) parts.push(`Kindly note, ${stats.notAnswered > 1 ? "there are" : "there is"} ${stats.notAnswered} question${stats.notAnswered > 1 ? "s" : ""} you haven't answered.`); if (stats.flagged > 0) parts.push(`${parts.length > 0 ? "Additionally," : "Kindly note,"} ${stats.flagged > 1 ? "there are" : "there is"} ${stats.flagged} question${stats.flagged > 1 ? "s" : ""} you have marked for review.`); return parts.length > 0 ? " " + parts.join("\n ") : ""; })(getQuestionStats(questionsList))}`,
          icon: 'warning',
          showCancelButton: true,
          confirmButtonText: 'Yes, Submit',
          cancelButtonText: 'Cancel',
        });

        if (result.isConfirmed) {
          setLoading(true);
          await cb();             // Now submit
          toast.success("Your exam is submitted successfully.");

        }
        else {
          // scrollToTop();
          return
        }
      } else {
        setLoading(true);
        await cb();              // Then auto-submit
        toast.success(`Your time is over. Section - ${section} submitted successfully.`);
      }
      if (examDetails.test_question_bank[0].test_questions.length > 1) {
        if (currentSectionIndex + 1 == examDetails.test_question_bank[0].test_questions.length) {
          await exitFullscreen();
          setIsExamStarted(false);
          navigate('/student/my-tests');
        }
        else {
          setCurrentSectionIndex(prev => prev + 1);
        }
      }
      else {
        await exitFullscreen(); // Exit fullscreen first before navigating or submitting
        setIsExamStarted(false);
        navigate('/student/my-tests');
      }
    }
    catch (err) {
      console.log(err)
    }
    finally {
      setLoading(false);
    }
  };

  const fecthExamDetails = async () => {
    try {
      const response = await getStudentQuestionsPerExam(id);
      setExamDetails(response.data[0]);
      setSections(response.data[0].test_question_bank[0].test_questions.map(section => section.section_name));
    }
    catch (err) {
      toast.error("Some error happened while fetching exam details.");
      // console.log(err)
      setExamError(err.message);
    }
    finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fecthExamDetails();
  }, []);


  useEffect(() => {
    if (!isExamStarted) return;

    const incrementCheating = async (type) => {
      try {
        setCheatingRecordLoading(true);

        // Use functional update to get the latest state
        setCheatingRecords((prev) => {
          const updated = {
            ...prev,
            [type]: (prev[type] || 0) + 1,
          };

          // console.log("prev is ", prev, " and Updated is ", updated)
          const payload = {
            test_id: examDetails.test_id,
            schedule_id,
            student_id: JSON.parse(localStorage.getItem("userData")).user_id,
            hisoty_details: JSON.stringify(updated),
          };

          recordCheatingHistory(payload)
            .then((res) => console.log("Cheating record submitted:", updated))
            .catch((err) => console.error("Error recording cheating:", err))
            .finally(() => setCheatingRecordLoading(false));

          return updated; // this will be the new state
        });
      } catch (err) {
        console.error("Unexpected error:", err);
        setCheatingRecordLoading(false);
      }
    };


    const preventDefault = (e) => e.preventDefault();

    const blockKeys = (e) => {
      const key = e.key;

      if (key === 'F12') {
        alert('F12 is disabled during the exam.');
        e.preventDefault();
        e.stopPropagation();
        incrementCheating('f12');
      }

      if (key === 'Escape') {
        alert('Escape key is disabled during the exam.');
        e.preventDefault();
        e.stopPropagation();
        incrementCheating('esc');
      }

      if (key === 'Tab') {
        alert('Tab key is disabled during the exam.');
        e.preventDefault();
        e.stopPropagation();
        incrementCheating('tab');
      }

      if (key === 'Meta') {
        alert('Windows/Command key is disabled during the exam.');
        e.preventDefault();
        e.stopPropagation();
        incrementCheating('windows');
      }

      if (e.ctrlKey && ['c', 'v', 'x', 'u'].includes(key.toLowerCase())) {
        alert('Copy/Paste/Cut/View Source is disabled.');
        e.preventDefault();
        e.stopPropagation();
        incrementCheating('copyPaste');
      }
    };

    // const handleVisibilityChange = () => {
    //   if (document.hidden) {
    //     alert('Switching tabs is not allowed during the exam.');
    //     incrementCheating('tabSwitch');
    //   }
    // };

    // document.addEventListener('contextmenu', preventDefault);
    // document.addEventListener('copy', preventDefault);
    // document.addEventListener('paste', preventDefault);
    // document.addEventListener('cut', preventDefault);
    // document.addEventListener('keydown', blockKeys);
    // document.addEventListener('visibilitychange', handleVisibilityChange);

    // return () => {
    //   document.removeEventListener('contextmenu', preventDefault);
    //   document.removeEventListener('copy', preventDefault);
    //   document.removeEventListener('paste', preventDefault);
    //   document.removeEventListener('cut', preventDefault);
    //   document.removeEventListener('keydown', blockKeys);
    //   document.removeEventListener('visibilitychange', handleVisibilityChange);
    // };
  }, [isExamStarted]);


  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100 p-4">
      {
        loading ? <div className="my-10 flex justify-ceneter items-center"><Spinner /></div> :


          examError ?
            <div className="bg-white text-red-800 p-4 rounded-md shadow-md flex items-start space-x-4 max-w-xl mx-auto mt-10">
              <IoWarningOutline className="text-red-500 text-2xl mt-1" />
              <div className="flex-1">
                <p className="font-semibold text-lg">Unable to start the exam</p>
                <p className="text-sm mt-1">{examError}</p>
                <button
                  onClick={() => navigate('/student/my-tests')}
                  className="mt-4 inline-block bg-red-600 cursor-pointer text-white text-sm font-medium px-4 py-2 rounded hover:bg-red-700 transition"
                >
                  Go Back
                </button>
              </div>
            </div>
            : <div className="text-center space-y-6 w-full">
              {!isExamStarted ? (
                <div className='flex flex-col gap-4 items-center w-full'>
                  <h1 className="text-2xl font-semibold mb-3">Ready to begin your assessment?</h1>
                  <ExamInfoCard examDetails={examDetails} startTime={startTime} endTime={endTime} />
                  {content}

                </div>
              ) : (
                <div className='w-full flex justify-between items-center flex-col gap-4'>
                  <h1 className="text-2xl font-semibold mb-4">Assessment in Progress</h1>
                  {/* <div className="text-orange-400 bg-orange-100 border border-orange-500 font-semibold p-3 text-xl flex items-center justify-center rounded-md w-full max-w-sm gap-2">
                    <span>Section Name:</span>
                    <span>{examDetails.test_question_bank[0].test_questions[currentSectionIndex].section_name}</span>
                  </div> */}

                  <QuestionCarousel questions={examDetails.test_question_bank[0].test_questions[currentSectionIndex].questions} section={examDetails.test_question_bank[0].test_questions[currentSectionIndex].section_name}
                    section_type={examDetails.test_question_bank[0].test_questions[currentSectionIndex].section_type}
                    testId={id} onSubmit={handleSubmit} examStatus={{ isExamStarted, fullScreen }}
                    startDate={startTime}
                    endDate={endTime}
                    sectionWiseAnswers={sectionWiseAnswers}
                    setSectionWiseAnswers={setSectionWiseAnswers}
                    currentSectionIndex={currentSectionIndex}
                    sectionNumber={examDetails.test_question_bank[0].test_questions.length}
                    schedule_id={schedule_id}
                    sections={sections}
                    duration={examDetails.test_question_bank[0].test_questions[currentSectionIndex].duration}

                  />
                </div>
              )}
            </div>
      }
    </div>
  );
};

export default StudentAssessment;
