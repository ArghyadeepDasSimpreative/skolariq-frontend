// import React, { useEffect, useState } from "react";
// import RootLayout from "../../../components/RootLayout";
// import { useDispatch, useSelector } from "react-redux";
// import { setToken } from "../../../redux/reducer/userReducer";
// import { fetchDashboardStats } from "../../../api/dasboard";
// import { toast } from "react-toastify";
// import ExamSectionsBarChart from "./ExamSectionsBarChart";
// import CustomSelect from "../../../components/Select";
// import { format, parseISO } from "date-fns";
// import Spinner from "../../../components/Spinner";
// import ErrorComponent from "../../../components/ErrorComponent";
// import SectionWiseChartV2 from "./SectionWiseChartV2";

// const StudentDashboard = () => {
//   const dispatch = useDispatch();
//   const { userData, userToken } = useSelector((state) => state.auth);
//   const { institutes, selectedInstituteId } = userData || {};

//   const [showConfirmModal, setShowConfirmModal] = useState(false);
//   const [instituteId, setInstituteId] = useState(null);
//   const [currentInstituteName, setCurrentInstituteName] = useState("");

//   const [dashboardStats, setDashboardStats] = useState({
//     allocated: 0,
//     participated: 0,
//     upcoming: 0,
//     expired: 0,
//   });

//   const [exams, setExams] = useState([]);
//   const [selectedExamOption, setSelectedExamOption] = useState(null);
//   const [selectedExam, setSelectedExam] = useState(null);

//   const [sectionWiseResults, setSectionWiseResults] = useState([]);

//   const [isLoading, setIsLoading] = useState(true);
//   const [errorMessage, setErrorMessage] = useState(null);

//   const handleInstituteConfirm = () => {
//     setShowConfirmModal(false);
//     dispatch(
//       setToken({
//         accessToken: userToken,
//         userRole: userData?.role?.toString() || null,
//         userData: {
//           ...userData,
//           selectedInstituteId: instituteId,
//         },
//       })
//     );
//     toast.success("Institute switched successfully!");
//   };

//   function getSelectedInstituteName(instituteId) {
//     const instituteFound = institutes?.find(
//       (institute) => institute.child_institute_id === instituteId
//     );
//     setCurrentInstituteName(
//       instituteFound ? instituteFound.name : "No Institute Selected"
//     );
//   }

//   async function getDashboardStats(institute_id) {
//     try {
//       setIsLoading(true);
//       setErrorMessage(null);

//       const response = await fetchDashboardStats(institute_id);

//       if (response && response.success) {
//         setDashboardStats({
//           allocated: response.allocated ?? 0,
//           participated: response.participated ?? 0,
//           upcoming: response.upcoming ?? 0,
//           expired: response.expired ?? 0,
//         });

//         setExams(response.exams || []);
//         setSectionWiseResults(response.sectionWiseResults || []);

//         if (response.exams && response.exams.length > 0) {
//           const firstExam = response.exams[0];
//           setSelectedExamOption({
//             value: firstExam.participation_id,
//             label: getExamLabel(firstExam),
//           });
//           setSelectedExam(firstExam);
//         } else {
//           setSelectedExamOption(null);
//           setSelectedExam(null);
//         }
//       } else {
//         const msg =
//           (response && response.message) ||
//           "Failed to load dashboard data. Please try again.";
//         setErrorMessage(msg);
//       }
//     } catch (err) {
//       const msg =
//         err?.message ||
//         "Error fetching dashboard stats. Please check your connection and try again.";
//       toast.error(msg);
//       setErrorMessage(msg);

//       setDashboardStats({
//         allocated: 0,
//         participated: 0,
//         upcoming: 0,
//         expired: 0,
//       });
//       setExams([]);
//       setSectionWiseResults([]);
//       setSelectedExamOption(null);
//       setSelectedExam(null);
//     } finally {
//       setIsLoading(false);
//     }
//   }

