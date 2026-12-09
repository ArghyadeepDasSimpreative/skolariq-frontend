

// //is-resming version 1---------------------------------------

// import { format } from "date-fns";
// import { useState, useEffect, useRef, useCallback } from "react";
// import { useNavigate, useParams } from "react-router-dom";
// import {
//     getStudentQuestionsPerExam,
//     startStudentExam,
//     getParticipationStatus,
//     getSlotsPerSchedule,
//     getStudentSlot,
//     getCurrentServerTime,
//     getTemporaryTestAnswersByScheduleForStudent
// } from "../../../api/exam/examApi";
// import { toast } from "react-toastify";
// import Spinner from "../../../components/Spinner";
// // import ExamScreen from "./ExamScreen.jsx";
// // import ExamScreen from "../assessment-v3/ExamScreenV3.jsx"
// import ExamScreen from "../assessment-v4/ExamScreenV4.jsx"
// import Button from "../../../components/Button";
// import HtmlRenderer from "../../../components/HtmlRenderer";
// import Swal from "sweetalert2";
// import ModalComponent from "../../../components/Modal";
// import SlotsModal from "./SlotsModal";
// import ErrorComponent from "../../../components/ErrorComponent";
// import examButtonsImage from "../../../assets/exam-buttons.png";
// import examNavigationImage from "../../../assets/exam-navigation-four.png";
// import { capitalizeFirstLetter } from "../../../utils/string.js";

// function detectBrowser() {
//     if (typeof navigator === "undefined") {
//         return { name: "Unknown", isChromeOrEdge: false };
//     }

//     if (navigator.userAgentData && Array.isArray(navigator.userAgentData.brands)) {
//         const brands = navigator.userAgentData.brands.map((b) =>
//             b.brand.toLowerCase()
//         );

//         const hasGoogleChrome = brands.some(
//             (b) => b.includes("google chrome") || b === "chrome"
//         );

//         const hasMicrosoftEdge = brands.some(
//             (b) => b.includes("microsoft edge") || b === "edge"
//         );

//         if (hasMicrosoftEdge) return { name: "Edge", isChromeOrEdge: true };
//         if (hasGoogleChrome) return { name: "Chrome", isChromeOrEdge: true };

//         return {
//             name: "Chromium-based (non Chrome/Edge)",
//             isChromeOrEdge: false,
//         };
//     }

//     const ua = navigator.userAgent.toLowerCase();

//     if (
//         ua.includes("edg/") ||
//         ua.includes(" edge/") ||
//         ua.includes("microsoft edge")
//     ) {
//         return { name: "Edge", isChromeOrEdge: true };
//     }

//     if (
//         ua.includes("chrome") &&
//         ua.includes("safari") &&
//         !ua.includes("edg/") &&
//         !ua.includes(" edge/") &&
//         !ua.includes("opr/") &&
//         !ua.includes("opera")
//     ) {
//         return { name: "Chrome", isChromeOrEdge: true };
//     }

//     if (ua.includes("firefox")) return { name: "Firefox", isChromeOrEdge: false };
//     if (ua.includes("safari") && !ua.includes("chrome"))
//         return { name: "Safari", isChromeOrEdge: false };
//     if (ua.includes("opr/") || ua.includes("opera"))
//         return { name: "Opera", isChromeOrEdge: false };
//     if (ua.includes("trident") || ua.includes("msie"))
//         return { name: "Internet Explorer", isChromeOrEdge: false };

//     return { name: "Unknown", isChromeOrEdge: false };
// }

// const AssessmentsNewPage = () => {
//     const { id, scheduleId } = useParams();
//     const schedule_id = scheduleId;
//     const navigate = useNavigate();

//     const [examDetails, setExamDetails] = useState(null);
//     const [loading, setLoading] = useState(true);
//     const [examStartLoading, setExamStartLoading] = useState(false);
//     const [participationChecking, setParticipationChecking] = useState(false);
//     const [examError, setExamError] = useState("");
//     const [isExamStarted, setIsExamStarted] = useState(false);
//     const [participationStatus, setParticipationStatus] = useState(null);
//     const [slotsModalOpen, setSlotsModalOpen] = useState(false);
//     const [allSlots, setAllSlots] = useState([]);
//     const [selecetdSlotDetails, setSelectedSlotDetails] = useState(null);
//     const [isMockTest, setIsMockTest] = useState(false);
//     const [participationVerificationFailed, setParticipationVerificationFailed] =
//         useState(false);

//     // ── Resume state ─────────────────────────────────────────────────────────
//     // savedAnswers: the answers array from getTemporaryTestAnswersByScheduleForStudent
//     //               passed to ExamScreen so it can pre-populate answers on resume.
//     //               null when not resuming.
//     // savedTimeSpent: the time_spent object from the same response.
//     //                 null when not resuming.
//     const [savedAnswers, setSavedAnswers] = useState(null);
//     const [savedTimeSpent, setSavedTimeSpent] = useState(null);

