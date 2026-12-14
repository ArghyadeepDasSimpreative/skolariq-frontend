import { useState, useEffect, useRef } from "react";
import { toast } from "react-toastify";

import Spinner from "../../../components/Spinner";
import Button from "../../../components/Button";

import { formatResumeCountdown } from "./assessmentPageLogic";


export function ProctorSetupTrialCard({ disabled = false }) {
    const [launchRequested, setLaunchRequested] = useState(false);
    const lastLaunchRef = useRef(0);

    function launchTrial() {
        if (disabled || Date.now() - lastLaunchRef.current < 1500) return;
        lastLaunchRef.current = Date.now();
        try {
            // const trialProtocolUrl = "skolariq-proctor-test://launch";
            const trialProtocolUrl = "skolariq-prod-proctor-test://launch";
            window.location.href = trialProtocolUrl;
            setLaunchRequested(true);
        } catch {
            toast.error("Unable to request the setup trial. Check your Skolariq Proctor installation.");
        }
    }

    return (
        <section aria-label="Assessment setup trial" className="w-full overflow-hidden rounded-2xl border border-indigo-200 bg-white shadow-sm text-left">
            <div className="flex flex-col gap-5 p-5 md:flex-row md:items-center md:justify-between md:p-6">
                <div className="flex items-start gap-4 min-w-0">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-700">
                        <svg aria-hidden="true" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
                            <rect x="3" y="4" width="18" height="13" rx="2" />
                            <path d="M8 21h8m-4-4v4m-3-10 2 2 4-4" />
                        </svg>
                    </div>
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">Before your assessment</p>
                        <h2 className="mt-1 text-lg font-bold text-slate-900">Check your exam setup</h2>
                        <p className="mt-1 text-sm leading-6 text-slate-600">Test your camera, microphone, sitting position and surroundings with live guidance in Skolariq Proctor.</p>
                        <div className="mt-3 flex flex-wrap gap-2 text-xs font-medium text-slate-600">
                            {["Camera & microphone", "Face & posture", "Surroundings"].map(label => (
                                <span key={label} className="rounded-md bg-slate-100 px-2.5 py-1">{label}</span>
                            ))}
                        </div>
                    </div>
                </div>
                <div className="shrink-0 md:w-48">
                    <button type="button" onClick={launchTrial}
                        disabled={disabled}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-indigo-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:cursor-not-allowed disabled:opacity-50">
                        {launchRequested ? "Open trial again" : "Launch setup trial"}
                        <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17 17 7M7 7h10v10" /></svg>
                    </button>
                    <p className="mt-2 text-center text-xs text-slate-500">Optional practice · No exam attempt</p>
                </div>
            </div>
            <div className="border-t border-indigo-100 bg-indigo-50/60 px-5 py-3 text-xs leading-5 text-slate-600 md:px-6" role="status" aria-live="polite">
                {launchRequested
                    ? "Launch requested. Allow your browser to open Skolariq Proctor if prompted. If nothing opens, check that the updated application is installed. Close the trial with Esc, Q or Exit Trial before starting your exam."
                    : "The trial does not start your exam or save violation evidence. Close the trial before starting your assessment."}
            </div>
        </section>
    );
}




export const PROCTOR_STARTUP_STEPS = [
    { label: "Application verification", start: "Checking required application files...", done: "Required application files are ready." },
    { label: "Previous session check", start: "Checking for an earlier Skolariq Proctor session...", done: "Previous session check completed." },
    { label: "Application safety checks", start: "Checking for applications that may interfere with the assessment...", done: "Application safety checks completed." },
    { label: "Camera and microphone", start: "Checking your camera and microphone...", done: "Camera and microphone are ready." },
    { label: "Secure connection", start: "Connecting to the secure assessment session...", done: "Secure assessment connection established." },
    { label: "Secure assessment environment", start: "Opening the secure assessment environment...", done: "Secure assessment environment is ready." },
];