//   function getExamLabel(exam) {
//     const start = format(parseISO(exam.schedule_start), "dd MMM yyyy HH:mm");
//     const end = format(parseISO(exam.schedule_end), "HH:mm");
//     return `${exam.test_name} (${start} - ${end})`;
//   }

//   useEffect(() => {
//     getSelectedInstituteName(selectedInstituteId);
//     getDashboardStats(selectedInstituteId);
//   }, [selectedInstituteId]);

//   const insightsData = [
//     { title: "Enrolled Assessments", count: dashboardStats.allocated },
//     { title: "Completed Assessments", count: dashboardStats.participated },
//     { title: "Upcoming Assessments", count: dashboardStats.upcoming },
//     { title: "Expired Assessments", count: dashboardStats.expired },
//   ];

//   const selectDataForDropdown = exams.map((exam) => ({
//     participation_id: exam.participation_id,
//     label: getExamLabel(exam),
//   }));

//   if (isLoading) {
//     return (
//       <RootLayout title={"Dashboard"}>
//         <div className="relative h-[70vh] w-full">
//           <div
//             className="absolute left-1/2 transform -translate-x-1/2"
//             style={{ top: "35vh" }}
//           >
//             <Spinner />
//           </div>
//         </div>
//       </RootLayout>
//     );
//   }

//   if (errorMessage) {
//     return (
//       <RootLayout title={"Dashboard"}>
//         <ErrorComponent message={errorMessage} />
//       </RootLayout>
//     );
//   }

//   return (
//     <RootLayout title={"Dashboard"}>
//       <div className="flex flex-col gap-4 p-4">
//         <div>
//           <p className="text-[#0E529F] font-bold text-2xl mb-2">
//             Welcome to your dashboard, check your progress.
//           </p>
//           <p>{currentInstituteName}</p>
//         </div>

//         <div className="flex flex-row flex-wrap gap-8">
//           <div className="bg-white shadow-md rounded-[20px] flex-1 min-w-[250px] flex flex-col gap-4 py-4">
//             <div className="border-b py-2 px-6 font-semibold text-xl">
//               Insights
//             </div>
//             {insightsData.map((data, index) => (
//               <div
//                 key={index}
//                 className="bg-[#F3F8FF] p-3 flex justify-between items-center rounded-xl mx-4 text-sm"
//               >
//                 <span className="text-[#8F8F8F]">{data.title}</span>
//                 <span className="text-2xl font-bold text-[#0E529F]">
//                   {data.count}
//                 </span>
//               </div>
//             ))}
//           </div>

//           <div className="flex flex-col gap-4 flex-1 min-w-[500px]">
//             {/* {exams.length ? (
//               <>
//                 <CustomSelect
//                   data={selectDataForDropdown}
//                   config={{ key: "participation_id", label: "label" }}
//                   label="Select Assessment"
//                   onSelect={(selected) => {
//                     if (selected) {
//                       const exam = exams.find(
//                         (ex) => ex.participation_id === selected.value
//                       );
//                       setSelectedExamOption(selected);
//                       setSelectedExam(exam || null);
//                     } else {
//                       setSelectedExamOption(null);
//                       setSelectedExam(null);
//                     }
//                   }}
//                   defaultValue={selectedExamOption}
//                   width="100%"
//                 />

//                 {selectedExamOption && selectedExam && (
//                   <ExamSectionsBarChart exams={[selectedExam]} />
//                 )}
//               </>
//             ) : (
//               <div className="text-[#8F8F8F] text-center p-6">
//                 No exam data to show chart
//               </div>
//             )} */}
//           </div>
//         </div>

//         {/* {sectionWiseResults && sectionWiseResults.length > 0 ? (
//           <SectionWiseChartV2 data={sectionWiseResults} />
//         ) : (
//           <div className="text-[#8F8F8F] text-center p-6 mb-10">
//             No section-wise performance data available
//           </div>
//         )} */}
//       </div>
//     </RootLayout>
//   );
// };