//     const [timeLeft, setTimeLeft] = useState({
//         totalSeconds: 0,
//         days: 0,
//         hours: 0,
//         minutes: 0,
//         seconds: 0,
//     });

//     const [slotStatus, setSlotStatus] = useState("upcoming");
//     const [browserName, setBrowserName] = useState("Unknown");
//     const [isSupportedBrowser, setIsSupportedBrowser] = useState(true);

//     const [serverOffsetMs, setServerOffsetMs] = useState(null);
//     const [serverTimeError, setServerTimeError] = useState(null);

//     const mountedRef = useRef(true);

//     useEffect(() => {
//         mountedRef.current = true;

//         return () => {
//             mountedRef.current = false;
//         };
//     }, []);

//     /**
//      * Slot times are treated as literal DB wall-clock times.
//      * Example:
//      * "2026-05-20T11:32:00.000Z" means 11:32, not timezone-converted.
//      */
//     const parseLiteralSlotDate = useCallback((isoString) => {
//         if (!isoString || typeof isoString !== "string") return null;

//         const cleanIso = isoString.replace("Z", "");
//         const [datePart, timePart = "00:00:00"] = cleanIso.split("T");

//         if (!datePart) return null;

//         const [year, month, day] = datePart.split("-").map(Number);
//         const [hh = "0", mm = "0", ss = "0"] = timePart.split(":");
//         const second = String(ss).split(".")[0];

//         const parsedDate = new Date(
//             year,
//             month - 1,
//             day,
//             Number(hh),
//             Number(mm),
//             Number(second || 0)
//         );

//         return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
//     }, []);

//     /**
//      * Server time is real UTC.
//      * For comparison with literal slot times, convert server now into IST date/time parts,
//      * then rebuild a local Date using those parts.
//      * This avoids dependency on student's device time or timezone.
//      */
//     const getServerNowAsIstLiteralDate = useCallback((dateObj) => {
//         if (!dateObj) return null;

//         const parts = new Intl.DateTimeFormat("en-CA", {
//             timeZone: "Asia/Kolkata",
//             year: "numeric",
//             month: "2-digit",
//             day: "2-digit",
//             hour: "2-digit",
//             minute: "2-digit",
//             second: "2-digit",
//             hour12: false,
//         }).formatToParts(dateObj);

//         const getPart = (type) =>
//             Number(parts.find((part) => part.type === type)?.value);

//         const year = getPart("year");
//         const month = getPart("month");
//         const day = getPart("day");
//         const hour = getPart("hour");
//         const minute = getPart("minute");
//         const second = getPart("second");

//         const parsedDate = new Date(year, month - 1, day, hour, minute, second);

//         return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
//     }, []);

//     const getServerNowDate = useCallback(() => {
//         if (serverOffsetMs === null) return null;
//         return new Date(Date.now() + serverOffsetMs);
//     }, [serverOffsetMs]);

//     const getServerNowComparableMs = useCallback(() => {
//         const serverNowDate = getServerNowDate();
//         const comparableDate = getServerNowAsIstLiteralDate(serverNowDate);

//         return comparableDate ? comparableDate.getTime() : null;
//     }, [getServerNowDate, getServerNowAsIstLiteralDate]);

//     const getSlotStatus = useCallback(
//         (slotDetails, nowComparableMs) => {
//             if (!slotDetails || nowComparableMs == null) return "upcoming";

//             const startDate = parseLiteralSlotDate(slotDetails.slot_start_time);
//             const endDate = parseLiteralSlotDate(slotDetails.slot_end_time);

//             if (!startDate || !endDate) return "upcoming";

//             const startMs = startDate.getTime();
//             const endMs = endDate.getTime();

//             if (nowComparableMs >= endMs) return "expired";
//             if (nowComparableMs >= startMs) return "ongoing";

//             return "upcoming";
//         },
//         [parseLiteralSlotDate]
//     );

//     const getSlotCountdown = useCallback(
//         (slotDetails, nowComparableMs) => {
//             const startDate = parseLiteralSlotDate(slotDetails?.slot_start_time);

//             if (!startDate || nowComparableMs == null) {
//                 return {
//                     totalSeconds: 0,
//                     days: 0,
//                     hours: 0,
//                     minutes: 0,
//                     seconds: 0,
//                 };
//             }

//             let diffSec = Math.max(
//                 0,
//                 Math.floor((startDate.getTime() - nowComparableMs) / 1000)
//             );

//             const totalSeconds = diffSec;
//             const days = Math.floor(diffSec / (24 * 3600));
//             diffSec -= days * 24 * 3600;
//             const hours = Math.floor(diffSec / 3600);
//             diffSec -= hours * 3600;
//             const minutes = Math.floor(diffSec / 60);
//             const seconds = diffSec - minutes * 60;

//             return {
//                 totalSeconds,
//                 days,
//                 hours,
//                 minutes,
//                 seconds,
//             };
//         },
//         [parseLiteralSlotDate]
//     );

//     const getGraceCountdown = useCallback(
//         (slotDetails, nowComparableMs) => {
//             const startDate = parseLiteralSlotDate(slotDetails?.slot_start_time);