export function ProctorStartupPanel({ messages, phase, error, notices, onBack, examName, applicationMissing = false }) {
    const completed = PROCTOR_STARTUP_STEPS.filter(step => messages.includes(step.done)).length;
    const ready = messages.includes(PROCTOR_STARTUP_STEPS[5].done);
    const latest = messages[messages.length - 1];
    const [longWait, setLongWait] = useState(false);

    useEffect(() => {
        if (ready || error || applicationMissing) return undefined;
        const timer = setTimeout(() => setLongWait(true), 120000);
        return () => clearTimeout(timer);
    }, [ready, error, applicationMissing]);

    if (applicationMissing) {
        return (
            <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-50 via-red-50 to-amber-50 px-4 py-8">
                <div className="w-full max-w-xl overflow-hidden rounded-3xl border border-red-200 bg-white shadow-xl">
                    <div className="px-6 py-8 text-center md:px-8 md:py-10">
                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-red-50 text-2xl font-extrabold text-red-700">
                            !
                        </div>

                        <p className="mt-5 text-xs font-bold uppercase tracking-wider text-red-600">
                            Skolariq Proctor
                        </p>

                        <h1 className="mt-2 text-2xl font-extrabold text-slate-900 md:text-3xl">
                            Skolariq Proctor could not be opened
                        </h1>

                        <p className="mt-2 break-words text-sm text-slate-500">
                            {examName}
                        </p>

                        <div
                            role="alert"
                            aria-live="assertive"
                            className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-5 py-5 text-left"
                        >
                            <p className="text-sm font-semibold leading-6 text-red-800">
                                {error || "The Skolariq Proctor application did not respond."}
                            </p>

                            <p className="mt-2 text-sm leading-6 text-slate-700">
                                If Skolariq Proctor is not installed on this computer, please download and install the application before starting the assessment.
                            </p>

                            <p className="mt-2 text-xs leading-5 text-slate-500">
                                If the application is already installed, close this page, reopen the assessment, and try again.
                            </p>
                        </div>
                    </div>

                    <div className="border-t border-slate-100 bg-slate-50 px-6 py-5 text-center">
                        <Button
                            label="Go Back"
                            onClick={onBack}
                            variant="secondary"
                        />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-50 via-indigo-50 to-blue-50 px-4 py-8">
            <div className="w-full max-w-2xl overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-xl">
                <div className="border-b border-slate-100 px-6 py-6 md:px-8">
                    <div className="flex items-center gap-4">
                        <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl ${error ? "bg-red-50 text-red-700" : ready ? "bg-emerald-50 text-emerald-700" : "bg-indigo-50"}`}>
                            {error ? <span className="text-2xl font-bold">!</span> : ready ? <span className="text-2xl font-bold">✓</span> : <Spinner />}
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs font-bold uppercase tracking-wider text-indigo-600">Skolariq Proctor</p>
                            <h1 className="mt-1 text-xl font-extrabold text-slate-900 md:text-2xl">{error ? "Secure setup could not be completed" : ready ? "Secure environment is ready" : "Preparing your secure assessment"}</h1>
                            <p className="mt-1 break-words text-sm text-slate-500">{examName}</p>
                        </div>
                    </div>

                    <div className="mt-6 flex justify-between text-xs font-semibold text-slate-600">
                        <span>Confirmed setup steps</span>
                        <span>{completed} of {PROCTOR_STARTUP_STEPS.length}</span>
                    </div>

                    <div
                        role="progressbar"
                        aria-label="Confirmed setup steps"
                        aria-valuemin={0}
                        aria-valuemax={6}
                        aria-valuenow={completed}
                        className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100"
                    >
                        <div
                            className="h-full rounded-full bg-indigo-600 transition-all duration-500"
                            style={{ width: `${completed / 6 * 100}%` }}
                        />
                    </div>
                </div>

                <div className="space-y-2 px-6 py-5 md:px-8">
                    {PROCTOR_STARTUP_STEPS.map((step, index) => {
                        const done = messages.includes(step.done);
                        const running = !done && messages.includes(step.start);

                        return (
                            <div
                                key={step.label}
                                className={`flex items-center gap-3 rounded-xl border px-3 py-3 ${done ? "border-emerald-100 bg-emerald-50/50" : running && !error ? "border-indigo-200 bg-indigo-50" : "border-slate-100 bg-slate-50/50"}`}
                            >
                                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${done ? "bg-emerald-100 text-emerald-700" : running && !error ? "bg-white text-indigo-600" : "bg-slate-100 text-slate-400"}`}>
                                    {done ? "✓" : running && !error ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" /> : index + 1}
                                </div>

                                <div className="min-w-0 flex-1">
                                    <p className="text-sm font-semibold text-slate-800">{step.label}</p>
                                    {running && !error && <p className="mt-1 text-xs text-indigo-700">{step.start}</p>}
                                </div>

                                <span className={`text-xs font-semibold ${done ? "text-emerald-700" : running && !error ? "text-indigo-700" : "text-slate-400"}`}>
                                    {done ? "Completed" : running && !error ? "In progress" : "Pending"}
                                </span>
                            </div>
                        );
                    })}

                    <div
                        role={error ? "alert" : "status"}
                        aria-live="polite"
                        className={`mt-4 rounded-xl border p-4 ${error ? "border-red-200 bg-red-50 text-red-800" : "border-indigo-100 bg-indigo-50 text-indigo-900"}`}
                    >
                        <p className="text-sm font-semibold">
                            {error || (ready ? "Continue in the secure assessment window." : latest || phase)}
                        </p>

                        {!error && !ready && (
                            <p className="mt-1 text-xs leading-relaxed">
                                Keep this page open. Updates appear when the native application reports its status. Setup may take longer on slower devices.
                            </p>
                        )}
                    </div>

                    {notices && (
                        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">
                            {notices}
                        </div>
                    )}

                    {longWait && !ready && !error && (
                        <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
                            <p>
                                Setup is taking longer than expected. Check whether Skolariq Proctor is open. If it is not running, return to the assessments page and try again. Do not launch a second instance while setup is active.
                            </p>
                            <button
                                type="button"
                                className="mt-3 font-semibold underline"
                                onClick={onBack}
                            >
                                Return to assessments
                            </button>
                        </div>
                    )}

                    {messages.length > 0 && (
                        <details className="rounded-xl border border-slate-200 px-4 py-3 text-sm text-slate-600">
                            <summary className="cursor-pointer font-semibold">
                                Setup activity ({messages.length})
                            </summary>
                            <ol className="mt-3 max-h-44 space-y-2 overflow-y-auto text-xs">
                                {messages.map((message, index) => (
                                    <li key={`${index}-${message}`} className="border-b border-slate-100 pb-2">
                                        {message}
                                    </li>
                                ))}
                            </ol>
                        </details>
                    )}
                </div>

                <div className="border-t border-slate-100 bg-slate-50 px-6 py-4 text-center text-xs text-slate-500">
                    {error ? (
                        <Button label="Go Back" onClick={onBack} variant="secondary" />
                    ) : ready ? (
                        "Do not start another assessment from this window."
                    ) : (
                        "The assessment will open automatically after setup."
                    )}
                </div>
            </div>
        </div>
    );
}




