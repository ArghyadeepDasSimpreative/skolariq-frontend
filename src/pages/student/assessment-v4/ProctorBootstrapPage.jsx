import {
    useEffect,
    useRef,
    useState,
} from "react";

import {
    decodeJwt,
} from "jose";

import {
    proctoringLogin,
} from "../../../api/proctoring/proctoringApi";

import Spinner from "../../../components/Spinner";


const ProctorBootstrapPage = () => {

    const startedRef =
        useRef(false);

    const [
        error,
        setError,
    ] = useState("");

    const [
        statusMessage,
        setStatusMessage,
    ] = useState(
        "Authenticating your secure exam session..."
    );


    /*
     * ============================================================
     * EXISTING MEDIA PERMISSION HELPER
     * ============================================================
     *
     * Preserved for backward compatibility.
     *
     * Currently unused because the native Skolariq Proctor
     * application owns the camera and microphone.
     * ============================================================
     */

    const requestMediaPermission =
        async () => {

            if (
                window.__PROCTOR_MEDIA_STREAM__
            ) {

                return window.__PROCTOR_MEDIA_STREAM__;
            }


            if (
                !navigator.mediaDevices ||
                !navigator.mediaDevices.getUserMedia
            ) {

                throw new Error(
                    "Camera and microphone are not supported in this browser."
                );
            }


            try {

                const stream =
                    await navigator
                        .mediaDevices
                        .getUserMedia({
                            video: true,
                            audio: true,
                        });


                window.__PROCTOR_MEDIA_STREAM__ =
                    stream;


                return stream;


            } catch (
            mediaError
            ) {

                console.error(
                    "[PROCTOR BOOTSTRAP] Media permission error:",
                    mediaError
                );


                throw new Error(
                    "Camera and microphone permission are required to start the proctored exam."
                );
            }
        };


    /*
     * ============================================================
     * BOOTSTRAP
     * ============================================================
     */

    useEffect(
        () => {

            if (
                startedRef.current
            ) {

                return;
            }


            startedRef.current =
                true;


            const bootstrap =
                async () => {

                    try {

                        /*
                         * ------------------------------------------------
                         * READ PROCTOR TOKEN
                         * ------------------------------------------------
                         */

                        setStatusMessage(
                            "Validating secure exam session..."
                        );


                        const searchParams =
                            new URLSearchParams(
                                window.location.search
                            );


                        const proctorToken =
                            searchParams.get(
                                "token"
                            );


                        if (
                            !proctorToken
                        ) {

                            throw new Error(
                                "Proctoring token is missing."
                            );
                        }


                        /*
                         * ------------------------------------------------
                         * DECODE PROCTOR SESSION INFORMATION
                         * ------------------------------------------------
                         */

                        let decoded;


                        try {

                            decoded =
                                decodeJwt(
                                    proctorToken
                                );


                        } catch (
                        decodeError
                        ) {

                            console.error(
                                "[PROCTOR BOOTSTRAP] Unable to decode proctor token:",
                                decodeError
                            );


                            throw new Error(
                                "Invalid proctoring token."
                            );
                        }


                        const examId =
                            Number(
                                decoded?.test_id
                            );


                        const scheduleId =
                            Number(
                                decoded?.schedule_id
                            );


                        const proctorSessionId =
                            decoded
                                ?.proctor_session_id;


                        if (
                            !examId ||
                            !scheduleId ||
                            !proctorSessionId
                        ) {

                            throw new Error(
                                "Invalid proctoring session information."
                            );
                        }


                        /*
                         * Native Python proctor owns the media devices.
                         */

                        // await requestMediaPermission();


                        /*
                         * ------------------------------------------------
                         * AUTHENTICATE STUDENT
                         * ------------------------------------------------
                         */

                        setStatusMessage(
                            "Authenticating student account..."
                        );


                        const response =
                            await proctoringLogin(
                                proctorToken
                            );


                        if (
                            !response?.success
                        ) {

                            throw new Error(
                                response?.message ||
                                "Proctoring authentication failed."
                            );
                        }


                        if (
                            !response?.token
                        ) {

                            throw new Error(
                                "Student access token was not returned."
                            );
                        }


                        if (
                            !response?.data
                        ) {

                            throw new Error(
                                "Student information was not returned."
                            );
                        }


                        const userData = {
                            ...response.data,
                        };


                        const userRole =
                            userData?.role;


                        if (
                            userRole ===
                            null ||

                            userRole ===
                            undefined ||

                            String(
                                userRole
                            ).trim() ===
                            ""
                        ) {

                            throw new Error(
                                "Student role information was not returned."
                            );
                        }


                        if (
                            String(
                                userRole
                            ) !==
                            "1"
                        ) {

                            throw new Error(
                                "This proctoring session does not belong to a student account."
                            );
                        }


                        if (
                            !userData?.user_id
                        ) {

                            throw new Error(
                                "Student account information is incomplete."
                            );
                        }


                        /*
                         * ------------------------------------------------
                         * SELECT DEFAULT INSTITUTE
                         * ------------------------------------------------
                         */

                        if (
                            !userData
                                .selectedInstituteId &&

                            Array.isArray(
                                userData.institutes
                            ) &&

                            userData
                                .institutes
                                .length >
                            0
                        ) {

                            userData.selectedInstituteId =
                                userData
                                    .institutes[0]
                                    ?.child_institute_id ??
                                null;
                        }


                        /*
                         * ------------------------------------------------
                         * EXISTING AUTH STORAGE
                         * ------------------------------------------------
                         */

                        localStorage.setItem(
                            "access_token",
                            response.token
                        );


                        localStorage.setItem(
                            "role",
                            String(
                                userRole
                            )
                        );


                        localStorage.setItem(
                            "userData",
                            JSON.stringify(
                                userData
                            )
                        );


                        /*
                         * ------------------------------------------------
                         * PROCTOR SESSION STORAGE
                         * ------------------------------------------------
                         */

                        localStorage.setItem(
                            "proctor_session_id",
                            String(
                                proctorSessionId
                            )
                        );


                        localStorage.setItem(
                            "proctor_exam_id",
                            String(
                                examId
                            )
                        );


                        localStorage.setItem(
                            "proctor_schedule_id",
                            String(
                                scheduleId
                            )
                        );


                        localStorage.setItem(
                            "skip_unload_warning",
                            "1"
                        );


                        /*
                         * ------------------------------------------------
                         * ORIGINAL PROCTOR JWT
                         * ------------------------------------------------
                         *
                         * IMPORTANT:
                         *
                         * AssessmentsNewPage will use this after the
                         * hard redirect to connect the kiosk browser
                         * to the correct Socket.IO proctor room.
                         *
                         * sessionStorage survives a same-tab reload.
                         * ------------------------------------------------
                         */

                        sessionStorage.setItem(
                            "proctor_token",
                            String(
                                proctorToken
                            )
                        );


                        sessionStorage.setItem(
                            "proctor_session_id",
                            String(
                                proctorSessionId
                            )
                        );


                        sessionStorage.setItem(
                            "proctor_exam_id",
                            String(
                                examId
                            )
                        );


                        sessionStorage.setItem(
                            "proctor_schedule_id",
                            String(
                                scheduleId
                            )
                        );


                        /*
                         * ------------------------------------------------
                         * PREPARE SECURE EXAM
                         * ------------------------------------------------
                         */

                        setStatusMessage(
                            "Preparing your secure assessment..."
                        );


                        const examUrl =
                            `/student/assessment/proctor/${examId}/schedule/${scheduleId}`;


                        /*
                         * Keep the hard redirect.
                         *
                         * This intentionally reloads the React application
                         * so the application's normal authentication system
                         * reads the newly stored student access token.
                         */

                        window.location.replace(
                            examUrl
                        );


                    } catch (
                    bootstrapError
                    ) {

                        console.error(
                            "[PROCTOR BOOTSTRAP] Bootstrap failed:",
                            bootstrapError
                        );


                        try {

                            localStorage.removeItem(
                                "skip_unload_warning"
                            );

                        } catch (
                        storageError
                        ) {

                            console.error(
                                "[PROCTOR BOOTSTRAP] Failed to clear unload flag:",
                                storageError
                            );
                        }


                        try {

                            sessionStorage.removeItem(
                                "proctor_token"
                            );


                            sessionStorage.removeItem(
                                "proctor_session_id"
                            );


                            sessionStorage.removeItem(
                                "proctor_exam_id"
                            );


                            sessionStorage.removeItem(
                                "proctor_schedule_id"
                            );

                        } catch (
                        storageError
                        ) {

                            console.error(
                                "[PROCTOR BOOTSTRAP] Failed to clear proctor session storage:",
                                storageError
                            );
                        }


                        setError(
                            bootstrapError
                                ?.message ||
                            "Unable to initialize the secure exam session."
                        );
                    }
                };


            bootstrap();

        },
        []
    );


    /*
     * ============================================================
     * ERROR SCREEN
     * ============================================================
     */

    if (
        error
    ) {

        return (
            <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 px-4">

                <div className="w-full max-w-lg rounded-3xl bg-white border border-red-100 shadow-xl p-8 text-center">

                    <div className="mx-auto h-16 w-16 rounded-full bg-red-50 flex items-center justify-center text-red-600 text-2xl font-bold">

                        !

                    </div>


                    <h1 className="mt-5 text-2xl font-bold text-slate-900">

                        Unable to Start Secure Exam

                    </h1>


                    <p className="mt-3 text-sm md:text-base text-slate-600">

                        {error}

                    </p>


                    <p className="mt-4 text-sm text-slate-500">

                        Please close this window and start the exam again from Skolariq.

                    </p>

                </div>

            </div>
        );
    }


    /*
     * ============================================================
     * PREPARATION / LOADER SCREEN
     * ============================================================
     */

    return (
        <div className="min-h-screen w-full flex items-center justify-center bg-slate-50 px-4">

            <div className="w-full max-w-lg rounded-3xl bg-white border border-indigo-100 shadow-xl p-8 text-center">

                <div className="flex justify-center">

                    <Spinner />

                </div>


                <h1 className="mt-6 text-2xl font-bold text-slate-900">

                    Preparing Secure Exam

                </h1>


                <p className="mt-3 text-sm md:text-base text-slate-600">

                    {statusMessage}

                </p>


                <div className="mt-5 rounded-2xl border border-indigo-100 bg-indigo-50 px-5 py-4">

                    <p className="text-sm font-semibold text-indigo-900">

                        Please get ready for your assessment

                    </p>


                    <p className="mt-1 text-sm text-indigo-700">

                        Your secure exam environment is being prepared. The assessment will open automatically.

                    </p>

                </div>


                <p className="mt-4 text-sm text-slate-400">

                    Please do not close this window.

                </p>

            </div>

        </div>
    );
};


export default ProctorBootstrapPage;