//             if (!startDate || nowComparableMs == null) {
//                 return {
//                     totalSeconds: 0,
//                     days: 0,
//                     hours: 0,
//                     minutes: 0,
//                     seconds: 0,
//                 };
//             }

//             const graceEndMs = startDate.getTime() + 15 * 60 * 1000;
//             const graceSec = Math.max(0, Math.floor((graceEndMs - nowComparableMs) / 1000));

//             return {
//                 totalSeconds: graceSec,
//                 days: 0,
//                 hours: 0,
//                 minutes: Math.floor(graceSec / 60),
//                 seconds: graceSec % 60,
//             };
//         },
//         [parseLiteralSlotDate]
//     );

//     const formatUtcSlotTime = (isoString) => {
//         const d = parseLiteralSlotDate(isoString);
//         if (!d) return "N/A";

//         return format(d, "dd MMM yyyy, HH:mm");
//     };

//     useEffect(() => {
//         const syncServerTime = async () => {
//             try {
//                 setServerTimeError(null);

//                 const res = await getCurrentServerTime();
//                 const serverNowMs = new Date(res?.now).getTime();

//                 if (Number.isNaN(serverNowMs)) {
//                     throw new Error("Invalid server time received");
//                 }

//                 const clientNowMs = Date.now();
//                 const offset = serverNowMs - clientNowMs;

//                 if (mountedRef.current) {
//                     setServerOffsetMs(offset);
//                 }
//             } catch (err) {
//                 console.error("Failed to sync server time:", err);

//                 if (mountedRef.current) {
//                     setServerTimeError("Could not sync server time; using device time.");
//                     setServerOffsetMs(0);
//                 }
//             }
//         };

//         syncServerTime();
//     }, []);

//     useEffect(() => {
//         const { name, isChromeOrEdge } = detectBrowser();

//         setBrowserName(name);
//         setIsSupportedBrowser(isChromeOrEdge);

//         if (!isChromeOrEdge) {
//             toast.error(
//                 `You are using ${name}. Please switch to Google Chrome or Microsoft Edge to start the exam.`
//             );
//         }
//     }, []);

//     const getVerifiedParticipationStatus = async () => {
//         const freshParticipationRes = await getParticipationStatus({
//             test_id: id,
//             schedule_id,
//             examJustStarted: true
//         });

//         return {
//             raw: freshParticipationRes,
//             isVerified:
//                 freshParticipationRes?.success === true &&
//                 freshParticipationRes?.participated === true &&
//                 !!freshParticipationRes?.participation_id &&
//                 freshParticipationRes?.participation_status === 1,
//         };
//     };

//     useEffect(() => {
//         if (serverOffsetMs === null) return;

//         if (!selecetdSlotDetails || isMockTest) {
//             setSlotStatus("ongoing");
//             setTimeLeft({
//                 totalSeconds: 0,
//                 days: 0,
//                 hours: 0,
//                 minutes: 0,
//                 seconds: 0,
//             });
//             return;
//         }

//         const tick = () => {
//             if (!mountedRef.current) return;

//             const serverNowDate = new Date(Date.now() + serverOffsetMs);
//             const nowComparableDate = getServerNowAsIstLiteralDate(serverNowDate);
//             const nowComparableMs = nowComparableDate
//                 ? nowComparableDate.getTime()
//                 : null;

//             const currentStatus = getSlotStatus(
//                 selecetdSlotDetails,
//                 nowComparableMs
//             );

//             setSlotStatus(currentStatus);

//             if (currentStatus === "expired") {
//                 setTimeLeft({
//                     totalSeconds: 0,
//                     days: 0,
//                     hours: 0,
//                     minutes: 0,
//                     seconds: 0,
//                 });
//                 return;
//             }

//             if (currentStatus === "ongoing") {
//                 setTimeLeft(getGraceCountdown(selecetdSlotDetails, nowComparableMs));
//                 return;
//             }

//             setTimeLeft(getSlotCountdown(selecetdSlotDetails, nowComparableMs));
//         };

//         if (!isExamStarted) tick();

//         const intervalId = setInterval(tick, 1000);

//         return () => clearInterval(intervalId);
//     }, [
//         selecetdSlotDetails,
//         isMockTest,
//         isExamStarted,
//         serverOffsetMs,
//         getServerNowAsIstLiteralDate,
//         getSlotStatus,
//         getGraceCountdown,
//         getSlotCountdown,
//     ]);

//     const fetchExamDetails = async () => {
//         if (mountedRef.current) {
//             setLoading(true);
//             setExamError("");
//             setExamDetails(null);
//             setParticipationStatus(null);
//             setParticipationVerificationFailed(false);
//             // Reset resume state on every fresh fetch
//             setSavedAnswers(null);
//             setSavedTimeSpent(null);
//         }

//         try {
//             const [participationRes, examRes] = await Promise.all([
//                 getParticipationStatus({ test_id: id, schedule_id }),
//                 getStudentQuestionsPerExam(id),
//             ]);