export function ProctorProcessMonitorNotice({ message }) {
    if (!message) {
        return null;
    }

    return (
        <div className="fixed top-5 right-5 z-[10050] w-[calc(100%-2rem)] max-w-md pointer-events-none">
            <div className="overflow-hidden rounded-2xl border border-amber-200 bg-white shadow-2xl">
                <div className="flex items-start gap-3 px-4 py-4 md:px-5">
                    <div className="mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-lg font-extrabold text-amber-700">
                        !
                    </div>

                    <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                            <span className="inline-flex rounded-full bg-amber-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.12em] text-amber-700">
                                Proctoring Notice
                            </span>
                        </div>

                        <p className="mt-2 break-words text-sm font-semibold leading-6 text-slate-800 md:text-[15px]">
                            {message}
                        </p>
                    </div>
                </div>

                <div className="h-1 w-full overflow-hidden bg-amber-50">
                    <div
                        key={message}
                        className="h-full w-full origin-left bg-amber-400"
                        style={{
                            animation: "proctorProcessMonitorCountdown 4.5s linear forwards",
                        }}
                    />
                </div>
            </div>

            <style>
                {`
                    @keyframes proctorProcessMonitorCountdown {
                        from {
                            transform: scaleX(1);
                        }
                        to {
                            transform: scaleX(0);
                        }
                    }
                `}
            </style>
        </div>
    );
}




export function SecureCompletionScreen({ closed, proctorMode, onGoToAssessments }) {
    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-emerald-50 px-4 py-10">
            <div role="status" aria-live="polite" className="w-full max-w-xl rounded-3xl border border-emerald-100 bg-white p-8 text-center shadow-xl md:p-10">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-3xl font-bold text-emerald-700">{closed ? "✓" : <Spinner />}</div>
                <h1 className="mt-6 text-2xl font-extrabold text-slate-900">{closed ? "Your exam is complete" : "Exam submitted successfully"}</h1>
                <p className="mt-3 text-sm leading-6 text-slate-600">{closed ? "The secure session has closed. Skolariq Proctor will open your assessments center in your normal browser." : "Skolariq Proctor is finalizing evidence and releasing the secure assessment environment. Please keep the application open."}</p>
                {closed && !proctorMode && <div className="mt-6"><Button label="Go to assessments" onClick={onGoToAssessments} /></div>}
            </div>
        </div>
    );
}


