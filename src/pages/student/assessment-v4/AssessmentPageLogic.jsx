import { useState, useEffect, useRef, useCallback } from "react";
import { format } from "date-fns";
import { toast } from "react-toastify";

import { getCurrentServerTime } from "../../../api/exam/examApi";
import { createProctorSessionToken } from "../../../api/proctoring/proctoringApi";


export function detectBrowser() {
    if (typeof navigator === "undefined") {
        return { name: "Unknown", isChromeOrEdge: false };
    }

    if (navigator.userAgentData && Array.isArray(navigator.userAgentData.brands)) {
        const brands = navigator.userAgentData.brands.map((b) => b.brand.toLowerCase());

        const hasGoogleChrome = brands.some((b) => b.includes("google chrome") || b === "chrome");
        const hasMicrosoftEdge = brands.some((b) => b.includes("microsoft edge") || b === "edge");

        if (hasMicrosoftEdge) {
            return { name: "Edge", isChromeOrEdge: true };
        }

        if (hasGoogleChrome) {
            return { name: "Chrome", isChromeOrEdge: true };
        }

        return { name: "Chromium-based (non Chrome/Edge)", isChromeOrEdge: false };
    }

    const ua = navigator.userAgent.toLowerCase();

    if (ua.includes("edg/") || ua.includes(" edge/") || ua.includes("microsoft edge")) {
        return { name: "Edge", isChromeOrEdge: true };
    }

    if (
        ua.includes("chrome") &&
        ua.includes("safari") &&
        !ua.includes("edg/") &&
        !ua.includes(" edge/") &&
        !ua.includes("opr/") &&
        !ua.includes("opera")
    ) {
        return { name: "Chrome", isChromeOrEdge: true };
    }

    if (ua.includes("firefox")) {
        return { name: "Firefox", isChromeOrEdge: false };
    }

    if (ua.includes("safari") && !ua.includes("chrome")) {
        return { name: "Safari", isChromeOrEdge: false };
    }

    if (ua.includes("opr/") || ua.includes("opera")) {
        return { name: "Opera", isChromeOrEdge: false };
    }

    if (ua.includes("trident") || ua.includes("msie")) {
        return { name: "Internet Explorer", isChromeOrEdge: false };
    }

    return { name: "Unknown", isChromeOrEdge: false };
}

export function pickFirstDefined(sources, keys) {
    for (const source of sources) {
        if (!source || typeof source !== "object") continue;

        for (const key of keys) {
            const value = source[key];

            if (value !== undefined && value !== null && value !== "") {
                return value;
            }
        }
    }

    return undefined;
}

export function hasAnyKey(sources, keys) {
    return sources.some(
        (source) =>
            source &&
            typeof source === "object" &&
            keys.some((key) => source[key] !== undefined)
    );
}

export function isTrue(value) {
    return value === true || value === 1 || value === "1" || value === "true";
}

export function maskToken(token) {
    if (!token) {
        return null;
    }

    const tokenString = String(token);

    if (tokenString.length <= 30) {
        return tokenString;
    }

    return `${tokenString.slice(0, 18)}...${tokenString.slice(-12)}`;
}

export function parseLiteralSlotDate(isoString) {
    if (!isoString || typeof isoString !== "string") {
        return null;
    }

    const cleanIso = isoString.replace("Z", "");

    const [datePart, timePart = "00:00:00"] = cleanIso.split("T");

    if (!datePart) {
        return null;
    }

    const [year, month, day] = datePart.split("-").map(Number);

    const [hh = "0", mm = "0", ss = "0"] = timePart.split(":");

    const second = String(ss).split(".")[0];

    const parsedDate = new Date(
        year,
        month - 1,
        day,
        Number(hh),
        Number(mm),
        Number(second || 0)
    );

    return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
}

export function getServerNowAsIstLiteralDate(dateObj) {
    if (!dateObj) {
        return null;
    }

    const parts = new Intl.DateTimeFormat("en-CA", {
        timeZone: "Asia/Kolkata",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
    }).formatToParts(dateObj);

    const getPart = (type) => Number(parts.find((part) => part.type === type)?.value);

    const parsedDate = new Date(
        getPart("year"),
        getPart("month") - 1,
        getPart("day"),
        getPart("hour"),
        getPart("minute"),
        getPart("second")
    );

    return Number.isNaN(parsedDate.getTime()) ? null : parsedDate;
}