//             if (!mountedRef.current) return;

//             setParticipationStatus(participationRes);

//             // ── If the student is resuming, fetch their saved answers now ─────────
//             // is_resuming: true means the student was mid-exam and is coming back.
//             // We fetch saved answers eagerly here (before the exam starts) so that
//             // ExamScreen receives them immediately when it mounts.
//             if (participationRes?.is_resuming === true) {
//                 try {
//                     const tempAnswersRes = await getTemporaryTestAnswersByScheduleForStudent(schedule_id);
//                     if (mountedRef.current) {
//                         if (tempAnswersRes?.success && tempAnswersRes?.data) {
//                             setSavedAnswers(tempAnswersRes.data.answers ?? null);
//                             setSavedTimeSpent(tempAnswersRes.data.time_spent ?? null);
//                         } else {
//                             // Response came back but no usable data — treat as fresh start
//                             setSavedAnswers(null);
//                             setSavedTimeSpent(null);
//                         }
//                     }
//                 } catch (resumeErr) {
//                     // Non-fatal: log and proceed; ExamScreen will start fresh
//                     console.error("Failed to fetch saved answers for resume:", resumeErr);
//                     if (mountedRef.current) {
//                         setSavedAnswers(null);
//                         setSavedTimeSpent(null);
//                     }
//                 }
//             }

//             const exam = examRes?.data?.[0];

//             if (!exam) {
//                 throw new Error("Exam not found or invalid response.");
//             }

//             setExamDetails(exam);

//             const isMock = exam?.is_mock_test || false;
//             setIsMockTest(isMock);

//             if (!isMock && schedule_id) {
//                 const [allSlotsRes, studentSlotRes] = await Promise.all([
//                     getSlotsPerSchedule(schedule_id),
//                     getStudentSlot(id, schedule_id),
//                 ]);

//                 if (!mountedRef.current) return;

//                 const slots = Array.isArray(allSlotsRes)
//                     ? allSlotsRes
//                     : allSlotsRes?.data || [];

//                 setAllSlots(slots);

//                 if (studentSlotRes?.hasSlot && studentSlotRes?.slot) {
//                     setSelectedSlotDetails(studentSlotRes.slot);
//                 } else {
//                     setSelectedSlotDetails(null);
//                 }
//             } else {
//                 setSelectedSlotDetails(null);
//                 setAllSlots([]);
//             }
//         } catch (err) {
//             console.error(err);

//             if (!mountedRef.current) return;

//             toast.error("Some error happened while fetching exam details.");
//             setExamError(err.message);
//         } finally {
//             if (mountedRef.current) setLoading(false);
//         }
//     };

//     useEffect(() => {
//         window.scrollTo({ top: 0, behavior: "instant" });
//         fetchExamDetails();
//     }, []);

//     const handleExamStart = async () => {
//         if (!isSupportedBrowser) {
//             toast.error(
//                 `You are using ${browserName}. Please switch to Google Chrome or Microsoft Edge to start the exam.`
//             );
//             return;
//         }

//         try {
//             const result = await Swal.fire({
//                 title: "Camera and Microphone",
//                 text: "Do you want to start the exam and enable your camera and microphone?",
//                 icon: undefined,
//                 showCancelButton: true,
//                 confirmButtonText: "Yes, start exam",
//                 cancelButtonText: "No, cancel",
//                 customClass: { title: "swal2-custom-title" },
//             });

//             if (!result.isConfirmed) return;

//             const devices = await navigator.mediaDevices.enumerateDevices();
//             const hasCamera = devices.some((d) => d.kind === "videoinput");
//             const hasMic = devices.some((d) => d.kind === "audioinput");

//             if (!hasCamera && !hasMic) {
//                 toast.error("No camera and microphone devices found. Cannot start exam.");
//                 return;
//             }

//             if (!hasCamera) {
//                 toast.error("No camera device found. Cannot start exam.");
//                 return;
//             }

//             if (!hasMic) {
//                 toast.error("No microphone device found. Cannot start exam.");
//                 return;
//             }

//             try {
//                 await navigator.mediaDevices.getUserMedia({
//                     video: true,
//                     audio: true,
//                 });

//                 setExamStartLoading(true);

//                 const localUserData = JSON.parse(localStorage.getItem("userData"));

//                 const payload = {
//                     student_id: localUserData?.user_id,
//                     test_id: id,
//                     start_date: examDetails.start_date,
//                     end_date: examDetails.end_date,
//                     schedule_id,
//                 };

//                 const response = await startStudentExam(payload);

//                 if (!mountedRef.current) return;

//                 if (!response?.success) {
//                     throw new Error(response?.message || "Could not record participation.");
//                 }

//                 localStorage.setItem("access_token", response.token);

//                 setExamStartLoading(false);
//                 setParticipationChecking(true);

//                 const verification = await getVerifiedParticipationStatus();

//                 console.log("Participation verification result:", verification);

//                 if (!mountedRef.current) return;