export function ProctorSessionClosedScreen({ onGoBack }) {
    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-red-50 via-white to-amber-50 px-4 py-10">

            <div className="w-full max-w-2xl bg-white rounded-[32px] shadow-2xl border border-red-200 overflow-hidden">

                <div className="px-8 md:px-10 pt-10 pb-8 text-center">

                    <div className="mx-auto h-20 w-20 rounded-full bg-red-50 border border-red-200 flex items-center justify-center">

                        <div className="h-10 w-10 rounded-full bg-red-600 flex items-center justify-center text-white text-xl font-bold">
                            !
                        </div>

                    </div>


                    <div className="mt-6 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-red-50 border border-red-200 text-red-700 text-xs md:text-sm font-semibold">

                        Secure proctoring session closed

                    </div>


                    <h1 className="mt-5 text-2xl md:text-4xl font-extrabold text-slate-900">

                        Your secure exam session is closed

                    </h1>


                    <p className="mt-4 text-sm md:text-base text-slate-600 leading-relaxed max-w-xl mx-auto">

                        The Skolariq Proctor kiosk session has been closed.
                        This page received the closure event from the secure
                        proctoring session in real time.

                    </p>

                </div>


                <div className="mx-6 md:mx-10 mb-8 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-5">

                    <div className="flex items-start gap-4">

                        <div className="h-10 w-10 shrink-0 rounded-xl bg-amber-100 flex items-center justify-center text-amber-700 font-bold">

                            !

                        </div>


                        <div className="text-left">

                            <p className="font-semibold text-slate-800">

                                Please go back to continue again

                            </p>


                            <p className="mt-1 text-sm text-slate-600 leading-relaxed">

                                Go back to the Assessments page and start or
                                resume the secure exam again. Do not continue
                                from this old launcher page because its proctor
                                session is no longer active.

                            </p>

                        </div>

                    </div>

                </div>


                <div className="border-t border-slate-100 bg-slate-50 px-8 md:px-10 py-6 flex justify-center">

                    <Button
                        label="Go Back"
                        onClick={onGoBack}
                        className="px-12 py-3 text-base font-semibold"
                    />

                </div>

            </div>

        </div>
    );
}


export function UnsupportedBrowserScreen({ browserName, proctorMode, onGoBack }) {
    return (
        <div className="flex flex-col min-h-screen w-full justify-center items-center bg-gray-50 px-4 py-10">

            <div className="max-w-xl w-full bg-white shadow-xl rounded-3xl p-8 flex flex-col gap-4 items-center">

                <span className="text-xl md:text-2xl font-extrabold text-red-700 mb-2 text-center">

                    Unsupported browser detected

                </span>


                <p className="text-sm md:text-base text-gray-700 text-center">

                    You are currently using{" "}

                    <span className="font-semibold">
                        {browserName}
                    </span>

                    . This exam can only be taken using{" "}

                    <span className="font-semibold">
                        Google Chrome
                    </span>

                    {" "}or{" "}

                    <span className="font-semibold">
                        Microsoft Edge
                    </span>

                    . Please switch your browser and try again.

                </p>


                {!proctorMode && (

                    <Button
                        label="Go Back"
                        onClick={onGoBack}
                        className="px-10 py-3 text-base font-semibold"
                    />

                )}

            </div>

        </div>
    );
}


export function ExamCompletedScreen({ proctorMode, onGoBack }) {
    return (
        <div className="flex flex-col min-h-screen w-full justify-center items-center bg-gray-50 px-4 py-10">

            <div className="max-w-xl w-full bg-white shadow-xl rounded-3xl p-8 flex flex-col gap-6 items-center text-center border border-emerald-100">

                <div className="h-16 w-16 rounded-full bg-emerald-50 flex items-center justify-center text-3xl">

                    ✓

                </div>


                <span className="text-2xl md:text-3xl font-extrabold text-emerald-700">

                    You have completed this test.

                </span>


                <p className="text-sm md:text-base text-gray-700">

                    Please wait for your results to be published.

                </p>


                <p className="text-sm text-gray-500">

                    If you believe this is a mistake, please contact your administrator.

                </p>


                {!proctorMode && (

                    <Button
                        label="Go Back"
                        onClick={onGoBack}
                        className="px-12 py-3 text-base font-semibold"
                    />

                )}

            </div>

        </div>
    );
}