// export default StudentDashboard;

// -------------------------------------------------------------

import React, { useEffect, useState } from "react";
import RootLayout from "../../../components/RootLayout";
import { useDispatch, useSelector } from "react-redux";
import { setToken } from "../../../redux/reducer/userReducer";
import { fetchDashboardStats } from "../../../api/dasboard";
import { toast } from "react-toastify";
import ExamSectionsBarChart from "./ExamSectionsBarChart";
import CustomSelect from "../../../components/Select";
import { format, parseISO } from "date-fns";
import Spinner from "../../../components/Spinner";
import ErrorComponent from "../../../components/ErrorComponent";
import SectionWiseChartV2 from "./SectionWiseChartV2";

const StudentDashboard = () => {
  const dispatch = useDispatch();
  const { userData, userToken } = useSelector((state) => state.auth);
  const { institutes, selectedInstituteId } = userData || {};

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [instituteId, setInstituteId] = useState(null);
  const [currentInstituteName, setCurrentInstituteName] = useState("");

  const [dashboardStats, setDashboardStats] = useState({
    allocated: 0,
    participated: 0,
    upcoming: 0,
    expired: 0,
  });

  const [exams, setExams] = useState([]);
  const [selectedExamOption, setSelectedExamOption] = useState(null);
  const [selectedExam, setSelectedExam] = useState(null);

  const [sectionWiseResults, setSectionWiseResults] = useState([]);

  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);

  const handleInstituteConfirm = () => {
    setShowConfirmModal(false);
    dispatch(
      setToken({
        accessToken: userToken,
        userRole: userData?.role?.toString() || null,
        userData: {
          ...userData,
          selectedInstituteId: instituteId,
        },
      })
    );
    toast.success("Institute switched successfully!");
  };

  function getSelectedInstituteName(instituteId) {
    const instituteFound = institutes?.find(
      (institute) => institute.child_institute_id === instituteId
    );
    setCurrentInstituteName(
      instituteFound ? instituteFound.name : "No Institute Selected"
    );
  }

  async function getDashboardStats(institute_id) {
    try {
      setIsLoading(true);
      setErrorMessage(null);

      const response = await fetchDashboardStats(institute_id);

      if (response && response.success) {
        setDashboardStats({
          allocated: response.allocated ?? 0,
          participated: response.participated ?? 0,
          upcoming: response.upcoming ?? 0,
          expired: response.expired ?? 0,
        });

        setExams(response.exams || []);
        setSectionWiseResults(response.sectionWiseResults || []);

        if (response.exams && response.exams.length > 0) {
          const firstExam = response.exams[0];
          setSelectedExamOption({
            value: firstExam.participation_id,
            label: getExamLabel(firstExam),
          });
          setSelectedExam(firstExam);
        } else {
          setSelectedExamOption(null);
          setSelectedExam(null);
        }
      } else {
        const msg =
          (response && response.message) ||
          "Failed to load dashboard data. Please try again.";
        setErrorMessage(msg);
      }
    } catch (err) {
      const msg =
        err?.message ||
        "Error fetching dashboard stats. Please check your connection and try again.";
      toast.error(msg);
      setErrorMessage(msg);

      setDashboardStats({
        allocated: 0,
        participated: 0,
        upcoming: 0,
        expired: 0,
      });
      setExams([]);
      setSectionWiseResults([]);
      setSelectedExamOption(null);
      setSelectedExam(null);
    } finally {
      setIsLoading(false);
    }
  }

  function getExamLabel(exam) {
    const start = format(parseISO(exam.schedule_start), "dd MMM yyyy HH:mm");
    const end = format(parseISO(exam.schedule_end), "HH:mm");
    return `${exam.test_name} (${start} - ${end})`;
  }

  useEffect(() => {
    if (!selectedInstituteId) return;
    getSelectedInstituteName(selectedInstituteId);
    getDashboardStats(selectedInstituteId);
  }, [selectedInstituteId]);

  const insightsData = [
    { title: "Enrolled Assessments", count: dashboardStats.allocated },
    { title: "Completed Assessments", count: dashboardStats.participated },
    { title: "Upcoming Assessments", count: dashboardStats.upcoming },
    { title: "Expired Assessments", count: dashboardStats.expired },
  ];

  const selectDataForDropdown = exams.map((exam) => ({
    participation_id: exam.participation_id,
    label: getExamLabel(exam),
  }));

  if (isLoading) {
    return (
      <RootLayout title={"Dashboard"}>
        <div className="relative h-[60vh] w-full">
          <div className="absolute inset-0 flex items-center justify-center">
            <Spinner />
          </div>
        </div>
      </RootLayout>
    );
  }

  if (errorMessage) {
    return (
      <RootLayout title={"Dashboard"}>
        <ErrorComponent message={errorMessage} />
      </RootLayout>
    );
  }

  return (
    <RootLayout title={"Dashboard"}>
      <div className="flex flex-col gap-4 p-4 sm:p-5 md:p-6">
        {/* Welcome + institute */}
        <div>
          <p className="text-[#0E529F] font-bold text-lg sm:text-xl md:text-2xl mb-1 sm:mb-2">
            Welcome to your dashboard, check your progress.
          </p>
          <p className="text-sm sm:text-base text-gray-700">
            {currentInstituteName}
          </p>
        </div>

        {/* Top cards row */}
        <div className="flex flex-col lg:flex-row flex-wrap gap-4 lg:gap-6">
          {/* Insights card */}
          <div className="bg-white shadow-md rounded-[20px] flex-1 min-w-[220px] max-w-full flex flex-col gap-3 py-4">
            <div className="border-b py-2 px-4 sm:px-6 font-semibold text-lg md:text-xl">
              Insights
            </div>
            <div className="flex flex-col gap-2">
              {insightsData.map((data, index) => (
                <div
                  key={index}
                  className="bg-[#F3F8FF] px-3 py-2.5 sm:px-4 sm:py-3 flex justify-between items-center rounded-xl mx-3 sm:mx-4 text-xs sm:text-sm"
                >
                  <span className="text-[#8F8F8F]">{data.title}</span>
                  <span className="text-xl sm:text-2xl font-bold text-[#0E529F]">
                    {data.count}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Right side (charts / select) */}
          <div className="flex flex-col gap-4 flex-1 min-w-[260px] lg:min-w-[420px]">
            {/* Placeholder retained as comment for future charts */}
            {/* {exams.length ? (
              <>
                <CustomSelect
                  data={selectDataForDropdown}
                  config={{ key: "participation_id", label: "label" }}
                  label="Select Assessment"
                  onSelect={(selected) => {
                    if (selected) {
                      const exam = exams.find(
                        (ex) => ex.participation_id === selected.value
                      );
                      setSelectedExamOption(selected);
                      setSelectedExam(exam || null);
                    } else {
                      setSelectedExamOption(null);
                      setSelectedExam(null);
                    }
                  }}
                  defaultValue={selectedExamOption}
                  width="100%"
                />

                {selectedExamOption && selectedExam && (
                  <ExamSectionsBarChart exams={[selectedExam]} />
                )}
              </>
            ) : (
              <div className="text-[#8F8F8F] text-center p-6">
                No exam data to show chart
              </div>
            )} */}
          </div>
        </div>

        {/* Section-wise chart placeholder */}
        {/* {sectionWiseResults && sectionWiseResults.length > 0 ? (
          <SectionWiseChartV2 data={sectionWiseResults} />
        ) : (
          <div className="text-[#8F8F8F] text-center p-6 mb-10">
            No section-wise performance data available
          </div>
        )} */}
      </div>
    </RootLayout>
  );
};

export default StudentDashboard;