//                 if (verification.isVerified) {
//                     setParticipationStatus(null);
//                     setParticipationVerificationFailed(false);
//                     setIsExamStarted(true);
//                 } else {
//                     setIsExamStarted(false);
//                     setParticipationStatus(verification.raw);
//                     setParticipationVerificationFailed(true);

//                     toast.error(
//                         "Your participation was not recorded properly. Please reload the page or contact the administrator."
//                     );
//                 }
//             } catch (err) {
//                 if (!mountedRef.current) return;

//                 const errName = err?.name;
//                 let msg = "";

//                 if (errName === "NotAllowedError" || errName === "PermissionDeniedError") {
//                     msg =
//                         "Camera or microphone permission was denied. Please allow access in your browser and try again.";
//                 } else if (
//                     errName === "NotFoundError" ||
//                     errName === "DevicesNotFoundError"
//                 ) {
//                     msg =
//                         "No usable camera or microphone was found. Please connect a working device and try again.";
//                 } else if (
//                     errName === "NotReadableError" ||
//                     errName === "TrackStartError"
//                 ) {
//                     msg =
//                         "Your camera or microphone is already in use by another application. Close other apps that use camera/mic and try again.";
//                 } else if (errName === "OverconstrainedError") {
//                     msg =
//                         "Your camera or microphone does not meet the required constraints. Try a different device or reset your browser settings.";
//                 } else if (errName === "AbortError") {
//                     msg =
//                         "The request to access camera or microphone was aborted. Please try again.";
//                 } else if (err?.message?.toLowerCase().includes("denied")) {
//                     msg =
//                         "You need to allow camera and microphone access from your browser to start the exam.";
//                 } else {
//                     msg =
//                         err?.message ||
//                         "You need to allow camera and microphone access to start the exam.";
//                 }

//                 toast.error(msg);
//             }
//         } catch (err) {
//             toast.error(err.message);
//         } finally {
//             if (mountedRef.current) {
//                 setExamStartLoading(false);
//                 setParticipationChecking(false);
//             }
//         }
//     };

//     if (loading) {
//         return (
//             <div className="flex min-h-screen w-full justify-center items-center bg-gray-50">
//                 <Spinner />
//             </div>
//         );
//     }

//     if (examError) {
//         return <ErrorComponent message={examError} />;
//     }

//     if (!isSupportedBrowser) {
//         return (
//             <div className="flex flex-col min-h-screen w-full justify-center items-center bg-gray-50 px-4 py-10">
//                 <div className="max-w-xl w-full bg-white shadow-xl rounded-3xl p-8 flex flex-col gap-4 items-center">
//                     <span className="text-xl md:text-2xl font-extrabold text-red-700 mb-2 text-center">
//                         Unsupported browser detected
//                     </span>
//                     <p className="text-sm md:text-base text-gray-700 text-center">
//                         You are currently using{" "}
//                         <span className="font-semibold">{browserName}</span>. This exam can
//                         only be taken using{" "}
//                         <span className="font-semibold">Google Chrome</span> or{" "}
//                         <span className="font-semibold">Microsoft Edge</span>. Please switch
//                         your browser and try again.
//                     </p>
//                     <Button
//                         label="Go Back"
//                         onClick={() => navigate(-1)}
//                         className="px-10 py-3 text-base font-semibold"
//                     />
//                 </div>
//             </div>
//         );
//     }

//     if (participationVerificationFailed) {
//         return (
//             <div className="flex flex-col min-h-screen w-full justify-center items-center bg-gray-50 px-4 py-10">
//                 <div className="max-w-xl w-full bg-white shadow-xl rounded-3xl p-8 flex flex-col gap-6 items-center">
//                     <span className="text-2xl md:text-3xl font-extrabold text-red-700 mb-2 text-center">
//                         Your participation is not recorded properly
//                     </span>

//                     <p className="text-sm md:text-base text-gray-700 text-center">
//                         Please reload the page or contact the administrator.
//                     </p>

//                     <div className="flex flex-wrap justify-center gap-3">
//                         <Button
//                             label="Reload Page"
//                             onClick={() => window.location.reload()}
//                             className="px-10 py-3 text-base font-semibold"
//                         />
//                         <Button
//                             label="Go Back"
//                             onClick={() => navigate("/student/my-tests")}
//                             variant="secondary"
//                         />
//                     </div>
//                 </div>
//             </div>
//         );
//     }

//     if (
//         participationStatus?.participated &&
//         !isExamStarted &&
//         !participationChecking
//     ) {
//         return (
//             <div className="flex flex-col min-h-screen w-full justify-center items-center bg-gray-50 px-4 py-10">
//                 <div className="max-w-xl w-full bg-white shadow-xl rounded-3xl p-8 flex flex-col gap-8 items-center">
//                     <span className="text-2xl md:text-3xl font-extrabold text-green-700 mb-2 text-center">
//                         You have already participated in this exam.
//                     </span>
//                     <p className="text-sm md:text-base text-gray-700 mb-4 text-center">
//                         If you believe this is a mistake, please contact your administrator.
//                     </p>
//                     <Button
//                         label="Go Back"
//                         onClick={() => navigate("/student/my-tests")}
//                         className="px-12 py-3 text-base font-semibold"
//                     />
//                 </div>
//             </div>
//         );
//     }

