import {
    Routes,
    Route,
    Navigate,
    Outlet,
    useParams,
} from "react-router-dom";

import "./App.css";

import { useSelector } from "react-redux";

import {
    ToastContainer,
} from "react-toastify";

import "react-toastify/dist/ReactToastify.css";
import "suneditor/dist/css/suneditor.min.css";

import NetworkStatus from "./components/NetworkStatus";

import {
    Suspense,
    lazy,
    useEffect,
} from "react";

import ScrollToTop from "./components/ScrollToTop";

const NotFound = lazy(() =>
    import("./pages/NotFound")
);

import PublicRoute from "./components/PublicRoute";
import Fallback from "./components/Fallback";
import EditCoursePage from "./pages/admin/courses/edit";
import ForgotPasswordnew from "./pages/auth/ForgotPasswordnew";
import AddStudentV2 from "./pages/admin/student/AddStudentV2";

const Login = lazy(() =>
    import("./pages/auth/Login")
);

const ForgotPassword = lazy(() =>
    import("./pages/auth/ForgotPassword")
);

const OTPVerification = lazy(() =>
    import("./pages/auth/Otp")
);

const StudentRegistration = lazy(() =>
    import("./pages/auth/StudentRegistration")
);

const InstituteRegistration = lazy(() =>
    import("./pages/auth/InstituteRegistration")
);

const Dashboard = lazy(() =>
    import("./pages/admin/Dashboard")
);

const StudentDashboard = lazy(() =>
    import("./pages/student/DashBaord")
);

const StudentDashboardNew = lazy(() =>
    import("./pages/student/dashboard")
);

const StudentDashboardV2 = lazy(() =>
    import("./pages/student/dashboard-v2")
);

const TeacherDashboard = lazy(() =>
    import("./pages/teacher/DashBoard")
);

const TeacherDashboardNew = lazy(() =>
    import("./pages/teacher/dashboard/index")
);

const LevelManagement = lazy(() =>
    import("./pages/admin/level/LevelManagement")
);

const AllInstitutions = lazy(() =>
    import("./pages/admin/institute/AllInstitutions")
);

const AddInstitute = lazy(() =>
    import("./pages/admin/institute/AddInstitute")
);

const AllTeachers = lazy(() =>
    import("./pages/admin/teacher/AllTeachers")
);

const AddTeacher = lazy(() =>
    import("./pages/admin/teacher/AddTeacher")
);

const AllStudents = lazy(() =>
    import("./pages/admin/student/AllStudents")
);

const AddStudent = lazy(() =>
    import("./pages/admin/student/AddStudent")
);

const AllQuestions = lazy(() =>
    import("./pages/admin/question/AllQuestions")
);

const CreateQuestions = lazy(() =>
    import("./pages/admin/question/CreateQuestions")
);

const UpdateQuestionPage = lazy(() =>
    import("./pages/admin/question/UpdateQuestion")
);

const AllTests = lazy(() =>
    import("./pages/admin/assessment/AllTests")
);

const CreatTest = lazy(() =>
    import("./pages/admin/assessment/createTest")
);

const CreateTestNew = lazy(() =>
    import("./pages/admin/assessment-new/create")
);

const EditTestNew = lazy(() =>
    import("./pages/admin/assessment-new/edit")
);

const EditTest = lazy(() =>
    import("./pages/admin/assessment/editTest")
);

const Settings = lazy(() =>
    import("./pages/admin/settings/settings")
);

const ManageRules = lazy(() =>
    import("./pages/admin/settings/manageRules")
);

const StreamsListingPage = lazy(() =>
    import("./pages/admin/streams")
);

const CreateRuleSetPage = lazy(() =>
    import("./pages/admin/rule/create")
);

const AllRuleSetsPage = lazy(() =>
    import("./pages/admin/rule")
);

const TeacherAllTests = lazy(() =>
    import("./pages/teacher/assessment/AllTests")
);

const TeacherCreatTest = lazy(() =>
    import("./pages/teacher/assessment/createTest")
);

const TeacherEditTest = lazy(() =>
    import("./pages/teacher/assessment/editTest")
);

const MyTests = lazy(() =>
    import("./pages/student/assessment-v4/MyTests")
);

const StudentAIInterviewList = lazy(() =>
    import("./pages/student/ai_interviews")
);