export function getSlotStatus(slotDetails, nowComparableMs) {
    if (!slotDetails || nowComparableMs == null) {
        return "upcoming";
    }

    const startDate = parseLiteralSlotDate(slotDetails.slot_start_time);
    const endDate = parseLiteralSlotDate(slotDetails.slot_end_time);

    if (!startDate || !endDate) {
        return "upcoming";
    }

    const startMs = startDate.getTime();
    const endMs = endDate.getTime();

    if (nowComparableMs >= endMs) {
        return "expired";
    }

    if (nowComparableMs >= startMs) {
        return "ongoing";
    }

    return "upcoming";
}

const EMPTY_COUNTDOWN = {
    totalSeconds: 0,
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
};

export function getEmptyCountdown() {
    return { ...EMPTY_COUNTDOWN };
}

export function getSlotCountdown(slotDetails, nowComparableMs) {
    const startDate = parseLiteralSlotDate(slotDetails?.slot_start_time);

    if (!startDate || nowComparableMs == null) {
        return getEmptyCountdown();
    }

    let diffSec = Math.max(0, Math.floor((startDate.getTime() - nowComparableMs) / 1000));

    const totalSeconds = diffSec;

    const days = Math.floor(diffSec / (24 * 3600));

    diffSec -= days * 24 * 3600;

    const hours = Math.floor(diffSec / 3600);

    diffSec -= hours * 3600;

    const minutes = Math.floor(diffSec / 60);

    const seconds = diffSec - minutes * 60;

    return { totalSeconds, days, hours, minutes, seconds };
}

export function getGraceCountdown(slotDetails, nowComparableMs) {
    const startDate = parseLiteralSlotDate(slotDetails?.slot_start_time);

    if (!startDate || nowComparableMs == null) {
        return getEmptyCountdown();
    }

    const graceEndMs = startDate.getTime() + 15 * 60 * 1000;

    const graceSec = Math.max(0, Math.floor((graceEndMs - nowComparableMs) / 1000));

    return {
        totalSeconds: graceSec,
        days: 0,
        hours: 0,
        minutes: Math.floor(graceSec / 60),
        seconds: graceSec % 60,
    };
}