//     if (isExamStarted) {
//         return (
//             <ExamScreen
//                 sections={examDetails?.test_question_bank?.[0]?.test_questions || []}
//                 testId={id}
//                 schedule_id={schedule_id}
//                 startDate={examDetails.start_date}
//                 endDate={examDetails.end_date}
//                 slotStartTime={selecetdSlotDetails?.slot_start_time}
//                 slotEndTime={selecetdSlotDetails?.slot_end_time}
//                 // ── Resume props ──────────────────────────────────────────────────
//                 // savedAnswers: array of section answer objects from the last attempt,
//                 //               or null if the student is starting fresh.
//                 // savedTimeSpent: { seconds, minutes } object representing total time
//                 //                 already spent by the student, or null if fresh start.
//                 studentAnswers={savedAnswers}
//                 savedTimeSpent={savedTimeSpent}
//             />
//         );
//     }

//     const sectionsArray =
//         examDetails?.test_question_bank?.[0]?.test_questions || [];

//     const totalQuestions = sectionsArray.reduce((acc, section) => {
//         let count = 0;

//         if (section?.section_type === "non-coding") {
//             count =
//                 section?.questions?.reduce((innerCount, question) => {
//                     if (question.type === "grouped" && question.sub_questions) {
//                         return innerCount + question.sub_questions.length;
//                     }

//                     return innerCount + 1;
//                 }, 0) ??
//                 section?.question_no ??
//                 0;
//         } else {
//             count = section?.questions?.length ?? section?.question_no ?? 0;
//         }

//         return acc + (typeof count === "number" ? count : 0);
//     }, 0);

//     const pad = (n) => String(n).padStart(2, "0");

//     const canStartExam =
//         isMockTest ||
//         (!!selecetdSlotDetails && slotStatus === "ongoing" && !examStartLoading);

//     const renderSlotInfo = () => {
//         if (isMockTest) {
//             return (
//                 <div className="mt-4 border border-green-500 rounded-2xl p-4 bg-emerald-50 flex flex-col gap-2 text-sm md:text-base">
//                     <div className="flex items-center justify-between">
//                         <p className="text-gray-700">
//                             <span className="font-semibold text-green-800">Mock Test</span>
//                         </p>
//                         <span className="px-3 py-1 rounded-full text-xs font-semibold bg-green-100 text-green-800">
//                             Ready to start
//                         </span>
//                     </div>
//                     <p className="text-green-700 font-medium">
//                         Mock tests can be taken anytime. No slot selection required.
//                     </p>
//                 </div>
//             );
//         }

//         if (!selecetdSlotDetails) {
//             return (
//                 <p className="mt-4 text-sm md:text-base text-red-600">
//                     No slot selected. Please choose a slot to see timing and status.
//                 </p>
//             );
//         }

//         const startStr = formatUtcSlotTime(selecetdSlotDetails.slot_start_time);
//         const endStr = formatUtcSlotTime(selecetdSlotDetails.slot_end_time);

//         const statusMap = {
//             ongoing: {
//                 label: "Ongoing",
//                 cls: "text-green-700 bg-green-50",
//             },
//             expired: {
//                 label: "Expired",
//                 cls: "text-red-700 bg-red-50",
//             },
//             upcoming: {
//                 label: "Upcoming",
//                 cls: "text-blue-700 bg-blue-50",
//             },
//         };

//         const { label: statusLabel, cls: statusClass } =
//             statusMap[slotStatus] || statusMap.upcoming;

//         return (
//             <div className="mt-4 border border-gray-300 rounded-2xl p-4 bg-gray-50 flex flex-col gap-2 text-sm md:text-base">
//                 <div className="flex items-center justify-between">
//                     <p className="text-gray-700">
//                         <span className="font-semibold">Selected slot</span> {startStr} –{" "}
//                         {endStr}
//                     </p>
//                     <span
//                         className={`px-3 py-1 rounded-full text-xs font-semibold ${statusClass}`}
//                     >
//                         {statusLabel}
//                     </span>
//                 </div>

//                 {serverTimeError && (
//                     <p className="text-xs text-amber-500">{serverTimeError}</p>
//                 )}

//                 {slotStatus === "upcoming" && timeLeft.totalSeconds > 0 && (
//                     <div className="mt-2 inline-flex items-center gap-3 rounded-xl bg-blue-50 px-4 py-3 border border-blue-100">
//                         <div className="flex flex-col">
//                             <span className="text-xs font-semibold uppercase tracking-wide text-blue-700">
//                                 Starts in
//                             </span>
//                             {timeLeft.days >= 1 ? (
//                                 <span className="text-lg font-bold text-blue-900">
//                                     {timeLeft.days} day{timeLeft.days > 1 ? "s" : ""}{" "}
//                                     {timeLeft.hours} hour{timeLeft.hours !== 1 ? "s" : ""}
//                                 </span>
//                             ) : (
//                                 <span className="text-2xl font-mono font-extrabold text-blue-900">
//                                     {pad(timeLeft.hours)}:{pad(timeLeft.minutes)}:
//                                     {pad(timeLeft.seconds)}
//                                 </span>
//                             )}
//                         </div>
//                     </div>
//                 )}