export function ExamTerminatedScreen({ proctorMode, onGoBack }) {
    return (
        <div className="flex flex-col min-h-screen w-full justify-center items-center bg-gray-50 px-4 py-10">

            <div className="max-w-xl w-full bg-white shadow-xl rounded-3xl p-8 flex flex-col gap-6 items-center text-center border border-red-100">

                <div className="h-16 w-16 rounded-full bg-red-50 flex items-center justify-center text-3xl">

                    !

                </div>


                <span className="text-2xl md:text-3xl font-extrabold text-red-700">

                    Your exam has been terminated.

                </span>


                <p className="text-sm md:text-base text-gray-700">

                    Your resume window has expired, so this exam can no longer be resumed automatically.

                </p>


                <p className="text-sm text-gray-500">

                    Please contact your administrator if you think this is a mistake.

                </p>


                {!proctorMode && (

                    <Button
                        label="Go Back"
                        onClick={onGoBack}
                        className="px-12 py-3 text-base font-semibold"
                    />

                )}

            </div>

        </div>
    );
}


export function ProctorPreparingScreen({
    proctorSocketReady,
    proctorTrackingReady,
    proctorSocketConnecting,
    proctorTrackingStarting,
    examStartLoading,
    participationChecking,
}) {
    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 px-4 py-10">

            <div className="w-full max-w-xl rounded-[32px] bg-white shadow-2xl border border-indigo-100 p-8 md:p-10 text-center">

                <div className="mx-auto w-16 h-16 rounded-2xl bg-indigo-50 flex items-center justify-center">

                    <Spinner />

                </div>


                <h1 className="mt-6 text-2xl md:text-3xl font-extrabold text-slate-900">

                    Preparing Secure Exam

                </h1>


                <p className="mt-3 text-sm md:text-base text-slate-600 leading-relaxed">

                    {
                        !proctorSocketReady
                            ? "Your secure proctoring connection and assessment details are being verified."
                            : !proctorTrackingReady
                                ? "The secure connection is ready. Starting violation tracking in the native proctor application."
                                : "Your student details, exam configuration, selected slot and participation status are being verified."
                    }

                </p>


                <div className="mt-6 rounded-2xl bg-emerald-50 border border-emerald-100 px-5 py-4 text-left">

                    <p className="text-sm font-semibold text-emerald-900">

                        {
                            !proctorSocketReady
                                ? "Connecting to Skolariq Proctor"
                                : !proctorTrackingReady
                                    ? "Starting secure proctor tracking"
                                    : "Skolariq Proctor is connected"
                        }

                    </p>


                    <p className="mt-1 text-xs md:text-sm text-emerald-700">

                        {
                            !proctorSocketReady
                                ? "Please wait while the secure real-time proctoring connection is established."
                                : !proctorTrackingReady
                                    ? "The kiosk has joined the secure session. Starting native violation tracking now."
                                    : "The secure real-time proctoring connection and native violation tracking are ready. The assessment will open automatically after the remaining checks are completed."
                        }

                    </p>

                </div>


                {(
                    proctorSocketConnecting ||
                    proctorTrackingStarting ||
                    examStartLoading ||
                    participationChecking
                ) && (

                        <p className="mt-5 text-xs text-slate-400">

                            {
                                proctorSocketConnecting
                                    ? "Establishing secure real-time proctoring connection..."
                                    : proctorTrackingStarting
                                        ? "Starting native violation tracking..."
                                        : "Recording and verifying your exam participation..."
                            }

                        </p>

                    )}

            </div>

        </div>
    );
}