const StudentAIInterviewResume = lazy(() =>
    import("./pages/student/ai_interviews/ResumeUpload")
);

const StudentAIInterviewSession = lazy(() =>
    import("./pages/student/ai_interviews/InterviewSession")
);

const UpdateQuestionPageTeacher = lazy(() =>
    import("./pages/teacher/question/UpdateQuestion")
);

const CreateQuestionsTeacher = lazy(() =>
    import("./pages/teacher/question/CreateQuestions")
);

const AllQuestionsTeacher = lazy(() =>
    import("./pages/teacher/question/AllQuestions")
);

const StudentAssessment = lazy(() =>
    import("./pages/student/assessments")
);

const ResultPage = lazy(() =>
    import("./pages/student/assessments/ResultPage")
);

const StudentWiseResultPageAdmin = lazy(() =>
    import("./pages/admin/result/StudentWiseResultspage")
);

const PasswordCallbackForm = lazy(() =>
    import("./pages/admin/report")
);

const AllExpertise = lazy(() =>
    import("./pages/admin/expertise/AllExpertise")
);

const AllChallenges = lazy(() =>
    import("./pages/admin/challenge/AllChallenges")
);

const CreateChallenges = lazy(() =>
    import("./pages/admin/challenge/CreateChallenges")
);

const TeacherAllChallenges = lazy(() =>
    import("./pages/teacher/challenge/AllChallenges")
);

const TeacherCreateChallenges = lazy(() =>
    import("./pages/teacher/challenge/CreateChallenges")
);

const PracticeChallengePage = lazy(() =>
    import("./pages/student/practice/practice-window")
);

const PracticeChallengePageV2 = lazy(() =>
    import("./pages/student/practice/practice-window-v2")
);

const PracticeChallengePageV3 = lazy(() =>
    import("./pages/student/practice/practice-window-v3")
);

const CreateCodingLanguage = lazy(() =>
    import("./pages/admin/languages/CreateCodingLanguage")
);

const AllCodingLanguages = lazy(() =>
    import("./pages/admin/languages/AllCodingLanguages")
);

const TeacherEditChallenge = lazy(() =>
    import("./pages/admin/challenge/EditChallenge")
);

const AdminEditChallenge = lazy(() =>
    import("./pages/admin/challenge/EditChallenge")
);

const TestWiseResultPageAdmin = lazy(() =>
    import("./pages/admin/result/TestWiseResult")
);

const AllResultsPageAdmin = lazy(() =>
    import("./pages/admin/result")
);

const AllCoursesPageAdmin = lazy(() =>
    import("./pages/admin/courses")
);

const CreateCoursePageAdmin = lazy(() =>
    import("./pages/admin/courses/create")
);

const EditCoursePageAdmin = lazy(() =>
    import("./pages/admin/courses/edit")
);

const ChallengeList = lazy(() =>
    import("./pages/student/practice/challengeList")
);

const AssessmentsNewPage = lazy(() =>
    import("./pages/student/assessment-v4")
);

const LoginPageNew = lazy(() =>
    import("./pages/auth/LoginNew")
);

const LoginPageV2 = lazy(() =>
    import("./pages/auth/LoginPageV2")
);

const EditCodingLanguage = lazy(() =>
    import("./pages/admin/languages/EditCodingLanguage")
);

const StudentProfilePage = lazy(() =>
    import("./pages/student/profile")
);

const StudentSubscriptionPage = lazy(() =>
    import("./pages/student/subscriptions")
);

const WithutLoginSubscriptionsPage = lazy(() =>
    import("./pages/student/subscriptions/WithoutLoginSubscriptions")
);

const CreatePsycometricQuestionAdmin = lazy(() =>
    import("./pages/admin/psycometric/create")
);

const CreatePsycometricQuestionTraitsAdmin = lazy(() =>
    import("./pages/admin/psycometric/CreateTraits")
);

const PsycometricQuestionsListAdmin = lazy(() =>
    import("./pages/admin/psycometric/index")
);

const PsycometricQuestionEditAdmin = lazy(() =>
    import("./pages/admin/psycometric/edit")
);

const CreatePsycometricQuestionTeacher = lazy(() =>
    import("./pages/teacher/psycometric/create")
);

const PsycometricQuestionsListTeacher = lazy(() =>
    import("./pages/teacher/psycometric/index")
);