//                 {slotStatus === "ongoing" && (
//                     <div className="mt-2 inline-flex flex-col gap-2 rounded-xl bg-emerald-50 px-4 py-3 border border-emerald-100">
//                         <p className="text-sm md:text-base text-emerald-800 font-medium">
//                             Your slot is currently active. You can start the exam now.
//                         </p>
//                     </div>
//                 )}

//                 {slotStatus === "expired" && (
//                     <p className="mt-2 text-sm md:text-base text-red-600">
//                         This slot has expired. Please contact your administrator.
//                     </p>
//                 )}
//             </div>
//         );
//     };

//     // ── Resume banner — shown on the instructions page when is_resuming is true ──
//     const renderResumeBanner = () => {
//         if (!participationStatus?.is_resuming) return null;

//         return (
//             <div className="mb-2 flex items-start gap-3 p-4 bg-amber-50 border border-amber-300 rounded-2xl shadow-sm">
//                 <div className="text-amber-500 text-xl mt-0.5 flex-shrink-0">⚠️</div>
//                 <div>
//                     <p className="text-sm font-bold text-amber-800">
//                         You are resuming a previous attempt
//                     </p>
//                     <p className="text-xs text-amber-700 mt-0.5">
//                         Your previous answers and progress have been loaded. You will
//                         continue from where you left off.
//                         {savedTimeSpent?.minutes != null && (
//                             <span className="ml-1 font-semibold">
//                                 Time already spent: ~{Math.round(savedTimeSpent.minutes)} min.
//                             </span>
//                         )}
//                     </p>
//                 </div>
//             </div>
//         );
//     };

//     return (
//         <div className="flex flex-col min-h-screen w-full justify-center items-center bg-gray-50 px-4 py-10">
//             {participationChecking && (
//                 <div className="fixed inset-0 z-[9999] bg-black/40 backdrop-blur-sm flex items-center justify-center px-4">
//                     <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 flex flex-col items-center gap-5 text-center border border-indigo-100">
//                         <div className="w-14 h-14 rounded-full bg-indigo-50 flex items-center justify-center">
//                             <Spinner />
//                         </div>
//                         <div>
//                             <h2 className="text-xl font-bold text-gray-900">
//                                 Checking your participation
//                             </h2>
//                             <p className="mt-2 text-sm text-gray-600">
//                                 Please wait while we verify your exam participation before
//                                 opening the exam screen.
//                             </p>
//                         </div>
//                     </div>
//                 </div>
//             )}

//             <ModalComponent
//                 isOpen={slotsModalOpen}
//                 onClose={() => setSlotsModalOpen(false)}
//             >
//                 <SlotsModal
//                     allSlots={allSlots}
//                     closeModal={() => {
//                         setSlotsModalOpen(false);
//                         fetchExamDetails();
//                     }}
//                 />
//             </ModalComponent>

//             <div className="max-w-4xl w-full bg-white shadow-xl rounded-3xl p-8 flex flex-col gap-6">
//                 <h1 className="text-2xl md:text-3xl font-bold text-center text-gray-800">
//                     {examDetails?.test_name || examDetails?.name || "Exam overview"}
//                     {isMockTest && (
//                         <span className="ml-2 px-3 py-1 bg-yellow-100 text-yellow-800 text-xs md:text-sm rounded-full font-semibold">
//                             Mock test
//                         </span>
//                     )}
//                 </h1>

//                 {/* ── Resume banner — appears just below title when resuming ── */}
//                 {renderResumeBanner()}

//                 <div className="flex flex-wrap justify-between text-gray-700 bg-gray-100 rounded-2xl p-4 text-sm md:text-base gap-2">
//                     <span>
//                         <span className="font-semibold">Total sections </span>
//                         {sectionsArray.length || 0}
//                     </span>
//                     <span>
//                         <span className="font-semibold">Total questions </span>
//                         {totalQuestions}
//                     </span>
//                 </div>

//                 {sectionsArray.length > 0 && (
//                     <div className="w-full bg-white shadow-md rounded-2xl p-6">
//                         <h2 className="text-xl font-semibold mb-3 text-gray-800 text-left">
//                             Sections overview
//                         </h2>
//                         <div className="grid grid-cols-5 font-semibold text-gray-600 border-b pb-2 mb-2 text-xs md:text-sm">
//                             <span>Section name</span>
//                             <span>Type</span>
//                             <span>Questions</span>
//                             <span>Marks</span>
//                             <span>Duration (mins)</span>
//                         </div>