export function SelfResumeScreen({
    remainingSeconds,
    savedTimeSpent,
    isProctoringExam,
    examStartLoading,
    onResume,
    onGoBack,
}) {
    const percentage = Math.max(0, Math.min(100, (remainingSeconds / 600) * 100));

    return (
        <div className="flex flex-col min-h-screen w-full justify-center items-center bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 px-4 py-10">

            <div className="max-w-2xl w-full bg-white shadow-2xl rounded-[32px] p-8 md:p-10 flex flex-col gap-7 items-center text-center border border-indigo-100">

                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-sm font-semibold">

                    Resume window active

                </div>


                <div>

                    <h1 className="text-2xl md:text-4xl font-extrabold text-gray-900">

                        Resume your interrupted exam

                    </h1>


                    <p className="mt-3 text-sm md:text-base text-gray-600 max-w-xl">

                        Your previous answers and progress have been loaded. Please resume before the timer expires.

                    </p>

                </div>


                <div className="w-full max-w-sm rounded-3xl bg-[#0F172A] text-white px-6 py-7 shadow-xl">

                    <p className="text-xs uppercase tracking-[0.25em] text-blue-200 font-semibold">

                        Time left to resume

                    </p>


                    <div className="mt-3 text-5xl md:text-6xl font-black font-mono tracking-tight">

                        {formatResumeCountdown(remainingSeconds)}

                    </div>


                    <div className="mt-5 h-3 rounded-full bg-white/15 overflow-hidden">

                        <div
                            className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-sky-400 transition-all duration-500"
                            style={{
                                width: `${percentage}%`,
                            }}
                        />

                    </div>

                </div>


                {
                    savedTimeSpent?.minutes != null && (

                        <p className="text-sm text-gray-500">

                            Time already spent in exam:{" "}

                            <span className="font-semibold text-gray-700">

                                ~

                                {Math.round(savedTimeSpent.minutes)}{" "}

                                min

                            </span>

                        </p>

                    )
                }


                <div className="w-full rounded-2xl bg-blue-50 border border-blue-100 p-4 text-left text-sm text-blue-900">

                    <p className="font-semibold">

                        Before resuming

                    </p>


                    <p className="mt-1">

                        {
                            isProctoringExam
                                ? "The Skolariq Proctor application will handle your camera and microphone. Your browser will not access the camera."
                                : "Camera and microphone permission is required. The exam will open only after access is granted successfully."
                        }

                    </p>

                </div>


                <div className="flex flex-wrap justify-center gap-3">

                    <Button
                        label={
                            isProctoringExam
                                ? "Resume Secure Exam"
                                : "Resume Exam"
                        }
                        onClick={onResume}
                        isLoading={examStartLoading}
                        disabled={
                            examStartLoading ||
                            remainingSeconds <= 0
                        }
                        className="px-12 py-3 text-base font-semibold"
                    />


                    <Button
                        label="Go Back"
                        onClick={onGoBack}
                        variant="secondary"
                    />

                </div>

            </div>

        </div>
    );
}


export function ParticipationFailedScreen({ proctorMode, onReload, onGoBack }) {
    return (
        <div className="flex flex-col min-h-screen w-full justify-center items-center bg-gray-50 px-4 py-10">

            <div className="max-w-xl w-full bg-white shadow-xl rounded-3xl p-8 flex flex-col gap-6 items-center">

                <span className="text-2xl md:text-3xl font-extrabold text-red-700 mb-2 text-center">

                    Your participation is not recorded properly

                </span>


                <p className="text-sm md:text-base text-gray-700 text-center">

                    Please reload the page or contact the administrator.

                </p>


                {!proctorMode && (

                    <div className="flex flex-wrap justify-center gap-3">

                        <Button
                            label="Reload Page"
                            onClick={onReload}
                            className="px-10 py-3 text-base font-semibold"
                        />


                        <Button
                            label="Go Back"
                            onClick={onGoBack}
                            variant="secondary"
                        />

                    </div>

                )}

            </div>

        </div>
    );
}


export function AlreadyParticipatedScreen({ onGoBack }) {
    return (
        <div className="flex flex-col min-h-screen w-full justify-center items-center bg-gray-50 px-4 py-10">

            <div className="max-w-xl w-full bg-white shadow-xl rounded-3xl p-8 flex flex-col gap-8 items-center">

                <span className="text-2xl md:text-3xl font-extrabold text-green-700 mb-2 text-center">

                    You have already participated in this exam.

                </span>


                <p className="text-sm md:text-base text-gray-700 mb-4 text-center">

                    If you believe this is a mistake, please contact the administrator.

                </p>


                <Button
                    label="Go Back"
                    onClick={onGoBack}
                    className="px-12 py-3 text-base font-semibold"
                />

            </div>

        </div>
    );
}


export function ParticipationCheckingOverlay() {
    return (
        <div className="fixed inset-0 z-[9999] bg-black/40 backdrop-blur-sm flex items-center justify-center px-4">

            <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-8 flex flex-col items-center gap-5 text-center border border-indigo-100">

                <div className="w-14 h-14 rounded-full bg-indigo-50 flex items-center justify-center">

                    <Spinner />

                </div>


                <div>

                    <h2 className="text-xl font-bold text-gray-900">

                        Checking your participation

                    </h2>


                    <p className="mt-2 text-sm text-gray-600">

                        Please wait while we verify your exam participation before opening the exam screen.

                    </p>

                </div>

            </div>

        </div>
    );
}