const AIInterviewPage = lazy(() =>
    import("./pages/student/ai_interviews")
);

const AdminInterviewPage = lazy(() =>
    import("./pages/admin/interview")
);

const CreateInterviewPage = lazy(() =>
    import("./pages/admin/interview/Create")
);

const AdminContactUsPage = lazy(() =>
    import("./pages/admin/contact-us")
);

const StudentContactUsPage = lazy(() =>
    import("./pages/student/contact-us")
);

const InstituteAdminStudents = lazy(() =>
    import("./pages/institute-admin/students")
);

const InstituteAdminDashboard = lazy(() =>
    import("./pages/institute-admin/dashboard")
);

const InstituteAdminContactUs = lazy(() =>
    import("./pages/institute-admin/contact-us")
);

const InstituteAdminStreams = lazy(() =>
    import("./pages/institute-admin/streams")
);

const ProctorBootstrapPage = lazy(() =>
    import(
        "./pages/student/assessment-v4/ProctorBootstrapPage"
    )
);

const AssessmentsCenterPage = lazy(() =>
    import(
        "./pages/student/assessments-center"
    )
);

const ProtectedRoute = ({
    allowedRoles = [],
}) => {
    const {
        userToken,
        role,
    } = useSelector(
        (state) => state.auth
    );

    if (!userToken) {
        return (
            <Navigate
                to="/login"
                replace
            />
        );
    }

    if (
        !allowedRoles.includes(role)
    ) {
        return (
            <Navigate
                to="/login"
                replace
            />
        );
    }

    if (
        userToken &&
        allowedRoles.includes(
            role
        ) &&
        role === "1"
    ) {
        let userDetails =
            localStorage.getItem(
                "userData"
            );

        let parsedUserDetails =
            {};

        try {
            parsedUserDetails =
                userDetails
                    ? JSON.parse(
                        userDetails
                    )
                    : {};
        } catch (error) {
            console.error(
                "Invalid userData in localStorage:",
                error
            );

            parsedUserDetails =
                {};
        }

        let institutes =
            parsedUserDetails?.institutes ||
            [];

        let studentId =
            parsedUserDetails?.user_id;

        let selectedInstituteId =
            parsedUserDetails?.selectedInstituteId;



        let selectedInstitute =
            institutes.find(
                (inst) =>
                    inst.child_institute_id ===
                    selectedInstituteId
            );

        let isSelectedInstitutePersonal =
            selectedInstitute?.is_personal_subscription;

        let hasPersonalSubscription =
            institutes.some(
                (inst) =>
                    inst.is_personal_subscription
            );

        if (
            hasPersonalSubscription &&
            isSelectedInstitutePersonal
        ) {
            // console.log(
            //     "institutes are ",
            //     institutes
            // );

            let personalSub =
                institutes.find(
                    (inst) =>
                        inst.is_personal_subscription
                );

            let subscriptionStatus =
                personalSub?.subscription_status;

            // console.log(
            //     "User's personal subscription status:",
            //     personalSub
            // );

            const start_date =
                new Date(
                    parsedUserDetails?.start_date
                );

            const end_date =
                new Date(
                    parsedUserDetails?.end_date
                );

            const today =
                new Date();

            if (
                subscriptionStatus != 2 ||
                today < start_date ||
                today > end_date
            ) {
                // console.log(
                //     "Redirecting to subscriptions - invalid status"
                // );

                return (
                    <Navigate
                        to={`/student-subscriptions-new?student_id=${studentId}`}
                        replace
                    />
                );
            }

            return <Outlet />;
        }

        return <Outlet />;
    }

    return <Outlet />;
};