//                         {sectionsArray.map((section, index) => {
//                             const questionCount =
//                                 section?.section_type === "non-coding"
//                                     ? section?.questions?.reduce((count, question) => {
//                                         if (
//                                             question.type === "grouped" &&
//                                             question.sub_questions
//                                         ) {
//                                             return count + question.sub_questions.length;
//                                         }

//                                         return count + 1;
//                                     }, 0) ??
//                                     section?.question_no ??
//                                     0
//                                     : section?.questions?.length ?? section?.question_no ?? 0;

//                             return (
//                                 <div
//                                     key={index}
//                                     className={`grid grid-cols-5 py-2 rounded-xl items-center transition-all hover:bg-gray-50 text-xs md:text-sm ${index % 2 === 0 ? "bg-gray-100/50" : "bg-transparent"
//                                         }`}
//                                 >
//                                     <span className="text-gray-800 font-medium">
//                                         {section.section_name || "Untitled section"}
//                                     </span>
//                                     <span className="text-gray-700">
//                                         {capitalizeFirstLetter(section.section_type) || "N/A"}
//                                     </span>
//                                     <span className="text-gray-700">{questionCount}</span>
//                                     <span className="text-gray-700">{section.marks ?? "-"}</span>
//                                     <span className="text-gray-700">
//                                         {section.duration ?? "-"}
//                                     </span>
//                                 </div>
//                             );
//                         })}
//                     </div>
//                 )}

//                 <div className="mt-3 rounded-2xl text-gray-800 leading-relaxed">
//                     <div className="w-auto shadow-lg border border-gray-200 p-4 rounded-xl mb-4">
//                         <h2 className="text-xl font-semibold mb-2">Instructions</h2>
//                         {examDetails?.assessment_information ? (
//                             <HtmlRenderer html={examDetails.assessment_information} />
//                         ) : (
//                             <p className="text-sm md:text-base text-gray-700">
//                                 No instructions available.
//                             </p>
//                         )}
//                     </div>

//                     <div className="mt-4 space-y-4 text-sm md:text-base text-gray-700 border border-gray-200 rounded-xl shadow-xl p-5">
//                         <p className="text-lg font-semibold text-gray-800">
//                             Read the instructions carefully before you proceed to take the
//                             exam. The questions are of MCQ type. You will be given options,
//                             mark the correct option. Use the following buttons to navigate
//                             within the exam.
//                         </p>

//                         <div className="w-full flex justify-center">
//                             <img
//                                 src={examButtonsImage}
//                                 alt="Exam action buttons"
//                                 className="w-full max-w-3xl rounded-lg border border-gray-200"
//                             />
//                         </div>

//                         <div className="w-full flex justify-center">
//                             <img
//                                 src={examNavigationImage}
//                                 alt="Exam navigation panel"
//                                 className="w-full max-w-xs rounded-lg border border-gray-200"
//                             />
//                         </div>

//                         <ul className="list-disc list-inside space-y-1">
//                             <li>
//                                 <span className="font-semibold">Mark for Review</span> In case
//                                 you want to review the question later.
//                             </li>
//                             <li>
//                                 <span className="font-semibold">Previous</span> Navigate to the
//                                 previous question.
//                             </li>
//                             <li>
//                                 <span className="font-semibold">Next</span> Navigate to the next
//                                 question.
//                             </li>
//                             <li>
//                                 <span className="font-semibold">Submit Test</span> The
//                                 assessment will be submitted. Use it carefully.
//                             </li>
//                             <li>
//                                 <span className="font-semibold">Remaining Time</span> The clock
//                                 reflects the amount of time left in the test.
//                             </li>
//                             <li>
//                                 <span className="font-semibold">Report an Error</span> Click if
//                                 you want to report an error in the question.
//                             </li>
//                             <li>
//                                 <span className="font-semibold">Question Paper</span> Click if
//                                 you want to see the complete question paper.
//                             </li>
//                         </ul>
//                     </div>
//                 </div>

//                 {renderSlotInfo()}

//                 <div className="flex justify-center mt-6 gap-3">
//                     {!isMockTest && !selecetdSlotDetails && (
//                         <Button
//                             label="Choose Slot"
//                             onClick={() => setSlotsModalOpen(true)}
//                             className="px-10 py-3 text-base font-semibold"
//                         />
//                     )}

//                     <Button
//                         label={
//                             participationChecking
//                                 ? "Checking Participation..."
//                                 : participationStatus?.is_resuming
//                                     ? "Resume Exam"
//                                     : "Start Exam"
//                         }
//                         onClick={handleExamStart}
//                         isLoading={examStartLoading || participationChecking}
//                         disabled={
//                             slotStatus !== "ongoing" ||
//                             !canStartExam ||
//                             participationChecking
//                         }
//                         className="px-10 py-3 text-base font-semibold"
//                     />

//                     <Button
//                         label="Go Back"
//                         onClick={() => navigate(-1)}
//                         variant="secondary"
//                     />
//                 </div>
//             </div>
//         </div>
//     );
// };

// export default AssessmentsNewPage;

// //is-resming version 1 end----------------------------------------------------