export function formatResumeCountdown(totalSeconds) {
    const safeSeconds = Math.max(0, Number(totalSeconds || 0));

    const minutes = Math.floor(safeSeconds / 60);

    const seconds = safeSeconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function formatUtcSlotTime(isoString) {
    const d = parseLiteralSlotDate(isoString);

    if (!d) {
        return "N/A";
    }

    return format(d, "dd MMM yyyy, HH:mm");
}

export function extractStartedExamSections(response) {
    const possibleRoots = [
        response,
        response?.data,
        Array.isArray(response?.data) ? response.data[0] : null,
        response?.exam,
        response?.data?.exam,
        response?.assessment,
        response?.data?.assessment,
    ].filter(Boolean);

    for (const root of possibleRoots) {
        const sections = root?.test_question_bank?.[0]?.test_questions;

        if (Array.isArray(sections)) {
            return sections;
        }
    }

    return null;
}

export function getMediaPermissionMessage(err) {
    const errName = err?.name;

    if (errName === "NotAllowedError" || errName === "PermissionDeniedError") {
        return "Camera or microphone permission was denied. Please allow access in your browser and try again.";
    }

    if (errName === "NotFoundError" || errName === "DevicesNotFoundError") {
        return "No usable camera or microphone was found. Please connect a working device and try again.";
    }

    if (errName === "NotReadableError" || errName === "TrackStartError") {
        return "Your camera or microphone is already in use by another application. Close other apps that use camera/mic and try again.";
    }

    if (errName === "OverconstrainedError") {
        return "Your camera or microphone does not meet the required constraints. Try a different device or reset your browser settings.";
    }

    if (errName === "AbortError") {
        return "The request to access camera or microphone was aborted. Please try again.";
    }

    if (err?.message?.toLowerCase().includes("denied")) {
        return "You need to allow camera and microphone access from your browser to start the exam.";
    }

    return (
        err?.message ||
        "You need to allow camera and microphone access to start the exam."
    );
}

export function getTotalQuestions(sectionsArray) {
    return sectionsArray.reduce((acc, section) => {
        let count = 0;

        if (section?.section_type === "non-coding") {
            count =
                section?.questions?.reduce((innerCount, question) => {
                    if (question?.type === "grouped" && Array.isArray(question?.sub_questions)) {
                        return innerCount + question.sub_questions.length;
                    }

                    return innerCount + 1;
                }, 0) ??
                section?.question_no ??
                0;
        } else {
            count = section?.questions?.length ?? section?.question_no ?? 0;
        }

        return acc + (typeof count === "number" ? count : 0);
    }, 0);
}

export function getSectionQuestionCount(section) {
    return section?.section_type === "non-coding"
        ? section?.questions?.reduce((count, question) => {
            if (question.type === "grouped" && question.sub_questions) {
                return count + question.sub_questions.length;
            }

            return count + 1;
        }, 0) ??
        section?.question_no ??
        0
        : section?.questions?.length ?? section?.question_no ?? 0;
}

export function computeMockAttemptInfo({ examDetails, participationStatus, isMockTest }) {
    const sources = [examDetails, participationStatus];

    const limitRaw =
        pickFirstDefined(sources, [
            "attempt_limit_per_test",
            "attempt_limit",
            "max_attempts",
            "total_attempts_allowed",
        ]) ?? null;

    const usedRaw =
        pickFirstDefined(sources, [
            "attempts_used",
            "attempts_done",
            "attempts_taken",
            "attempt_count",
            "attempts_count",
        ]) ??
        examDetails?.mock_attempt_counts?.total_count ??
        examDetails?.company_paper_attempt_counts?.total_count ??
        participationStatus?.mock_attempt_counts?.total_count ??
        participationStatus?.company_paper_attempt_counts?.total_count ??
        null;

    const remainingRaw = pickFirstDefined(sources, ["attempts_remaining", "attempts_left"]) ?? null;

    const canAttemptRaw = pickFirstDefined(sources, ["can_attempt"]);

    const mockAttemptsUsedKnown =
        usedRaw !== null && usedRaw !== "" && Number.isFinite(Number(usedRaw));

    const mockAttemptLimit =
        limitRaw !== null && limitRaw !== "" && Number.isFinite(Number(limitRaw))
            ? Math.max(0, Number(limitRaw))
            : null;

    const mockAttemptsUsed = Number.isFinite(Number(usedRaw))
        ? Math.max(0, Number(usedRaw))
        : 0;

    const mockAttemptsRemaining =
        remainingRaw !== null && remainingRaw !== "" && Number.isFinite(Number(remainingRaw))
            ? Math.max(0, Number(remainingRaw))
            : mockAttemptLimit !== null
                ? Math.max(0, mockAttemptLimit - mockAttemptsUsed)
                : null;

    const isDemoInstitute = isTrue(examDetails?.is_demo_institute);

    const mockCanAttempt = !isMockTest
        ? true
        : isDemoInstitute
            ? true
            : canAttemptRaw !== undefined
                ? isTrue(canAttemptRaw)
                : mockAttemptsRemaining !== null
                    ? mockAttemptsRemaining > 0
                    : true;

    const attemptsUsedPercent =
        mockAttemptLimit !== null && mockAttemptLimit > 0 && mockAttemptsUsedKnown
            ? Math.min(100, Math.round((mockAttemptsUsed / mockAttemptLimit) * 100))
            : null;

    return {
        hasMockAttemptMetadata: isMockTest,
        isDemoInstitute,
        mockAttemptLimit,
        mockAttemptsUsed,
        mockAttemptsUsedKnown,
        mockAttemptsRemaining,
        mockCanAttempt,
        attemptsUsedPercent,
    };
}


export function useProctorProcessMonitor(mountedRef) {
    const [proctorProcessMonitorMessage, setProctorProcessMonitorMessage] = useState(null);

    const queueRef = useRef([]);
    const timerRef = useRef(null);
    const activeRef = useRef(false);

    const clearProctorProcessMonitorMessages = useCallback(() => {
        if (timerRef.current) {
            clearTimeout(timerRef.current);
            timerRef.current = null;
        }

        queueRef.current = [];

        activeRef.current = false;

        setProctorProcessMonitorMessage(null);
    }, []);

    const showNextProctorProcessMonitorMessage = useCallback(() => {
        if (!mountedRef.current) {
            return;
        }

        if (activeRef.current) {
            return;
        }

        const nextMessage = queueRef.current.shift();

        if (!nextMessage) {
            setProctorProcessMonitorMessage(null);
            return;
        }

        activeRef.current = true;

        setProctorProcessMonitorMessage(nextMessage);

        timerRef.current = setTimeout(() => {
            if (!mountedRef.current) {
                return;
            }

            setProctorProcessMonitorMessage(null);

            activeRef.current = false;

            timerRef.current = null;

            setTimeout(() => {
                if (mountedRef.current) {
                    showNextProctorProcessMonitorMessage();
                }
            }, 200);
        }, 4500);
    }, [mountedRef]);

    const enqueueProctorProcessMonitorMessage = useCallback(
        (payload) => {
            const message =
                typeof payload?.message === "string" ? payload.message.trim() : "";

            if (!message) {
                return;
            }

            console.log("[PROCTOR][PROCESS MONITOR] Message received:", message);

            queueRef.current.push(message);

            if (!activeRef.current) {
                showNextProctorProcessMonitorMessage();
            }
        },
        [showNextProctorProcessMonitorMessage]
    );

    return {
        proctorProcessMonitorMessage,
        clearProctorProcessMonitorMessages,
        enqueueProctorProcessMonitorMessage,
    };
}


export function useServerTimeOffset(mountedRef) {
    const [serverOffsetMs, setServerOffsetMs] = useState(null);
    const [serverTimeError, setServerTimeError] = useState(null);

    useEffect(() => {
        const syncServerTime = async () => {
            try {
                setServerTimeError(null);

                const res = await getCurrentServerTime();

                const serverNowMs = new Date(res?.now).getTime();

                if (Number.isNaN(serverNowMs)) {
                    throw new Error("Invalid server time received");
                }

                const clientNowMs = Date.now();

                const offset = serverNowMs - clientNowMs;

                if (mountedRef.current) {
                    setServerOffsetMs(offset);
                }
            } catch (err) {
                console.error("Failed to sync server time:", err);

                if (mountedRef.current) {
                    setServerTimeError("Could not sync server time; using device time.");

                    setServerOffsetMs(0);
                }
            }
        };

        syncServerTime();
    }, [mountedRef]);

    return { serverOffsetMs, serverTimeError };
}


export function useBrowserSupport() {
    const [browserName, setBrowserName] = useState("Unknown");
    const [isSupportedBrowser, setIsSupportedBrowser] = useState(true);

    useEffect(() => {
        const { name, isChromeOrEdge } = detectBrowser();

        setBrowserName(name);

        setIsSupportedBrowser(isChromeOrEdge);

        if (!isChromeOrEdge) {
            toast.error(
                `You are using ${name}. Please switch to Google Chrome or Microsoft Edge to start the exam.`
            );
        }
    }, []);

    return { browserName, isSupportedBrowser };
}


export function useSlotCountdown({
    selectedSlotDetails,
    isMockTest,
    isExamStarted,
    serverOffsetMs,
    mountedRef,
}) {
    const [timeLeft, setTimeLeft] = useState(getEmptyCountdown());

    const [slotStatus, setSlotStatus] = useState("upcoming");

    useEffect(() => {
        if (serverOffsetMs === null) {
            return;
        }

        if (!selectedSlotDetails || isMockTest) {
            setSlotStatus("ongoing");

            setTimeLeft(getEmptyCountdown());

            return;
        }

        const tick = () => {
            if (!mountedRef.current) {
                return;
            }

            const serverNowDate = new Date(Date.now() + serverOffsetMs);

            const nowComparableDate = getServerNowAsIstLiteralDate(serverNowDate);

            const nowComparableMs = nowComparableDate ? nowComparableDate.getTime() : null;

            const currentStatus = getSlotStatus(selectedSlotDetails, nowComparableMs);

            setSlotStatus(currentStatus);

            if (currentStatus === "expired") {
                setTimeLeft(getEmptyCountdown());

                return;
            }

            if (currentStatus === "ongoing") {
                setTimeLeft(getGraceCountdown(selectedSlotDetails, nowComparableMs));

                return;
            }

            setTimeLeft(getSlotCountdown(selectedSlotDetails, nowComparableMs));
        };

        if (!isExamStarted) {
            tick();
        }

        const intervalId = setInterval(tick, 1000);

        return () => clearInterval(intervalId);
    }, [selectedSlotDetails, isMockTest, isExamStarted, serverOffsetMs, mountedRef]);

    return { timeLeft, slotStatus, setSlotStatus };
}


export function useSelfResumeCountdown({
    selfResumeState,
    setSelfResumeState,
    isExamStarted,
    isMockTest,
    setTerminatedExam,
}) {
    useEffect(() => {
        if (!selfResumeState.active || isExamStarted || isMockTest) {
            return undefined;
        }

        if (selfResumeState.remainingSeconds === null) {
            return undefined;
        }

        if (Number(selfResumeState.remainingSeconds) <= 0) {
            setSelfResumeState((prev) => ({
                ...prev,
                active: false,
                remainingSeconds: 0,
            }));

            setTerminatedExam(true);

            return undefined;
        }

        const intervalId = setInterval(() => {
            setSelfResumeState((prev) => {
                if (!prev.active || prev.remainingSeconds === null) {
                    return prev;
                }

                const nextSeconds = Math.max(0, Number(prev.remainingSeconds || 0) - 1);

                if (nextSeconds <= 0) {
                    setTerminatedExam(true);

                    return {
                        ...prev,
                        active: false,
                        remainingSeconds: 0,
                    };
                }

                return {
                    ...prev,
                    remainingSeconds: nextSeconds,
                };
            });
        }, 1000);

        return () => clearInterval(intervalId);
    }, [
        selfResumeState.active,
        selfResumeState.remainingSeconds,
        isExamStarted,
        isMockTest,
    ]);
}


export function useResumeElapsedTracking() {
    const [additionalResumeTimeSpentSeconds, setAdditionalResumeTimeSpentSeconds] = useState(0);

    const resumeSnapshotStartedAtRef = useRef(null);

    const startResumeElapsedTracking = useCallback(() => {
        resumeSnapshotStartedAtRef.current = Date.now();

        setAdditionalResumeTimeSpentSeconds(0);
    }, []);

    const resetResumeElapsedTracking = useCallback(() => {
        resumeSnapshotStartedAtRef.current = null;

        setAdditionalResumeTimeSpentSeconds(0);
    }, []);

    const captureAdditionalResumeTimeSpent = useCallback(() => {
        const startedAt = resumeSnapshotStartedAtRef.current;

        if (!startedAt) {
            setAdditionalResumeTimeSpentSeconds(0);

            return 0;
        }

        const elapsedSeconds = Math.max(0, Math.floor((Date.now() - startedAt) / 1000));

        setAdditionalResumeTimeSpentSeconds(elapsedSeconds);

        return elapsedSeconds;
    }, []);

    return {
        additionalResumeTimeSpentSeconds,
        startResumeElapsedTracking,
        resetResumeElapsedTracking,
        captureAdditionalResumeTimeSpent,
    };
}


export async function launchProctorApplication({
    isProctoringExam,
    examId: routeExamId,
    scheduleId: routeScheduleId,
    selectedSlotDetails,
    setupBrowserProctorSocket,
    mountedRef,
    setStartupPhase,
    setStartupMessages,
    setStartupError,
    setProctorApplicationMissing,
    setProctoringSessionId,
    setProctoringLaunchActive,
    proctorApplicationMissingRef,
    startupSignalRef,
    startupErrorRef,
    proctorTerminationHandledRef,
    secureCompletionConfirmedRef,
}) {
    const launchStartedAt = Date.now();

    const getElapsedMs = () => Date.now() - launchStartedAt;

    console.log("============================================================");
    console.log("[PROCTOR DEBUG] launchProctoringApplication() ENTERED");
    console.log("[PROCTOR DEBUG] Timestamp:", new Date().toISOString());
    console.log("[PROCTOR DEBUG] Current browser URL:", window.location.href);
    console.log("[PROCTOR DEBUG] document.visibilityState:", document.visibilityState);
    console.log("[PROCTOR DEBUG] document.hidden:", document.hidden);
    console.log("[PROCTOR DEBUG] document.hasFocus():", document.hasFocus());
    console.log("[PROCTOR DEBUG] isProctoringExam:", isProctoringExam);

    if (!isProctoringExam) {
        console.warn("[PROCTOR DEBUG] ABORTING: This is not a proctoring exam.");

        return false;
    }

    let localUserData = {};

    try {
        const rawUserData = localStorage.getItem("userData");

        console.log("[PROCTOR DEBUG] userData exists:", !!rawUserData);

        localUserData = JSON.parse(rawUserData || "{}");
    } catch (userDataError) {
        console.error("[PROCTOR DEBUG] Failed to parse userData:", userDataError);

        localUserData = {};
    }

    const studentId = Number(localUserData?.user_id);

    const examId = Number(routeExamId);

    const scheduleIdNumber = Number(routeScheduleId);

    const slotId = Number(selectedSlotDetails?.id);

    console.log("[PROCTOR DEBUG] Resolved launch parameters:", {
        studentId,
        examId,
        scheduleId: scheduleIdNumber,
        slotId,
    });

    console.log("[PROCTOR DEBUG] Selected slot:", selectedSlotDetails);

    if (!studentId) {
        console.error("[PROCTOR DEBUG] Student ID is missing/invalid:", studentId);

        throw new Error("Student information missing. Please login again.");
    }

    if (!slotId) {
        console.error("[PROCTOR DEBUG] Slot ID is missing/invalid:", slotId);

        throw new Error("Your exam slot information is missing.");
    }

    console.log(`[PROCTOR DEBUG +${getElapsedMs()}ms] Calling createProctorSessionToken()`);

    let sessionResponse;

    try {
        sessionResponse = await createProctorSessionToken({
            exam_id: examId,
            schedule_id: scheduleIdNumber,
            slot_id: slotId,
        });

        console.log(`[PROCTOR DEBUG +${getElapsedMs()}ms] createProctorSessionToken() completed`);
    } catch (sessionError) {
        console.error(
            `[PROCTOR DEBUG +${getElapsedMs()}ms] createProctorSessionToken() FAILED:`,
            sessionError
        );

        throw sessionError;
    }

    console.log("[PROCTOR DEBUG] Session response summary:", {
        hasResponse: !!sessionResponse,
        hasToken: !!sessionResponse?.token,
        tokenType: typeof sessionResponse?.token,
        tokenLength: sessionResponse?.token ? String(sessionResponse.token).length : 0,
        maskedToken: maskToken(sessionResponse?.token),
        proctor_session_id: sessionResponse?.proctor_session_id,
        success: sessionResponse?.success,
        message: sessionResponse?.message,
    });

    if (!sessionResponse?.token) {
        console.error("[PROCTOR DEBUG] Token missing from session response.");

        throw new Error(
            sessionResponse?.message || "Unable to create secure proctoring session."
        );
    }

    if (!sessionResponse?.proctor_session_id) {
        console.error("[PROCTOR DEBUG] proctor_session_id missing from session response.");

        throw new Error("Secure proctor session id was not returned by the server.");
    }

    const rawToken = String(sessionResponse.token);

    console.log("[PROCTOR DEBUG] Token integrity checks:", {
        length: rawToken.length,
        startsWithWhitespace: /^\s/.test(rawToken),
        endsWithWhitespace: /\s$/.test(rawToken),
        containsSpace: rawToken.includes(" "),
        containsNewLine: rawToken.includes("\n") || rawToken.includes("\r"),
        trimmedLength: rawToken.trim().length,
        rawEqualsTrimmed: rawToken === rawToken.trim(),
        dotCount: (rawToken.match(/\./g) || []).length,
        maskedToken: maskToken(rawToken),
    });

    const tokenParts = rawToken.split(".");

    console.log("[PROCTOR DEBUG] JWT structure:", {
        parts: tokenParts.length,
        headerLength: tokenParts[0]?.length,
        payloadLength: tokenParts[1]?.length,
        signatureLength: tokenParts[2]?.length,
    });

    const createdProctorSessionId = String(sessionResponse.proctor_session_id);

    console.log("[PROCTOR DEBUG] Created proctor session ID:", createdProctorSessionId);

    console.log(`[PROCTOR DEBUG +${getElapsedMs()}ms] Calling setupBrowserProctorSocket()`);

    try {
        setStartupPhase("Connecting to the secure assessment service...");

        await new Promise((resolve, reject) => {
            const timeoutId = setTimeout(
                () => reject(new Error("Unable to join the secure assessment session. Please try again.")),
                10000
            );

            try {
                setupBrowserProctorSocket({
                    token: sessionResponse.token,
                    proctorSessionId: createdProctorSessionId,
                    onJoined: () => {
                        clearTimeout(timeoutId);
                        resolve();
                    },
                    onError: (error) => {
                        clearTimeout(timeoutId);
                        reject(error);
                    },
                });
            } catch (error) {
                clearTimeout(timeoutId);
                reject(error);
            }
        });

        if (!mountedRef.current) return false;

        setStartupPhase("Opening Skolariq Proctor. Allow the browser to open the application if prompted.");

        console.log(
            `[PROCTOR DEBUG +${getElapsedMs()}ms] setupBrowserProctorSocket() returned successfully`
        );
    } catch (socketSetupError) {
        console.error(
            "[PROCTOR DEBUG] setupBrowserProctorSocket() threw an error:",
            socketSetupError
        );

        throw socketSetupError;
    }

    setProctoringSessionId(createdProctorSessionId);

    console.log(
        "[PROCTOR DEBUG] React proctoringSessionId state requested:",
        createdProctorSessionId
    );

    const encodedToken = encodeURIComponent(rawToken);

    const protocolUrl = `skolariq-prod-proctor://launch?token=${encodedToken}`;

    console.log("[PROCTOR DEBUG] Protocol construction:", {
        rawTokenLength: rawToken.length,
        encodedTokenLength: encodedToken.length,
        encodedEqualsRaw: encodedToken === rawToken,
        protocolUrlLength: protocolUrl.length,
        protocolPrefixCorrect: protocolUrl.startsWith("skolariq-prod-proctor://launch?token="),
        containsPercentEncoding: encodedToken.includes("%"),
    });

    console.log(
        "[PROCTOR DEBUG] Masked protocol URL:",
        `skolariq-prod-proctor://launch?token=${maskToken(encodedToken)}`
    );

    console.log("[PROCTOR DEBUG] Protocol URL first 80 chars:", protocolUrl.slice(0, 80));

    console.log("[PROCTOR DEBUG] Protocol URL last 40 chars:", protocolUrl.slice(-40));

    console.log("[PROCTOR DEBUG] IMPORTANT URL CHARACTER CHECK:", {
        containsSpace: protocolUrl.includes(" "),
        containsNewline: protocolUrl.includes("\n") || protocolUrl.includes("\r"),
        containsTab: protocolUrl.includes("\t"),
        endsWithWhitespace: /\s$/.test(protocolUrl),
    });

    setProctoringLaunchActive(false);

    console.log(`[PROCTOR DEBUG +${getElapsedMs()}ms] Preparing browser external-protocol launch`);

    return new Promise((resolve, reject) => {
        let launchDetected = false;
        let blurDetected = false;
        let pageHideDetected = false;
        let visibilityHiddenDetected = false;

        const markLaunchDetected = (source) => {
            launchDetected = true;

            console.log(`[PROCTOR DEBUG +${getElapsedMs()}ms] Launch signal detected:`, source);

            console.log("[PROCTOR DEBUG] Browser state at launch signal:", {
                visibilityState: document.visibilityState,
                hidden: document.hidden,
                hasFocus: document.hasFocus(),
            });
        };

        const handleBlur = () => {
            blurDetected = true;

            markLaunchDetected("window.blur");
        };

        const handlePageHide = (event) => {
            pageHideDetected = true;

            console.log("[PROCTOR DEBUG] pagehide event:", {
                persisted: event?.persisted,
            });

            markLaunchDetected("window.pagehide");
        };

        const handleVisibilityChange = () => {
            console.log(`[PROCTOR DEBUG +${getElapsedMs()}ms] visibilitychange event:`, {
                visibilityState: document.visibilityState,
                hidden: document.hidden,
                hasFocus: document.hasFocus(),
            });

            if (document.hidden) {
                visibilityHiddenDetected = true;

                markLaunchDetected("document.visibilitychange -> hidden");
            }
        };

        const cleanup = () => {
            console.log(`[PROCTOR DEBUG +${getElapsedMs()}ms] Cleaning launch detection listeners`);

            window.removeEventListener("blur", handleBlur);

            window.removeEventListener("pagehide", handlePageHide);

            document.removeEventListener("visibilitychange", handleVisibilityChange);
        };

        window.addEventListener("blur", handleBlur);

        window.addEventListener("pagehide", handlePageHide);

        document.addEventListener("visibilitychange", handleVisibilityChange);

        console.log(`[PROCTOR DEBUG +${getElapsedMs()}ms] Launch detection listeners attached`);

        console.log("[PROCTOR DEBUG] Browser state BEFORE protocol navigation:", {
            visibilityState: document.visibilityState,
            hidden: document.hidden,
            hasFocus: document.hasFocus(),
        });

        try {
            console.log(
                `[PROCTOR DEBUG +${getElapsedMs()}ms] About to execute window.location.href = protocolUrl`
            );

            console.log("[PROCTOR DEBUG] protocolUrl type:", typeof protocolUrl);

            console.log("[PROCTOR DEBUG] protocolUrl length:", protocolUrl.length);

            window.location.href = protocolUrl;

            console.log(
                `[PROCTOR DEBUG +${getElapsedMs()}ms] window.location.href assignment DID NOT THROW`
            );

            setTimeout(() => {
                console.log(
                    `[PROCTOR DEBUG +${getElapsedMs()}ms] Browser state 500ms after protocol assignment:`,
                    {
                        browserHref: window.location.href,
                        visibilityState: document.visibilityState,
                        hidden: document.hidden,
                        hasFocus: document.hasFocus(),
                        launchDetected,
                    }
                );
            }, 500);

            setTimeout(() => {
                console.log(
                    `[PROCTOR DEBUG +${getElapsedMs()}ms] Browser state 2000ms after protocol assignment:`,
                    {
                        browserHref: window.location.href,
                        visibilityState: document.visibilityState,
                        hidden: document.hidden,
                        hasFocus: document.hasFocus(),
                        launchDetected,
                    }
                );
            }, 2000);
        } catch (error) {
            console.error(
                `[PROCTOR DEBUG +${getElapsedMs()}ms] window.location.href assignment THREW:`,
                error
            );

            cleanup();

            reject(error);

            return;
        }

        setTimeout(() => {
            console.log("============================================================");

            console.log(
                `[PROCTOR DEBUG +${getElapsedMs()}ms] 10-SECOND NATIVE APPLICATION RESPONSE CHECK`
            );

            console.log("[PROCTOR DEBUG] Launch detection summary:", {
                launchDetected,
                blurDetected,
                pageHideDetected,
                visibilityHiddenDetected,
                nativeStartupSignalReceived: startupSignalRef.current,
                currentBrowserHref: window.location.href,
                visibilityState: document.visibilityState,
                hidden: document.hidden,
                hasFocus: document.hasFocus(),
            });

            cleanup();

            if (proctorTerminationHandledRef.current || secureCompletionConfirmedRef.current) {
                resolve(false);

                return;
            }

            if (startupErrorRef.current) {
                reject(new Error(startupErrorRef.current));

                return;
            }

            if (startupSignalRef.current) {
                console.log("[PROCTOR DEBUG] RESULT: Native Skolariq Proctor startup status received.");

                proctorApplicationMissingRef.current = false;

                if (mountedRef.current) {
                    setProctorApplicationMissing(false);

                    setProctoringLaunchActive(true);
                }

                resolve(true);

                return;
            }

            const missingApplicationMessage =
                "Skolariq Proctor could not be opened. If the application is not installed on this computer, please download and install Skolariq Proctor before starting the assessment.";

            console.error(
                "[PROCTOR DEBUG] RESULT: No native startup status was received within 10 seconds."
            );

            console.error(
                "[PROCTOR DEBUG] Browser focus/blur is not treated as proof that the native application started."
            );

            startupErrorRef.current = missingApplicationMessage;

            proctorApplicationMissingRef.current = true;

            if (mountedRef.current) {
                setProctorApplicationMissing(true);

                setStartupMessages([]);

                setStartupPhase("");

                setStartupError(missingApplicationMessage);

                setProctoringLaunchActive(false);
            }

            reject(new Error(missingApplicationMessage));
        }, 10000);
    });
}