function App() {
    function AssessmentsNewPageWrapper({
        proctorMode = false,
    }) {
        const {
            id,
            scheduleId,
        } = useParams();

        useEffect(() => {
            window.scrollTo(
                0,
                0
            );
        }, [
            id,
            scheduleId,
        ]);

        return (
            <Suspense
                fallback={
                    <Fallback />
                }
            >
                <AssessmentsNewPage
                    key={`exam-${id}-${scheduleId}-${proctorMode
                        ? "proctor"
                        : "normal"
                        }`}
                    proctorMode={
                        proctorMode
                    }
                />
            </Suspense>
        );
    }

    useEffect(() => {
        // console.log(
        //     "v 1.0.0"
        // );

        const skipUnloadWarning =
            localStorage.getItem(
                "skip_unload_warning"
            );

        if (
            skipUnloadWarning ===
            "1"
        ) {
            localStorage.removeItem(
                "skip_unload_warning"
            );

            return;
        }

        const handleBeforeUnload =
            (e) => {
                const skip =
                    localStorage.getItem(
                        "skip_unload_warning"
                    );

                if (
                    skip === "1"
                ) {
                    localStorage.removeItem(
                        "skip_unload_warning"
                    );

                    return;
                }

                e.preventDefault();

                e.returnValue =
                    "hdfjhjhfddfvd jfjfbhfd";
            };

        window.addEventListener(
            "beforeunload",
            handleBeforeUnload
        );

        return () => {
            window.removeEventListener(
                "beforeunload",
                handleBeforeUnload
            );
        };
    }, []);

    return (
        <>
            <ScrollToTop />

            <Suspense
                fallback={
                    <Fallback />
                }
            >
                <Routes>
                    <Route
                        path="/"
                        element={
                            <Navigate
                                to="/login"
                                replace
                            />
                        }
                    />

                    <Route
                        path="/student/proctor/bootstrap"
                        element={
                            <ProctorBootstrapPage />
                        }
                    />

                    <Route
                        path="/login"
                        element={
                            <PublicRoute>
                                <LoginPageV2 />
                            </PublicRoute>
                        }
                    />

                    <Route
                        path="/student-subscriptions-new"
                        element={
                            <WithutLoginSubscriptionsPage />
                        }
                    />

                    <Route
                        path="/student-registration"
                        element={
                            <PublicRoute>
                                <StudentRegistration />
                            </PublicRoute>
                        }
                    />

                    <Route
                        path="/student-subscriptions"
                        element={
                            <PublicRoute>
                                <WithutLoginSubscriptionsPage />
                            </PublicRoute>
                        }
                    />

                    <Route
                        path="/login-old"
                        element={
                            <PublicRoute>
                                <Login />
                            </PublicRoute>
                        }
                    />

                    <Route
                        path="/forgot-password-old"
                        element={
                            <ForgotPassword />
                        }
                    />

                    <Route
                        path="/forgot-password"
                        element={
                            <ForgotPasswordnew />
                        }
                    />

                    <Route
                        path="/otp"
                        element={
                            <OTPVerification />
                        }
                    />

                    <Route
                        path="/institute-registration/:url_id"
                        element={
                            <InstituteRegistration />
                        }
                    />

                    <Route
                        element={
                            <ProtectedRoute
                                allowedRoles={[
                                    "1",
                                ]}
                            />
                        }
                    >
                        <Route
                            path="/student/dashboard"
                            element={

                                <StudentDashboardV2 />
                            }
                        />

                        <Route
                            path="/student/dashboard/v1"
                            element={
                                <StudentDashboardNew />
                            }
                        />

                        <Route
                            path="/student/assessments-center/old"
                            element={
                                <MyTests />
                            }
                        />

                        <Route
                            path="/student/assessments-center"
                            element={
                                <AssessmentsCenterPage />
                            }
                        />

                        <Route
                            path="/student/exam/participate/:id"
                            element={
                                <StudentAssessment />
                            }
                        />

                        <Route
                            path="/student/exam/result/:testId/schedule/:scheduleId"
                            element={
                                <ResultPage />
                            }
                        />

                        <Route
                            path="/student/assessment/participate/:id/schedule/:scheduleId"
                            element={
                                <AssessmentsNewPageWrapper />
                            }
                        />

                        <Route
                            path="/student/assessment/proctor/:id/schedule/:scheduleId"
                            element={
                                <AssessmentsNewPageWrapper
                                    proctorMode={
                                        true
                                    }
                                />
                            }
                        />

                        <Route
                            path="/student/practice"
                            element={
                                <ChallengeList />
                            }
                        />

                        <Route
                            path="/student/practice/:id"
                            element={
                                <PracticeChallengePageV2 />
                            }
                        />

                        <Route
                            path="/student/profile"
                            element={
                                <StudentProfilePage />
                            }
                        />

                        <Route
                            path="/student/subscriptions"
                            element={
                                <StudentSubscriptionPage />
                            }
                        />

                        <Route
                            path="/student/ai-interview"
                            element={
                                <AIInterviewPage />
                            }
                        />

                        <Route
                            path="/student/ai-interviews"
                            element={
                                <StudentAIInterviewList />
                            }
                        />

                        <Route
                            path="/student/ai-interviews/:id/resume"
                            element={
                                <StudentAIInterviewResume />
                            }
                        />

                        <Route
                            path="/student/ai-interview/:id"
                            element={
                                <StudentAIInterviewSession />
                            }
                        />

                        <Route
                            path="/student/contact-us"
                            element={
                                <StudentContactUsPage />
                            }
                        />
                    </Route>

                    <Route
                        element={
                            <ProtectedRoute
                                allowedRoles={[
                                    "0",
                                ]}
                            />
                        }
                    >
                        <Route
                            path="/admin/interviews"
                            element={
                                <AdminInterviewPage />
                            }
                        />

                        <Route
                            path="/admin/interviews/create"
                            element={
                                <CreateInterviewPage />
                            }
                        />

                        <Route
                            path="/admin/dashboard"
                            element={
                                <Dashboard />
                            }
                        />

                        <Route
                            path="/admin/level-management"
                            element={
                                <LevelManagement />
                            }
                        />

                        <Route
                            path="/admin/institutions"
                            element={
                                <AllInstitutions />
                            }
                        />

                        <Route
                            path="/admin/add-institute"
                            element={
                                <AddInstitute />
                            }
                        />

                        <Route
                            path="/admin/edit-institute/:id"
                            element={
                                <AddInstitute />
                            }
                        />

                        <Route
                            path="/admin/teachers"
                            element={
                                <AllTeachers />
                            }
                        />

                        <Route
                            path="/admin/add-teacher"
                            element={
                                <AddTeacher />
                            }
                        />

                        <Route
                            path="/admin/edit-teacher/:id"
                            element={
                                <AddTeacher />
                            }
                        />

                        <Route
                            path="/admin/students"
                            element={
                                <AllStudents />
                            }
                        />

                        <Route
                            path="/admin/add-student"
                            element={
                                <AddStudent />
                            }
                        />

                        <Route
                            path="/admin/add-student-new"
                            element={
                                <AddStudentV2 />
                            }
                        />

                        <Route
                            path="/admin/edit-student/:id"
                            element={
                                <AddStudent />
                            }
                        />

                        <Route
                            path="/admin/expertise"
                            element={
                                <AllExpertise />
                            }
                        />

                        <Route
                            path="/admin/all-tests"
                            element={
                                <AllTests />
                            }
                        />

                        <Route
                            path="/admin/create-test"
                            element={
                                <CreateTestNew />
                            }
                        />

                        <Route
                            path="/admin/edit-test/:id"
                            element={
                                <EditTestNew />
                            }
                        />

                        <Route
                            path="/admin/questions"
                            element={
                                <AllQuestions />
                            }
                        />

                        <Route
                            path="/admin/add-questions"
                            element={
                                <CreateQuestions />
                            }
                        />

                        <Route
                            path="/admin/questions/:id"
                            element={
                                <UpdateQuestionPage />
                            }
                        />

                        <Route
                            path="/admin/challenges"
                            element={
                                <AllChallenges />
                            }
                        />

                        <Route
                            path="/admin/challenges/create"
                            element={
                                <CreateChallenges />
                            }
                        />

                        <Route
                            path="/admin/challenges/:id"
                            element={
                                <AdminEditChallenge />
                            }
                        />

                        <Route
                            path="/admin/challenges/preview/:id"
                            element={
                                <PracticeChallengePageV3 />
                            }
                        />

                        <Route
                            path="/admin/settings"
                            element={
                                <Settings />
                            }
                        />

                        <Route
                            path="/admin/settings/manage-rules"
                            element={
                                <ManageRules />
                            }
                        />

                        <Route
                            path="/admin/streams"
                            element={
                                <StreamsListingPage />
                            }
                        />

                        <Route
                            path="/admin/psychometric-questions/create"
                            element={
                                <CreatePsycometricQuestionAdmin />
                            }
                        />

                        <Route
                            path="/admin/psychometric-questions/traits/create"
                            element={
                                <CreatePsycometricQuestionTraitsAdmin />
                            }
                        />

                        <Route
                            path="/admin/psychometric-questions/:id"
                            element={
                                <PsycometricQuestionEditAdmin />
                            }
                        />

                        <Route
                            path="/admin/psychometric-questions"
                            element={
                                <PsycometricQuestionsListAdmin />
                            }
                        />

                        <Route
                            path="/admin/results/test"
                            element={
                                <TestWiseResultPageAdmin />
                            }
                        />

                        <Route
                            path="/admin/results/test/:testId/schedule/:scheduleId/student/:studentId"
                            element={
                                <StudentWiseResultPageAdmin />
                            }
                        />

                        <Route
                            path="/admin/results"
                            element={
                                <AllResultsPageAdmin />
                            }
                        />

                        <Route
                            path="/admin/courses"
                            element={
                                <AllCoursesPageAdmin />
                            }
                        />

                        <Route
                            path="/admin/courses/create"
                            element={
                                <CreateCoursePageAdmin />
                            }
                        />

                        <Route
                            path="/admin/courses/edit/:id"
                            element={
                                <EditCoursePageAdmin />
                            }
                        />

                        <Route
                            path="/admin/contact-us"
                            element={
                                <AdminContactUsPage />
                            }
                        />

                        <Route
                            path="/admin/rules/create"
                            element={
                                <CreateRuleSetPage />
                            }
                        />

                        <Route
                            path="/admin/rules"
                            element={
                                <AllRuleSetsPage />
                            }
                        />
                    </Route>

                    <Route
                        element={
                            <ProtectedRoute
                                allowedRoles={[
                                    "2",
                                ]}
                            />
                        }
                    >
                        <Route
                            path="/teacher/dashboard"
                            element={
                                <TeacherDashboardNew />
                            }
                        />

                        <Route
                            path="/teacher/all-tests"
                            element={
                                <TeacherAllTests />
                            }
                        />

                        <Route
                            path="/teacher/create-test"
                            element={
                                <TeacherCreatTest />
                            }
                        />

                        <Route
                            path="/teacher/edit-test/:id"
                            element={
                                <TeacherEditTest />
                            }
                        />

                        <Route
                            path="/teacher/questions"
                            element={
                                <AllQuestionsTeacher />
                            }
                        />

                        <Route
                            path="/teacher/add-questions"
                            element={
                                <CreateQuestionsTeacher />
                            }
                        />

                        <Route
                            path="/teacher/questions/:id"
                            element={
                                <UpdateQuestionPageTeacher />
                            }
                        />

                        <Route
                            path="/teacher/challenges"
                            element={
                                <TeacherAllChallenges />
                            }
                        />

                        <Route
                            path="/teacher/challenges/create"
                            element={
                                <TeacherCreateChallenges />
                            }
                        />

                        <Route
                            path="/teacher/challenges/:id"
                            element={
                                <TeacherEditChallenge />
                            }
                        />

                        <Route
                            path="/teacher/psychometric-questions/create"
                            element={
                                <CreatePsycometricQuestionTeacher />
                            }
                        />

                        <Route
                            path="/teacher/psychometric-questions"
                            element={
                                <PsycometricQuestionsListTeacher />
                            }
                        />
                    </Route>

                    <Route
                        element={
                            <ProtectedRoute
                                allowedRoles={[
                                    "3",
                                ]}
                            />
                        }
                    >
                        <Route
                            path="/institute-admin/students"
                            element={
                                <InstituteAdminStudents />
                            }
                        />

                        <Route
                            path="/institute-admin/dashboard"
                            element={
                                <InstituteAdminDashboard />
                            }
                        />

                        <Route
                            path="/institute-admin/contact-us"
                            element={
                                <InstituteAdminContactUs />
                            }
                        />

                        <Route
                            path="/institute-admin/streams"
                            element={
                                <InstituteAdminStreams />
                            }
                        />
                    </Route>

                    <Route
                        path="/report-generate"
                        element={
                            <PasswordCallbackForm />
                        }
                    />

                    <Route
                        path="*"
                        element={
                            <NotFound />
                        }
                    />
                </Routes>
            </Suspense>

            <ToastContainer
                position="top-right"
                autoClose={
                    3000
                }
                newestOnTop
                closeOnClick
                pauseOnHover
            />

            <NetworkStatus />
        </>
    );
}

export default App;