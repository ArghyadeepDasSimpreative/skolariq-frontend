// import { useEffect, useState } from "react";
// import { useSearchParams, useNavigate } from "react-router-dom";
// import {
//   getAllSubscriptions,
//   upgradeSubscription,
// } from "../../../api/subscriptions/subscriptionApi";
// import { getSubscriptionStatus } from "../../../api/retail-user/retailUserApi";
// import Button from "../../../components/Button";
// import {
//   FaCrown,
//   FaGift,
//   FaCheckCircle,
//   FaSignOutAlt,
//   FaExclamationTriangle,
// } from "react-icons/fa";
// import Swal from "sweetalert2";
// import { format } from "date-fns";
// import { clearToken } from "../../../redux/reducer/userReducer";
// import { useDispatch } from "react-redux";

// const StudentSubscriptionsWithoutLogin = () => {
//   const [subscriptions, setSubscriptions] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [currentSubId, setCurrentSubId] = useState(null);
//   const [currentDates, setCurrentDates] = useState({ start: null, end: null });
//   const [pageStatus, setPageStatus] = useState({ type: "loading" });
//   const [userSubscriptionStatus, setUserSubscriptionStatus] = useState(null); // null, 0, 1, 2
//   const [hasStaleSession, setHasStaleSession] = useState(false);

//   const [searchParams] = useSearchParams();
//   const dispatch = useDispatch();
//   const navigate = useNavigate();
//   const encryptedStudentId = searchParams.get("student_id");

//   const updateSubscriptionStatus = (status = 2) => {
//     try {
//       const userDetails = localStorage.getItem("userData");
//       if (!userDetails) return;

//       const parsedUserData = JSON.parse(userDetails);
//       const institutes = parsedUserData.institutes || [];

//       const personalInstituteIndex = institutes.findIndex(
//         (inst) => inst.is_personal_subscription === 1
//       );

//       if (personalInstituteIndex !== -1) {
//         const updatedInstitutes = institutes.map((inst, index) =>
//           index === personalInstituteIndex
//             ? { ...inst, subscription_status: status }
//             : inst
//         );

//         localStorage.setItem(
//           "userData",
//           JSON.stringify({
//             ...parsedUserData,
//             institutes: updatedInstitutes,
//           })
//         );

//         console.log(
//           "✅ subscription_status updated to 2 for personal subscription"
//         );
//         return true;
//       }
//       console.log("❌ No personal subscription found");
//       return false;
//     } catch (error) {
//       console.error("💥 Error updating subscription status:", error);
//       return false;
//     }
//   };

//   const checkLocalStorageSubscription = () => {
//     try {
//       const userDetails = localStorage.getItem("userData");
//       console.log("📦 localStorage userData exists:", !!userDetails);

//       if (!userDetails) {
//         setUserSubscriptionStatus(null);
//         return null;
//       }

//       const parsedUserData = JSON.parse(userDetails);
//       const institutes = parsedUserData?.institutes || [];

//       console.log("🏢 institutes:", institutes);

//       const hasPersonalSubscription = institutes.some(
//         (inst) => inst.is_personal_subscription === 1
//       );
//       console.log("💳 hasPersonalSubscription:", hasPersonalSubscription);

//       if (hasPersonalSubscription) {
//         const personalSub = institutes.find(
//           (inst) => inst.is_personal_subscription === 1
//         );
//         const subscriptionStatus = personalSub?.subscription_status;
//         console.log("📋 subscriptionStatus:", subscriptionStatus);
//         setUserSubscriptionStatus(subscriptionStatus);
//         return subscriptionStatus;
//       }

//       setUserSubscriptionStatus(0);
//       return 0;
//     } catch (error) {
//       console.error("💥 Error parsing localStorage:", error);
//       setUserSubscriptionStatus(null);
//       return null;
//     }
//   };

//   const checkStaleSessionFromDates = () => {
//     try {
//       const userDetails = localStorage.getItem("userData");
//       if (!userDetails) {
//         return false;
//       }

//       const parsedUserData = JSON.parse(userDetails);

//       const startDateRaw = parsedUserData?.start_date;
//       const endDateRaw = parsedUserData?.end_date;

//       if (!startDateRaw || !endDateRaw) {
//         console.log("⚠️ Missing start_date or end_date on root userData");
//         return true;
//       }

//       const startDate = new Date(startDateRaw);
//       const endDate = new Date(endDateRaw);
//       const now = new Date();

//       if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
//         console.log(
//           "⚠️ Invalid start_date or end_date format on root userData"
//         );
//         return true;
//       }

//       if (now < startDate || now > endDate) {
//         console.log(
//           "⚠️ Subscription period mismatch with localStorage (stale/anomalous data)"
//         );
//         return true;
//       }

//       setCurrentDates({
//         start: startDateRaw,
//         end: endDateRaw,
//       });

//       return false;
//     } catch (error) {
//       console.error("💥 Error in checkStaleSessionFromDates:", error);
//       return true;
//     }
//   };

//   const handleLogout = () => {
//     Swal.fire({
//       title: "Are you sure?",
//       text: "You will be logged out and redirected to login page.",
//       icon: "warning",
//       showCancelButton: true,
//       confirmButtonColor: "#ef4444",
//       cancelButtonColor: "#6b7280",
//       confirmButtonText: "Yes, Logout",
//       cancelButtonText: "Cancel",
//     }).then((result) => {
//       if (result.isConfirmed) {
//         localStorage.removeItem("userData");
//         setUserSubscriptionStatus(null);
//         setHasStaleSession(false);
//         dispatch(clearToken());
//         Swal.fire("Logged out successfully!", "", "success");
//         navigate("/login");
//       }
//     });
//   };

//   useEffect(() => {
//     const initPage = async () => {
//       const localStatus = checkLocalStorageSubscription();

//       const userDetails = localStorage.getItem("userData");
//       let parsedUserData = null;

//       if (userDetails) {
//         parsedUserData = JSON.parse(userDetails);
//       }

//       const start_date = parsedUserData?.start_date
//         ? new Date(parsedUserData.start_date)
//         : null;
//       const end_date = parsedUserData?.end_date
//         ? new Date(parsedUserData.end_date)
//         : null;
//       const today = new Date();

//       if (localStatus === 2) {
//         const isStale =
//           !start_date ||
//           !end_date ||
//           isNaN(start_date.getTime()) ||
//           isNaN(end_date.getTime()) ||
//           today < start_date ||
//           today > end_date;

//         if (isStale) {
//           console.log(
//             "⚠️ Detected stale/inconsistent subscription data. Asking user to re-login."
//           );
//           setHasStaleSession(true);
//           setLoading(false);
//           setPageStatus({ type: "ready" });
//           return;
//         }

//         console.log("✅ Valid subscription, redirecting to dashboard");
//         navigate("/student/dashboard", { replace: true });
//         return;
//       }

//       setLoading(false);

//       if (!encryptedStudentId) {
//         setPageStatus({
//           type: "error",
//           message: "User ID missing in URL.",
//         });
//         return;
//       }

//       try {
//         console.log(
//           "🔍 Checking registration status for student_id:",
//           encryptedStudentId
//         );
//         const statusRes = await getSubscriptionStatus(encryptedStudentId);
//         console.log("📡 Registration status response:", statusRes);

//         if (!statusRes?.success) {
//           setPageStatus({
//             type: "error",
//             message:
//               statusRes?.message ||
//               "You cannot proceed to subscription selection at this time.",
//           });
//         }

//         setPageStatus({ type: "ready" });

//         const subRes = await getAllSubscriptions();
//         if (subRes.success) {
//           setSubscriptions(subRes.data);
//         } else {
//           setPageStatus({
//             type: "error",
//             message: subRes?.message || "Failed to load subscriptions.",
//           });
//         }
//       } catch (error) {
//         console.error("❌ API error:", error);
//         setPageStatus({
//           type: "error",
//           message:
//             error?.message ||
//             "An error occurred while checking registration status.",
//         });
//       }
//     };

//     initPage();
//   }, [encryptedStudentId, navigate]);

//   const handlePurchase = async (subId, subName) => {
//     const studentId =
//       encryptedStudentId ||
//       JSON.parse(localStorage.getItem("userData"))?.user_id;

//     if (!studentId) {
//       Swal.fire("Error", "User ID missing. Please login first.", "error");
//       navigate("/login");
//       return;
//     }

//     try {
//       console.log(
//         "🛒 Purchasing subscription:",
//         subId,
//         "for student:",
//         studentId
//       );
//       const res = await upgradeSubscription({
//         subscription_id: subId,
//         student_id: studentId,
//       });

//       if (res.success) {
//         const updated = updateLocalStorageWithResponse(res);

//         Swal.fire(
//           "Success!",
//           `${subName} subscription purchased successfully!`,
//           "success"
//         );

//         setTimeout(() => {
//           const userData = localStorage.getItem("userData");
//           if (userData && updated) {
//             navigate("/student/dashboard");
//           } else {
//             navigate("/login");
//           }
//         }, 1500);
//       } else {
//         Swal.fire("Error", res.message || "Something went wrong.", "error");
//       }
//     } catch (error) {
//       console.error("💥 Subscription purchase error:", error);
//       Swal.fire("Error", "Failed to process subscription.", "error");
//     }
//   };

//   const updateLocalStorageWithResponse = (response) => {
//     try {
//       const userDetails = localStorage.getItem("userData");
//       if (!userDetails) {
//         console.log("❌ No userData in localStorage");
//         return false;
//       }

//       const parsedUserData = JSON.parse(userDetails);
//       const institutes = parsedUserData.institutes || [];

//       console.log("📦 Original userData:", parsedUserData);

//       const personalInstituteIndex = institutes.findIndex(
//         (inst) => inst.is_personal_subscription === 1
//       );

//       if (personalInstituteIndex === -1) {
//         console.log("❌ No personal subscription found");
//         return false;
//       }

//       const updatedInstitutes = institutes.map((inst, index) => {
//         if (index === personalInstituteIndex) {
//           return {
//             ...inst,
//             subscription_status: 2,
//             start_date: response.transaction.start_date,
//             end_date: response.transaction.end_date,
//             transaction_id: response.transaction.transaction_id,
//             subscription_id: response.transaction.subscription_id,
//           };
//         }
//         return inst;
//       });

//       const updatedUserData = {
//         ...parsedUserData,
//         start_date: response.transaction.start_date,
//         end_date: response.transaction.end_date,
//         subscription_id: response.transaction.subscription_id,
//         institutes: updatedInstitutes,
//       };

//       localStorage.setItem("userData", JSON.stringify(updatedUserData));

//       console.log("✅ localStorage FULLY UPDATED:");
//       console.log("🌐 ROOT start_date:", response.transaction.start_date);
//       console.log("🌐 ROOT end_date:", response.transaction.end_date);
//       console.log("🏢 Institute subscription_status: 2");

//       return true;
//     } catch (error) {
//       console.error("💥 Error updating localStorage:", error);
//       return false;
//     }
//   };

//   if (userSubscriptionStatus === 2 && hasStaleSession) {
//     return (
//       <div className="flex flex-col min-h-screen bg-gray-50 py-8 px-4">
//         <div className="max-w-xl mx-auto bg-white border border-yellow-200 rounded-2xl p-8 shadow-sm">
//           <div className="flex items-center gap-3 mb-4">
//             <div className="flex items-center justify-center w-12 h-12 rounded-full bg-yellow-50 text-yellow-600">
//               <FaExclamationTriangle className="text-2xl" />
//             </div>
//             <div>
//               <h2 className="text-lg font-semibold text-gray-900">
//                 We detected an issue with your current session
//               </h2>
//               <p className="text-sm md:text-base text-gray-700">
//                 Your subscription data in this browser looks outdated or
//                 inconsistent.
//               </p>
//             </div>
//           </div>

//           <p className="text-sm md:text-base text-gray-700 mb-4">
//             This can happen if you have been logged in for a long time, switched
//             devices, or your subscription changed recently. To continue
//             securely, please log out and sign in again so we can refresh your
//             details.
//           </p>

//           <div className="flex items-center gap-2 text-xs md:text-sm text-gray-600 mb-6">
//             <FaCheckCircle className="text-green-500" />
//             <span>
//               Don&apos;t worry, your purchased subscription (if any) is safe on
//               our servers.
//             </span>
//           </div>

//           <div className="flex justify-center">
//             <button
//               onClick={handleLogout}
//               className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-medium py-2.5 px-6 rounded-lg shadow-md transition-all duration-200 hover:shadow-lg transform hover:-translate-y-0.5 text-sm md:text-base"
//             >
//               <FaSignOutAlt className="text-sm" />
//               Logout and sign in again
//             </button>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   if (userSubscriptionStatus === 0) {
//     return (
//       <div className="flex flex-col min-h-screen bg-gray-50 py-8 px-4">
//         <div className="max-w-2xl mx-auto bg-white border border-orange-200 rounded-xl p-6 shadow-sm mb-8">
//           <h2 className="text-lg font-semibold text-gray-900 mb-4">
//             Before accessing our content, you need to select a subscription
//           </h2>
//           <div className="flex justify-center">
//             <button
//               onClick={handleLogout}
//               className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-medium py-2.5 px-6 rounded-lg shadow-md transition-all duration-200 hover:shadow-lg transform hover:-translate-y-0.5 text-sm md:text-base whitespace-nowrap"
//             >
//               <FaSignOutAlt className="text-sm" />
//               Logout
//             </button>
//           </div>
//         </div>

//         <h1 className="text-xl font-semibold mb-6 text-gray-800">
//           Student Subscriptions
//         </h1>

//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-sm md:text-base">
//           {subscriptions.map((sub) => {
//             const isCurrent = currentSubId === sub.id;
//             return (
//               <div
//                 key={sub.id}
//                 className={`relative rounded-2xl shadow-lg border p-6 flex flex-col justify-between transition-transform transform hover:scale-105 h-[330px] bg-gray-50 border-gray-200 ${
//                   isCurrent ? "ring-2 ring-blue-500" : ""
//                 }`}
//               >
//                 {isCurrent && (
//                   <span className="absolute top-[-10px] right-[-10px] bg-blue-600 text-white text-xs md:text-sm font-semibold px-3 py-1 rounded-full shadow-md">
//                     Active
//                   </span>
//                 )}

//                 <div>
//                   <div className="flex items-center justify-between mb-4">
//                     <h2 className="text-lg font-semibold text-gray-800">
//                       {sub.name}
//                     </h2>
//                     {sub.is_free ? (
//                       <FaGift className="text-gray-600 text-xl" />
//                     ) : (
//                       <FaCrown className="text-yellow-500 text-xl" />
//                     )}
//                   </div>

//                   <p className="text-2xl font-extrabold text-gray-900 mb-2">
//                     {sub.is_free ? "₹ 0" : `₹${sub.price}`}
//                   </p>

//                   <p className="text-gray-600 mb-2">
//                     <span className="font-medium">Duration </span>
//                     <span className="font-semibold">
//                       {sub.duration} days
//                     </span>
//                   </p>

//                   <div className="flex items-center gap-2 text-gray-700 mb-2">
//                     <FaCheckCircle className="text-green-600" />
//                     <span>{sub.examCount} exams included</span>
//                   </div>

//                   {isCurrent &&
//                     currentDates.start &&
//                     currentDates.end && (
//                       <div className="mt-4 p-3 bg-white border border-blue-300 rounded-lg text-center">
//                         <p className="text-sm md:text-base font-semibold text-blue-900">
//                           {format(
//                             new Date(currentDates.start),
//                             "dd MMM yyyy, hh:mm a"
//                           )}{" "}
//                           –{" "}
//                           {format(
//                             new Date(currentDates.end),
//                             "dd MMM yyyy, hh:mm a"
//                           )}
//                         </p>
//                       </div>
//                     )}
//                 </div>

//                 <div className="mt-6">
//                   {isCurrent ? (
//                     <Button
//                       label="Current subscription"
//                       disabled
//                       className="w-full bg-gray-400 text-white py-2 px-4 rounded-lg shadow-md cursor-not-allowed text-sm md:text-base"
//                     />
//                   ) : (
//                     <Button
//                       label="Subscribe"
//                       onClick={() => handlePurchase(sub.id, sub.name)}
//                       className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg shadow-md text-sm md:text-base"
//                     />
//                   )}
//                 </div>
//               </div>
//             );
//           })}
//         </div>

//         <div className="mt-10 bg-white border border-gray-200 p-5 rounded-md shadow-sm text-sm md:text-base">
//           <h3 className="text-base md:text-lg font-semibold text-gray-900 mb-1">
//             Important information
//           </h3>
//           <p className="text-gray-700">
//             If you purchase a new subscription, your current subscription will
//             lapse automatically. The new subscription&apos;s start and end dates
//             will be set accordingly.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   if (userSubscriptionStatus === 1) {
//     return (
//       <div className="flex flex-col min-h-screen bg-gray-50 py-8 px-4">
//         <div className="max-w-2xl mx-auto bg-white border border-red-200 rounded-xl p-6 shadow-sm mb-8">
//           <h2 className="text-lg font-semibold text-gray-900 mb-4">
//             Your subscription is over, please select new subscription
//           </h2>
//           <div className="flex justify-center">
//             <button
//               onClick={handleLogout}
//               className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-medium py-2.5 px-6 rounded-lg shadow-md transition-all duration-200 hover:shadow-lg transform hover:-translate-y-0.5 text-sm md:text-base whitespace-nowrap"
//             >
//               <FaSignOutAlt className="text-sm" />
//               Logout
//             </button>
//           </div>
//         </div>

//         <h1 className="text-xl font-semibold mb-6 text-gray-800">
//           Student Subscriptions
//         </h1>

//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-sm md:text-base">
//           {subscriptions.map((sub) => (
//             <div
//               key={sub.id}
//               className="relative rounded-2xl shadow-lg border p-6 flex flex-col justify-between transition-transform transform hover:scale-105 h-[330px] bg-gray-50 border-gray-200"
//             >
//               <div>
//                 <div className="flex items-center justify-between mb-4">
//                   <h2 className="text-lg font-semibold text-gray-800">
//                     {sub.name}
//                   </h2>
//                   {sub.is_free ? (
//                     <FaGift className="text-gray-600 text-xl" />
//                   ) : (
//                     <FaCrown className="text-yellow-500 text-xl" />
//                   )}
//                 </div>

//                 <p className="text-2xl font-extrabold text-gray-900 mb-2">
//                   {sub.is_free ? "₹ 0" : `₹${sub.price}`}
//                 </p>

//                 <p className="text-gray-600 mb-2">
//                   <span className="font-medium">Duration </span>
//                   <span className="font-semibold">
//                     {sub.duration} days
//                   </span>
//                 </p>

//                 <div className="flex items-center gap-2 text-gray-700 mb-2">
//                   <FaCheckCircle className="text-green-600" />
//                   <span>{sub.examCount} exams included</span>
//                 </div>
//               </div>

//               <Button
//                 label="Subscribe"
//                 onClick={() => handlePurchase(sub.id, sub.name)}
//                 className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg shadow-md mt-auto text-sm md:text-base"
//               />
//             </div>
//           ))}
//         </div>

//         <div className="mt-10 bg-white border border-gray-200 p-5 rounded-md shadow-sm text-sm md:text-base">
//           <h3 className="text-base md:text-lg font-semibold text-gray-900 mb-1">
//             Important information
//           </h3>
//           <p className="text-gray-700">
//             If you purchase a new subscription, your current subscription will
//             lapse automatically.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   if (pageStatus.type === "loading") {
//     return (
//       <div className="flex justify-center items-center h-64 text-gray-600 text-sm md:text-base">
//         Checking registration status...
//       </div>
//     );
//   }

//   if (pageStatus.type === "error") {
//     return (
//       <div className="flex flex-col min-h-screen bg-gray-50 py-8 px-4">
//         <div className="max-w-2xl mx-auto bg-white border border-red-200 rounded-xl p-6 shadow-sm">
//           <h2 className="text-lg font-semibold text-gray-900 mb-2">
//             Cannot proceed
//           </h2>
//           <p className="text-sm md:text-base text-gray-700 mb-6">
//             {pageStatus.message}
//           </p>
//           <div className="flex flex-col sm:flex-row gap-3">
//             <Button
//               label="Go to Login"
//               onClick={() => navigate("/login")}
//               className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg font-medium transition-colors text-sm md:text-base"
//             />
//             <Button
//               label="Go to Registrations"
//               onClick={() => navigate("/student-registration")}
//               className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg font-medium transition-colors text-sm md:text-base"
//             />
//           </div>
//         </div>
//       </div>
//     );
//   }

//   if (loading) {
//     return (
//       <div className="flex justify-center items-center h-64 text-gray-600 text-sm md:text-base">
//         Loading subscriptions...
//       </div>
//     );
//   }

//   return (
//     <div className="flex flex-col min-h-screen bg-gray-50 py-8 px-4">
//       <h1 className="text-xl font-semibold mb-6 text-gray-800">
//         Student Subscriptions
//       </h1>

//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-sm md:text-base">
//         {subscriptions.map((sub) => {
//           const isCurrent = currentSubId === sub.id;
//           return (
//             <div
//               key={sub.id}
//               className={`relative rounded-2xl shadow-lg border p-6 flex flex-col justify-between transition-transform transform hover:scale-105 h-[330px] bg-gray-50 border-gray-200 ${
//                 isCurrent ? "ring-2 ring-blue-500" : ""
//               }`}
//             >
//               {isCurrent && (
//                 <span className="absolute top-[-10px] right-[-10px] bg-blue-600 text-white text-xs md:text-sm font-semibold px-3 py-1 rounded-full shadow-md">
//                   Active
//                 </span>
//               )}

//               <div>
//                 <div className="flex items-center justify-between mb-4">
//                   <h2 className="text-lg font-semibold text-gray-800">
//                     {sub.name}
//                   </h2>
//                   {sub.is_free ? (
//                     <FaGift className="text-gray-600 text-xl" />
//                   ) : (
//                     <FaCrown className="text-yellow-500 text-xl" />
//                   )}
//                 </div>

//                 <p className="text-2xl font-extrabold text-gray-900 mb-2">
//                   {sub.is_free ? "₹ 0" : `₹${sub.price}`}
//                 </p>

//                 <p className="text-gray-600 mb-2">
//                   <span className="font-medium">Duration </span>
//                   <span className="font-semibold">
//                     {sub.duration} days
//                   </span>
//                 </p>

//                 {/* <div className="flex items-center gap-2 text-gray-700 mb-2">
//                   <FaCheckCircle className="text-green-600" />
//                   <span>{sub.examCount} exams included</span>
//                 </div> */}

//                 {isCurrent &&
//                   currentDates.start &&
//                   currentDates.end && (
//                     <div className="mt-4 p-3 bg-white border border-blue-300 rounded-lg text-center">
//                       <p className="text-sm md:text-base font-semibold text-blue-900">
//                         {format(
//                           new Date(currentDates.start),
//                           "dd MMM yyyy, hh:mm a"
//                         )}{" "}
//                         –{" "}
//                         {format(
//                           new Date(currentDates.end),
//                           "dd MMM yyyy, hh:mm a"
//                         )}
//                       </p>
//                     </div>
//                   )}
//               </div>

//               <div className="mt-6">
//                 {isCurrent ? (
//                   <Button
//                     label="Current subscription"
//                     disabled
//                     className="w-full bg-gray-400 text-white py-2 px-4 rounded-lg shadow-md cursor-not-allowed text-sm md:text-base"
//                   />
//                 ) : (
//                   <Button
//                     label={currentSubId ? "Upgrade" : "Subscribe"}
//                     onClick={() => handlePurchase(sub.id, sub.name)}
//                     className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg shadow-md text-sm md:text-base"
//                   />
//                 )}
//               </div>
//             </div>
//           );
//         })}
//       </div>

//       <div className="mt-10 bg-white border border-gray-200 p-5 rounded-md shadow-sm text-sm md:text-base">
//         <h3 className="text-base md:text-lg font-semibold text-gray-900 mb-1">
//           Important information
//         </h3>
//         <p className="text-gray-700">
//           If you purchase a new subscription, your current subscription will
//           lapse automatically. The new subscription&apos;s start and end dates
//           will be set accordingly.
//         </p>
//       </div>
//     </div>
//   );
// };

// export default StudentSubscriptionsWithoutLogin;

// -------------------------------------------------------------------------------

// import { useEffect, useState } from "react";
// import { useSearchParams, useNavigate } from "react-router-dom";
// import {
//   getAllSubscriptions,
//   upgradeSubscription,
// } from "../../../api/subscriptions/subscriptionApi";
// import { getSubscriptionStatus } from "../../../api/retail-user/retailUserApi";
// import Button from "../../../components/Button";
// import {
//   FaCrown,
//   FaGift,
//   FaCheckCircle,
//   FaSignOutAlt,
//   FaExclamationTriangle,
// } from "react-icons/fa";
// import Swal from "sweetalert2";
// import { format } from "date-fns";
// import { clearToken } from "../../../redux/reducer/userReducer";
// import { useDispatch } from "react-redux";

// const StudentSubscriptionsWithoutLogin = () => {
//   const [subscriptions, setSubscriptions] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [currentSubId, setCurrentSubId] = useState(null);
//   const [currentDates, setCurrentDates] = useState({ start: null, end: null });
//   const [pageStatus, setPageStatus] = useState({ type: "loading" });
//   const [userSubscriptionStatus, setUserSubscriptionStatus] = useState(null); // null, 0, 1, 2
//   const [hasStaleSession, setHasStaleSession] = useState(false);

//   const [searchParams] = useSearchParams();
//   const dispatch = useDispatch();
//   const navigate = useNavigate();
//   const encryptedStudentId = searchParams.get("student_id");

//   // NEW: derive studentExists flag from query param
//   const studentExistsParam = searchParams.get("student_exists");
//   const studentExists =
//     typeof studentExistsParam === "string" &&
//     studentExistsParam.toLowerCase() === "true";

//   const updateSubscriptionStatus = (status = 2) => {
//     try {
//       const userDetails = localStorage.getItem("userData");
//       if (!userDetails) return;

//       const parsedUserData = JSON.parse(userDetails);
//       const institutes = parsedUserData.institutes || [];

//       const personalInstituteIndex = institutes.findIndex(
//         (inst) => inst.is_personal_subscription === 1
//       );

//       if (personalInstituteIndex !== -1) {
//         const updatedInstitutes = institutes.map((inst, index) =>
//           index === personalInstituteIndex
//             ? { ...inst, subscription_status: status }
//             : inst
//         );

//         localStorage.setItem(
//           "userData",
//           JSON.stringify({
//             ...parsedUserData,
//             institutes: updatedInstitutes,
//           })
//         );

//         console.log(
//           "✅ subscription_status updated to 2 for personal subscription"
//         );
//         return true;
//       }
//       console.log("❌ No personal subscription found");
//       return false;
//     } catch (error) {
//       console.error("💥 Error updating subscription status:", error);
//       return false;
//     }
//   };

//   const checkLocalStorageSubscription = () => {
//     try {
//       const userDetails = localStorage.getItem("userData");
//       console.log("📦 localStorage userData exists:", !!userDetails);

//       if (!userDetails) {
//         setUserSubscriptionStatus(null);
//         return null;
//       }

//       const parsedUserData = JSON.parse(userDetails);
//       const institutes = parsedUserData?.institutes || [];

//       console.log("🏢 institutes:", institutes);

//       const hasPersonalSubscription = institutes.some(
//         (inst) => inst.is_personal_subscription === 1
//       );
//       console.log("💳 hasPersonalSubscription:", hasPersonalSubscription);

//       if (hasPersonalSubscription) {
//         const personalSub = institutes.find(
//           (inst) => inst.is_personal_subscription === 1
//         );
//         const subscriptionStatus = personalSub?.subscription_status;
//         console.log("📋 subscriptionStatus:", subscriptionStatus);
//         setUserSubscriptionStatus(subscriptionStatus);
//         return subscriptionStatus;
//       }

//       setUserSubscriptionStatus(0);
//       return 0;
//     } catch (error) {
//       console.error("💥 Error parsing localStorage:", error);
//       setUserSubscriptionStatus(null);
//       return null;
//     }
//   };

//   const checkStaleSessionFromDates = () => {
//     try {
//       const userDetails = localStorage.getItem("userData");
//       if (!userDetails) {
//         return false;
//       }

//       const parsedUserData = JSON.parse(userDetails);

//       const startDateRaw = parsedUserData?.start_date;
//       const endDateRaw = parsedUserData?.end_date;

//       if (!startDateRaw || !endDateRaw) {
//         console.log("⚠️ Missing start_date or end_date on root userData");
//         return true;
//       }

//       const startDate = new Date(startDateRaw);
//       const endDate = new Date(endDateRaw);
//       const now = new Date();

//       if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) {
//         console.log(
//           "⚠️ Invalid start_date or end_date format on root userData"
//         );
//         return true;
//       }

//       if (now < startDate || now > endDate) {
//         console.log(
//           "⚠️ Subscription period mismatch with localStorage (stale/anomalous data)"
//         );
//         return true;
//       }

//       setCurrentDates({
//         start: startDateRaw,
//         end: endDateRaw,
//       });

//       return false;
//     } catch (error) {
//       console.error("💥 Error in checkStaleSessionFromDates:", error);
//       return true;
//     }
//   };

//   const handleLogout = () => {
//     Swal.fire({
//       title: "Are you sure?",
//       text: "You will be logged out and redirected to login page.",
//       icon: "warning",
//       showCancelButton: true,
//       confirmButtonColor: "#ef4444",
//       cancelButtonColor: "#6b7280",
//       confirmButtonText: "Yes, Logout",
//       cancelButtonText: "Cancel",
//     }).then((result) => {
//       if (result.isConfirmed) {
//         localStorage.removeItem("userData");
//         setUserSubscriptionStatus(null);
//         setHasStaleSession(false);
//         dispatch(clearToken());
//         Swal.fire("Logged out successfully!", "", "success");
//         navigate("/login");
//       }
//     });
//   };

//   useEffect(() => {
//     const initPage = async () => {
//       const localStatus = checkLocalStorageSubscription();

//       const userDetails = localStorage.getItem("userData");
//       let parsedUserData = null;

//       if (userDetails) {
//         parsedUserData = JSON.parse(userDetails);
//       }

//       const start_date = parsedUserData?.start_date
//         ? new Date(parsedUserData.start_date)
//         : null;
//       const end_date = parsedUserData?.end_date
//         ? new Date(parsedUserData.end_date)
//         : null;
//       const today = new Date();

//       if (localStatus === 2) {
//         const isStale =
//           !start_date ||
//           !end_date ||
//           isNaN(start_date.getTime()) ||
//           isNaN(end_date.getTime()) ||
//           today < start_date ||
//           today > end_date;

//         if (isStale) {
//           console.log(
//             "⚠️ Detected stale/inconsistent subscription data. Asking user to re-login."
//           );
//           setHasStaleSession(true);
//           setLoading(false);
//           setPageStatus({ type: "ready" });
//           return;
//         }

//         console.log("✅ Valid subscription, redirecting to dashboard");
//         navigate("/student/dashboard", { replace: true });
//         return;
//       }

//       setLoading(false);

//       if (!encryptedStudentId) {
//         setPageStatus({
//           type: "error",
//           message: "User ID missing in URL.",
//         });
//         return;
//       }

//       try {
//         console.log(
//           "🔍 Checking registration status for student_id:",
//           encryptedStudentId
//         );
//         const statusRes = await getSubscriptionStatus(encryptedStudentId);
//         console.log("📡 Registration status response:", statusRes);

//         if (!statusRes?.success) {
//           setPageStatus({
//             type: "error",
//             message:
//               statusRes?.message ||
//               "You cannot proceed to subscription selection at this time.",
//           });
//         }

//         setPageStatus({ type: "ready" });

//         const subRes = await getAllSubscriptions();
//         if (subRes.success) {
//           setSubscriptions(subRes.data);
//         } else {
//           setPageStatus({
//             type: "error",
//             message: subRes?.message || "Failed to load subscriptions.",
//           });
//         }
//       } catch (error) {
//         console.error("❌ API error:", error);
//         setPageStatus({
//           type: "error",
//           message:
//             error?.message ||
//             "An error occurred while checking registration status.",
//         });
//       }
//     };

//     initPage();
//   }, [encryptedStudentId, navigate]);

//   const handlePurchase = async (subId, subName) => {
//     const studentId =
//       encryptedStudentId ||
//       JSON.parse(localStorage.getItem("userData"))?.user_id;

//     if (!studentId) {
//       Swal.fire("Error", "User ID missing. Please login first.", "error");
//       navigate("/login");
//       return;
//     }

//     try {
//       console.log(
//         "🛒 Purchasing subscription:",
//         subId,
//         "for student:",
//         studentId
//       );
//       const res = await upgradeSubscription({
//         subscription_id: subId,
//         student_id: studentId,
//       });

//       if (res.success) {
//         const updated = updateLocalStorageWithResponse(res);

//         Swal.fire(
//           "Success!",
//           `${subName} subscription purchased successfully!`,
//           "success"
//         );

//         setTimeout(() => {
//           const userData = localStorage.getItem("userData");
//           if (userData && updated) {
//             navigate("/student/dashboard");
//           } else {
//             navigate("/login");
//           }
//         }, 1500);
//       } else {
//         Swal.fire("Error", res.message || "Something went wrong.", "error");
//       }
//     } catch (error) {
//       console.error("💥 Subscription purchase error:", error);
//       Swal.fire("Error", "Failed to process subscription.", "error");
//     }
//   };

//   const updateLocalStorageWithResponse = (response) => {
//     try {
//       const userDetails = localStorage.getItem("userData");
//       if (!userDetails) {
//         console.log("❌ No userData in localStorage");
//         return false;
//       }

//       const parsedUserData = JSON.parse(userDetails);
//       const institutes = parsedUserData.institutes || [];

//       console.log("📦 Original userData:", parsedUserData);

//       const personalInstituteIndex = institutes.findIndex(
//         (inst) => inst.is_personal_subscription === 1
//       );

//       if (personalInstituteIndex === -1) {
//         console.log("❌ No personal subscription found");
//         return false;
//       }

//       const updatedInstitutes = institutes.map((inst, index) => {
//         if (index === personalInstituteIndex) {
//           return {
//             ...inst,
//             subscription_status: 2,
//             start_date: response.transaction.start_date,
//             end_date: response.transaction.end_date,
//             transaction_id: response.transaction.transaction_id,
//             subscription_id: response.transaction.subscription_id,
//           };
//         }
//         return inst;
//       });

//       const updatedUserData = {
//         ...parsedUserData,
//         start_date: response.transaction.start_date,
//         end_date: response.transaction.end_date,
//         subscription_id: response.transaction.subscription_id,
//         institutes: updatedInstitutes,
//       };

//       localStorage.setItem("userData", JSON.stringify(updatedUserData));

//       console.log("✅ localStorage FULLY UPDATED:");
//       console.log("🌐 ROOT start_date:", response.transaction.start_date);
//       console.log("🌐 ROOT end_date:", response.transaction.end_date);
//       console.log("🏢 Institute subscription_status: 2");

//       return true;
//     } catch (error) {
//       console.error("💥 Error updating localStorage:", error);
//       return false;
//     }
//   };

//   // ---------- RENDERING ----------

//   if (userSubscriptionStatus === 2 && hasStaleSession) {
//     return (
//       <div className="flex flex-col min-h-screen bg-gray-50 py-8 px-4">
//         <div className="max-w-xl mx-auto bg-white border border-yellow-200 rounded-2xl p-8 shadow-sm">
//           <div className="flex items-center gap-3 mb-4">
//             <div className="flex items-center justify-center w-12 h-12 rounded-full bg-yellow-50 text-yellow-600">
//               <FaExclamationTriangle className="text-2xl" />
//             </div>
//             <div>
//               <h2 className="text-lg font-semibold text-gray-900">
//                 We detected an issue with your current session
//               </h2>
//               <p className="text-sm md:text-base text-gray-700">
//                 Your subscription data in this browser looks outdated or
//                 inconsistent.
//               </p>
//             </div>
//           </div>

//           <p className="text-sm md:text-base text-gray-700 mb-4">
//             This can happen if you have been logged in for a long time, switched
//             devices, or your subscription changed recently. To continue
//             securely, please log out and sign in again so we can refresh your
//             details.
//           </p>

//           <div className="flex items-center gap-2 text-xs md:text-sm text-gray-600 mb-6">
//             <FaCheckCircle className="text-green-500" />
//             <span>
//               Don&apos;t worry, your purchased subscription (if any) is safe on
//               our servers.
//             </span>
//           </div>

//           <div className="flex justify-center">
//             <button
//               onClick={handleLogout}
//               className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-medium py-2.5 px-6 rounded-lg shadow-md transition-all duration-200 hover:shadow-lg transform hover:-translate-y-0.5 text-sm md:text-base"
//             >
//               <FaSignOutAlt className="text-sm" />
//               Logout and sign in again
//             </button>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   if (userSubscriptionStatus === 0) {
//     return (
//       <div className="flex flex-col min-h-screen bg-gray-50 py-8 px-4">
//         <div className="max-w-2xl mx-auto bg-white border border-orange-200 rounded-xl p-6 shadow-sm mb-4">
//           <h2 className="text-lg font-semibold text-gray-900 mb-4">
//             Before accessing our content, you need to select a subscription
//           </h2>
//           <div className="flex justify-center mb-4">
//             <button
//               onClick={handleLogout}
//               className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-medium py-2.5 px-6 rounded-lg shadow-md transition-all duration-200 hover:shadow-lg transform hover:-translate-y-0.5 text-sm md:text-base whitespace-nowrap"
//             >
//               <FaSignOutAlt className="text-sm" />
//               Logout
//             </button>
//           </div>

//           {/* NEW INFO NOTE WHEN STUDENT ALREADY EXISTS */}
//           {studentExists && (
//             <div className="mt-2 bg-blue-50 border border-blue-200 text-blue-900 text-sm md:text-base rounded-md px-4 py-3">
//               The student is already registered under institute(s). Please
//               select a subscription tier to proceed with a personal
//               subscription.
//             </div>
//           )}
//         </div>

//         <h1 className="text-xl font-semibold mb-6 text-gray-800">
//           Student Subscriptions
//         </h1>

//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-sm md:text-base">
//           {subscriptions.map((sub) => {
//             const isCurrent = currentSubId === sub.id;
//             return (
//               <div
//                 key={sub.id}
//                 className={`relative rounded-2xl shadow-lg border p-6 flex flex-col justify-between transition-transform transform hover:scale-105 h-[330px] bg-gray-50 border-gray-200 ${
//                   isCurrent ? "ring-2 ring-blue-500" : ""
//                 }`}
//               >
//                 {isCurrent && (
//                   <span className="absolute top-[-10px] right-[-10px] bg-blue-600 text-white text-xs md:text-sm font-semibold px-3 py-1 rounded-full shadow-md">
//                     Active
//                   </span>
//                 )}

//                 <div>
//                   <div className="flex items-center justify-between mb-4">
//                     <h2 className="text-lg font-semibold text-gray-800">
//                       {sub.name}
//                     </h2>
//                     {sub.is_free ? (
//                       <FaGift className="text-gray-600 text-xl" />
//                     ) : (
//                       <FaCrown className="text-yellow-500 text-xl" />
//                     )}
//                   </div>

//                   <p className="text-2xl font-extrabold text-gray-900 mb-2">
//                     {sub.is_free ? "₹ 0" : `₹${sub.price}`}
//                   </p>

//                   <p className="text-gray-600 mb-2">
//                     <span className="font-medium">Duration </span>
//                     <span className="font-semibold">
//                       {sub.duration} days
//                     </span>
//                   </p>

//                   <div className="flex items-center gap-2 text-gray-700 mb-2">
//                     <FaCheckCircle className="text-green-600" />
//                     <span>{sub.examCount} exams included</span>
//                   </div>

//                   {isCurrent &&
//                     currentDates.start &&
//                     currentDates.end && (
//                       <div className="mt-4 p-3 bg-white border border-blue-300 rounded-lg text-center">
//                         <p className="text-sm md:text-base font-semibold text-blue-900">
//                           {format(
//                             new Date(currentDates.start),
//                             "dd MMM yyyy, hh:mm a"
//                           )}{" "}
//                           –{" "}
//                           {format(
//                             new Date(currentDates.end),
//                             "dd MMM yyyy, hh:mm a"
//                           )}
//                         </p>
//                       </div>
//                     )}
//                 </div>

//                 <div className="mt-6">
//                   {isCurrent ? (
//                     <Button
//                       label="Current subscription"
//                       disabled
//                       className="w-full bg-gray-400 text-white py-2 px-4 rounded-lg shadow-md cursor-not-allowed text-sm md:text-base"
//                     />
//                   ) : (
//                     <Button
//                       label="Subscribe"
//                       onClick={() => handlePurchase(sub.id, sub.name)}
//                       className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg shadow-md text-sm md:text-base"
//                     />
//                   )}
//                 </div>
//               </div>
//             );
//           })}
//         </div>

//         <div className="mt-10 bg-white border border-gray-200 p-5 rounded-md shadow-sm text-sm md:text-base">
//           <h3 className="text-base md:text-lg font-semibold text-gray-900 mb-1">
//             Important information
//           </h3>
//           <p className="text-gray-700">
//             If you purchase a new subscription, your current subscription will
//             lapse automatically. The new subscription&apos;s start and end dates
//             will be set accordingly.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   if (userSubscriptionStatus === 1) {
//     return (
//       <div className="flex flex-col min-h-screen bg-gray-50 py-8 px-4">
//         <div className="max-w-2xl mx-auto bg-white border border-red-200 rounded-xl p-6 shadow-sm mb-4">
//           <h2 className="text-lg font-semibold text-gray-900 mb-4">
//             Your subscription is over, please select new subscription
//           </h2>
//           <div className="flex justify-center mb-4">
//             <button
//               onClick={handleLogout}
//               className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white font-medium py-2.5 px-6 rounded-lg shadow-md transition-all duration-200 hover:shadow-lg transform hover:-translate-y-0.5 text-sm md:text-base whitespace-nowrap"
//             >
//               <FaSignOutAlt className="text-sm" />
//               Logout
//             </button>
//           </div>

//           {/* NEW INFO NOTE WHEN STUDENT ALREADY EXISTS */}
//           {studentExists && (
//             <div className="mt-2 bg-blue-50 border border-blue-200 text-blue-900 text-sm md:text-base rounded-md px-4 py-3">
//               The student is already registered under institute(s). Please
//               select a subscription tier to proceed with a personal
//               subscription.
//             </div>
//           )}
//         </div>

//         <h1 className="text-xl font-semibold mb-6 text-gray-800">
//           Student Subscriptions
//         </h1>

//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-sm md:text-base">
//           {subscriptions.map((sub) => (
//             <div
//               key={sub.id}
//               className="relative rounded-2xl shadow-lg border p-6 flex flex-col justify-between transition-transform transform hover:scale-105 h-[330px] bg-gray-50 border-gray-200"
//             >
//               <div>
//                 <div className="flex items-center justify-between mb-4">
//                   <h2 className="text-lg font-semibold text-gray-800">
//                     {sub.name}
//                   </h2>
//                   {sub.is_free ? (
//                     <FaGift className="text-gray-600 text-xl" />
//                   ) : (
//                     <FaCrown className="text-yellow-500 text-xl" />
//                   )}
//                 </div>

//                 <p className="text-2xl font-extrabold text-gray-900 mb-2">
//                   {sub.is_free ? "₹ 0" : `₹${sub.price}`}
//                 </p>

//                 <p className="text-gray-600 mb-2">
//                   <span className="font-medium">Duration </span>
//                   <span className="font-semibold">
//                     {sub.duration} days
//                   </span>
//                 </p>

//                 <div className="flex items-center gap-2 text-gray-700 mb-2">
//                   <FaCheckCircle className="text-green-600" />
//                   <span>{sub.examCount} exams included</span>
//                 </div>
//               </div>

//               <Button
//                 label="Subscribe"
//                 onClick={() => handlePurchase(sub.id, sub.name)}
//                 className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg shadow-md mt-auto text-sm md:text-base"
//               />
//             </div>
//           ))}
//         </div>

//         <div className="mt-10 bg-white border border-gray-200 p-5 rounded-md shadow-sm text-sm md:text-base">
//           <h3 className="text-base md:text-lg font-semibold text-gray-900 mb-1">
//             Important information
//           </h3>
//           <p className="text-gray-700">
//             If you purchase a new subscription, your current subscription will
//             lapse automatically.
//           </p>
//         </div>
//       </div>
//     );
//   }

//   if (pageStatus.type === "loading") {
//     return (
//       <div className="flex justify-center items-center h-64 text-gray-600 text-sm md:text-base">
//         Checking registration status...
//       </div>
//     );
//   }

//   if (pageStatus.type === "error") {
//     return (
//       <div className="flex flex-col min-h-screen bg-gray-50 py-8 px-4">
//         <div className="max-w-2xl mx-auto bg-white border border-red-200 rounded-xl p-6 shadow-sm">
//           <h2 className="text-lg font-semibold text-gray-900 mb-2">
//             Cannot proceed
//           </h2>
//           <p className="text-sm md:text-base text-gray-700 mb-6">
//             {pageStatus.message}
//           </p>
//           <div className="flex flex-col sm:flex-row gap-3">
//             <Button
//               label="Go to Login"
//               onClick={() => navigate("/login")}
//               className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2 px-4 rounded-lg font-medium transition-colors text-sm md:text-base"
//             />
//             <Button
//               label="Go to Registrations"
//               onClick={() => navigate("/student-registration")}
//               className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg font-medium transition-colors text-sm md:text-base"
//             />
//           </div>
//         </div>
//       </div>
//     );
//   }

//   if (loading) {
//     return (
//       <div className="flex justify-center items-center h-64 text-gray-600 text-sm md:text-base">
//         Loading subscriptions...
//       </div>
//     );
//   }

//   return (
//     <div className="flex flex-col min-h-screen bg-gray-50 py-8 px-4">
//       <h1 className="text-xl font-semibold mb-4 text-gray-800">
//         Student Subscriptions
//       </h1>

//       {/* NEW INFO NOTE WHEN STUDENT ALREADY EXISTS */}
//       {studentExists && (
//         <div className="mb-6 max-w-2xl bg-blue-50 border border-blue-200 text-blue-900 text-sm md:text-base rounded-md px-4 py-3">
//           The student is already registered under institute(s). Please select a
//           subscription tier to proceed with a personal subscription.
//         </div>
//       )}

//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-sm md:text-base">
//         {subscriptions.map((sub) => {
//           const isCurrent = currentSubId === sub.id;
//           return (
//             <div
//               key={sub.id}
//               className={`relative rounded-2xl shadow-lg border p-6 flex flex-col justify-between transition-transform transform hover:scale-105 h-[330px] bg-gray-50 border-gray-200 ${
//                 isCurrent ? "ring-2 ring-blue-500" : ""
//               }`}
//             >
//               {isCurrent && (
//                 <span className="absolute top-[-10px] right-[-10px] bg-blue-600 text-white text-xs md:text-sm font-semibold px-3 py-1 rounded-full shadow-md">
//                   Active
//                 </span>
//               )}

//               <div>
//                 <div className="flex items-center justify-between mb-4">
//                   <h2 className="text-lg font-semibold text-gray-800">
//                     {sub.name}
//                   </h2>
//                   {sub.is_free ? (
//                     <FaGift className="text-gray-600 text-xl" />
//                   ) : (
//                     <FaCrown className="text-yellow-500 text-xl" />
//                   )}
//                 </div>

//                 <p className="text-2xl font-extrabold text-gray-900 mb-2">
//                   {sub.is_free ? "₹ 0" : `₹${sub.price}`}
//                 </p>

//                 <p className="text-gray-600 mb-2">
//                   <span className="font-medium">Duration </span>
//                   <span className="font-semibold">
//                     {sub.duration} days
//                   </span>
//                 </p>

//                 {/* <div className="flex items-center gap-2 text-gray-700 mb-2">
//                   <FaCheckCircle className="text-green-600" />
//                   <span>{sub.examCount} exams included</span>
//                 </div> */}

//                 {isCurrent &&
//                   currentDates.start &&
//                   currentDates.end && (
//                     <div className="mt-4 p-3 bg-white border border-blue-300 rounded-lg text-center">
//                       <p className="text-sm md:text-base font-semibold text-blue-900">
//                         {format(
//                           new Date(currentDates.start),
//                           "dd MMM yyyy, hh:mm a"
//                         )}{" "}
//                         –{" "}
//                         {format(
//                           new Date(currentDates.end),
//                           "dd MMM yyyy, hh:mm a"
//                         )}
//                       </p>
//                     </div>
//                   )}
//               </div>

//               <div className="mt-6">
//                 {isCurrent ? (
//                   <Button
//                     label="Current subscription"
//                     disabled
//                     className="w-full bg-gray-400 text-white py-2 px-4 rounded-lg shadow-md cursor-not-allowed text-sm md:text-base"
//                   />
//                 ) : (
//                   <Button
//                     label={currentSubId ? "Upgrade" : "Subscribe"}
//                     onClick={() => handlePurchase(sub.id, sub.name)}
//                     className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg shadow-md text-sm md:text-base"
//                   />
//                 )}
//               </div>
//             </div>
//           );
//         })}
//       </div>

//       <div className="mt-10 bg-white border border-gray-200 p-5 rounded-md shadow-sm text-sm md:text-base">
//         <h3 className="text-base md:text-lg font-semibold text-gray-900 mb-1">
//           Important information
//         </h3>
//         <p className="text-gray-700">
//           If you purchase a new subscription, your current subscription will
//           lapse automatically. The new subscription&apos;s start and end dates
//           will be set accordingly.
//         </p>
//       </div>
//     </div>
//   );
// };

// export default StudentSubscriptionsWithoutLogin;

//------------------------------------------------------------------

import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import {
  getAllSubscriptions,
  upgradeSubscription,
} from "../../../api/subscriptions/subscriptionApi";
import { getSubscriptionStatus } from "../../../api/retail-user/retailUserApi";
import Button from "../../../components/Button";
import {
  FaCrown,
  FaGift,
  FaCheckCircle,
  FaSignOutAlt,
  FaExclamationTriangle,
  FaInfoCircle,
} from "react-icons/fa";
import Swal from "sweetalert2";
import { format } from "date-fns";
import { clearToken } from "../../../redux/reducer/userReducer";
import { useDispatch } from "react-redux";

/* ─────────────────────────────────────────────────────────────
   Inline styles — no extra fonts, inherits whatever the app uses
───────────────────────────────────────────────────────────────*/
const s = {
  page: {
    minHeight: "100vh",
    background: "#f8f9fb",
    padding: "2.5rem 1rem",
    boxSizing: "border-box",
  },
  inner: {
    maxWidth: 960,
    margin: "0 auto",
  },

  /* ── Alert banners ── */
  banner: (color) => ({
    display: "flex",
    alignItems: "flex-start",
    gap: 14,
    background: color === "yellow" ? "#fffbeb" : color === "red" ? "#fef2f2" : "#eff6ff",
    border: `1px solid ${color === "yellow" ? "#fcd34d" : color === "red" ? "#fca5a5" : "#bfdbfe"}`,
    borderRadius: 14,
    padding: "1.25rem 1.5rem",
    marginBottom: "1.75rem",
  }),
  bannerIcon: (color) => ({
    flexShrink: 0,
    width: 38,
    height: 38,
    borderRadius: "50%",
    background: color === "yellow" ? "#fef3c7" : color === "red" ? "#fee2e2" : "#dbeafe",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: 16,
    color: color === "yellow" ? "#b45309" : color === "red" ? "#b91c1c" : "#1d4ed8",
    marginTop: 2,
  }),
  bannerBody: { flex: 1 },
  bannerTitle: {
    margin: "0 0 4px",
    fontSize: 15,
    fontWeight: 600,
    color: "#111827",
    lineHeight: 1.4,
  },
  bannerText: {
    margin: 0,
    fontSize: 14,
    color: "#374151",
    lineHeight: 1.6,
  },

  /* ── Info note ── */
  infoNote: {
    display: "flex",
    alignItems: "flex-start",
    gap: 10,
    background: "#eff6ff",
    border: "1px solid #bfdbfe",
    borderRadius: 10,
    padding: "0.75rem 1rem",
    marginTop: "0.75rem",
    fontSize: 14,
    color: "#1e40af",
    lineHeight: 1.5,
  },
  infoNoteIcon: { flexShrink: 0, marginTop: 2, fontSize: 14 },

  /* ── Logout button ── */
  logoutBtn: {
    display: "inline-flex",
    alignItems: "center",
    gap: 8,
    background: "#ef4444",
    color: "#fff",
    border: "none",
    borderRadius: 9,
    padding: "0.55rem 1.25rem",
    fontSize: 14,
    fontWeight: 500,
    cursor: "pointer",
    transition: "background 0.15s",
    whiteSpace: "nowrap",
  },

  /* ── Section header ── */
  sectionHeader: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 12,
    marginBottom: "1.5rem",
  },
  sectionTitle: {
    margin: 0,
    fontSize: 20,
    fontWeight: 700,
    color: "#111827",
    letterSpacing: "-0.3px",
  },

  /* ── Grid ── */
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))",
    gap: 20,
    marginBottom: "2rem",
  },

  /* ── Subscription card ── */
  card: (isCurrent) => ({
    position: "relative",
    background: "#ffffff",
    border: `1.5px solid ${isCurrent ? "#3b82f6" : "#e5e7eb"}`,
    borderRadius: 16,
    padding: "1.5rem",
    display: "flex",
    flexDirection: "column",
    boxShadow: isCurrent
      ? "0 0 0 4px rgba(59,130,246,0.08)"
      : "0 1px 4px rgba(0,0,0,0.05)",
    transition: "transform 0.15s, box-shadow 0.15s",
    overflow: "hidden",
  }),
  activeBadge: {
    position: "absolute",
    top: 14,
    right: 14,
    background: "#3b82f6",
    color: "#fff",
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: "0.5px",
    textTransform: "uppercase",
    padding: "3px 10px",
    borderRadius: 999,
  },
  cardTop: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: "0.75rem",
  },
  cardName: {
    margin: 0,
    fontSize: 16,
    fontWeight: 600,
    color: "#111827",
    paddingRight: 8,
  },
  cardIcon: (isFree) => ({
    fontSize: 20,
    color: isFree ? "#6b7280" : "#f59e0b",
    flexShrink: 0,
    marginTop: 2,
  }),
  cardPrice: {
    margin: "0 0 4px",
    fontSize: 28,
    fontWeight: 800,
    color: "#111827",
    letterSpacing: "-0.5px",
  },
  cardDuration: {
    margin: "0 0 10px",
    fontSize: 13,
    color: "#6b7280",
  },
  cardFeature: {
    display: "flex",
    alignItems: "center",
    gap: 7,
    fontSize: 13,
    color: "#374151",
    marginBottom: 4,
  },
  featureIcon: { color: "#22c55e", fontSize: 13, flexShrink: 0 },
  datePill: {
    marginTop: 10,
    background: "#eff6ff",
    border: "1px solid #bfdbfe",
    borderRadius: 8,
    padding: "0.5rem 0.75rem",
    fontSize: 12,
    color: "#1d4ed8",
    fontWeight: 500,
    textAlign: "center",
    lineHeight: 1.5,
  },
  cardDivider: {
    height: 1,
    background: "#f3f4f6",
    margin: "1rem 0",
  },

  /* ── Subscribe button ── */
  subscribeBtn: (disabled) => ({
    width: "100%",
    padding: "0.6rem 1rem",
    borderRadius: 9,
    fontSize: 14,
    fontWeight: 600,
    border: "none",
    cursor: disabled ? "not-allowed" : "pointer",
    background: disabled ? "#e5e7eb" : "#3b82f6",
    color: disabled ? "#9ca3af" : "#fff",
    transition: "background 0.15s",
  }),

  /* ── Footer note ── */
  footerNote: {
    background: "#fff",
    border: "1px solid #e5e7eb",
    borderRadius: 12,
    padding: "1.25rem 1.5rem",
    marginTop: "0.5rem",
  },
  footerNoteTitle: {
    margin: "0 0 6px",
    fontSize: 14,
    fontWeight: 600,
    color: "#111827",
  },
  footerNoteText: {
    margin: 0,
    fontSize: 13,
    color: "#6b7280",
    lineHeight: 1.6,
  },

  /* ── Error / loading states ── */
  center: {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    minHeight: 200,
    fontSize: 14,
    color: "#6b7280",
  },
  errorCard: {
    maxWidth: 520,
    margin: "0 auto",
    background: "#fff",
    border: "1px solid #fca5a5",
    borderRadius: 14,
    padding: "1.75rem",
  },
  errorTitle: { margin: "0 0 8px", fontSize: 17, fontWeight: 700, color: "#111827" },
  errorText: { margin: "0 0 1.25rem", fontSize: 14, color: "#374151", lineHeight: 1.6 },
  actionRow: { display: "flex", gap: 10, flexWrap: "wrap" },
  actionBtn: (primary) => ({
    flex: 1,
    minWidth: 120,
    padding: "0.6rem 1rem",
    borderRadius: 9,
    fontSize: 14,
    fontWeight: 600,
    border: "none",
    cursor: "pointer",
    background: primary ? "#ef4444" : "#3b82f6",
    color: "#fff",
    transition: "opacity 0.15s",
  }),

  /* ── Stale session card ── */
  staleCard: {
    maxWidth: 520,
    margin: "0 auto",
    background: "#fff",
    border: "1px solid #fcd34d",
    borderRadius: 14,
    padding: "1.75rem",
  },
};

/* ─────────────────────────────────────────────────────────────
   Small reusable pieces
───────────────────────────────────────────────────────────────*/
const InfoNote = ({ text }) => (
  <div style={s.infoNote}>
    <FaInfoCircle style={s.infoNoteIcon} />
    <span>{text}</span>
  </div>
);

const LogoutButton = ({ onClick }) => (
  <button style={s.logoutBtn} onClick={onClick}>
    <FaSignOutAlt style={{ fontSize: 13 }} />
    Logout
  </button>
);

const SubscriptionCard = ({ sub, isCurrent, currentDates, onPurchase, currentSubId }) => (
  <div style={s.card(isCurrent)}>
    {isCurrent && <span style={s.activeBadge}>Active</span>}

    <div style={s.cardTop}>
      <h2 style={s.cardName}>{sub.name}</h2>
      {sub.is_free
        ? <FaGift style={s.cardIcon(true)} />
        : <FaCrown style={s.cardIcon(false)} />}
    </div>

    <p style={s.cardPrice}>{sub.is_free ? "₹ 0" : `₹${sub.price}`}</p>
    <p style={s.cardDuration}>{sub.duration} days</p>

    <div style={s.cardFeature}>
      <FaCheckCircle style={s.featureIcon} />
      <span>{sub.examCount} exams included</span>
    </div>

    {isCurrent && currentDates.start && currentDates.end && (
      <div style={s.datePill}>
        {format(new Date(currentDates.start), "dd MMM yyyy, hh:mm a")}
        {" – "}
        {format(new Date(currentDates.end), "dd MMM yyyy, hh:mm a")}
      </div>
    )}

    <div style={s.cardDivider} />

    <button
      style={s.subscribeBtn(isCurrent)}
      disabled={isCurrent}
      onClick={isCurrent ? undefined : () => onPurchase(sub.id, sub.name)}
    >
      {isCurrent ? "Current plan" : currentSubId ? "Upgrade" : "Subscribe"}
    </button>
  </div>
);

const FooterNote = ({ showUpgradeNote }) => (
  <div style={s.footerNote}>
    <p style={s.footerNoteTitle}>Important information</p>
    <p style={s.footerNoteText}>
      If you purchase a new subscription, your current subscription will lapse automatically.
      {showUpgradeNote && " The new subscription's start and end dates will be set accordingly."}
    </p>
  </div>
);

/* ─────────────────────────────────────────────────────────────
   Main component — all original logic preserved exactly
───────────────────────────────────────────────────────────────*/
const StudentSubscriptionsWithoutLogin = () => {
  const [subscriptions, setSubscriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentSubId, setCurrentSubId] = useState(null);
  const [currentDates, setCurrentDates] = useState({ start: null, end: null });
  const [pageStatus, setPageStatus] = useState({ type: "loading" });
  const [userSubscriptionStatus, setUserSubscriptionStatus] = useState(null);
  const [hasStaleSession, setHasStaleSession] = useState(false);

  const [searchParams] = useSearchParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const encryptedStudentId = searchParams.get("student_id");

  const studentExistsParam = searchParams.get("student_exists");
  const studentExists =
    typeof studentExistsParam === "string" &&
    studentExistsParam.toLowerCase() === "true";

  const updateSubscriptionStatus = (status = 2) => {
    try {
      const userDetails = localStorage.getItem("userData");
      if (!userDetails) return;
      const parsedUserData = JSON.parse(userDetails);
      const institutes = parsedUserData.institutes || [];
      const personalInstituteIndex = institutes.findIndex(
        (inst) => inst.is_personal_subscription === 1
      );
      if (personalInstituteIndex !== -1) {
        const updatedInstitutes = institutes.map((inst, index) =>
          index === personalInstituteIndex
            ? { ...inst, subscription_status: status }
            : inst
        );
        localStorage.setItem(
          "userData",
          JSON.stringify({ ...parsedUserData, institutes: updatedInstitutes })
        );
        return true;
      }
      return false;
    } catch (error) {
      console.error("💥 Error updating subscription status:", error);
      return false;
    }
  };

  const checkLocalStorageSubscription = () => {
    try {
      const userDetails = localStorage.getItem("userData");
      if (!userDetails) { setUserSubscriptionStatus(null); return null; }
      const parsedUserData = JSON.parse(userDetails);
      const institutes = parsedUserData?.institutes || [];
      const hasPersonalSubscription = institutes.some(
        (inst) => inst.is_personal_subscription === 1
      );
      if (hasPersonalSubscription) {
        const personalSub = institutes.find(
          (inst) => inst.is_personal_subscription === 1
        );
        const subscriptionStatus = personalSub?.subscription_status;
        setUserSubscriptionStatus(subscriptionStatus);
        return subscriptionStatus;
      }
      setUserSubscriptionStatus(0);
      return 0;
    } catch (error) {
      console.error("💥 Error parsing localStorage:", error);
      setUserSubscriptionStatus(null);
      return null;
    }
  };

  const checkStaleSessionFromDates = () => {
    try {
      const userDetails = localStorage.getItem("userData");
      if (!userDetails) return false;
      const parsedUserData = JSON.parse(userDetails);
      const startDateRaw = parsedUserData?.start_date;
      const endDateRaw = parsedUserData?.end_date;
      if (!startDateRaw || !endDateRaw) return true;
      const startDate = new Date(startDateRaw);
      const endDate = new Date(endDateRaw);
      const now = new Date();
      if (isNaN(startDate.getTime()) || isNaN(endDate.getTime())) return true;
      if (now < startDate || now > endDate) return true;
      setCurrentDates({ start: startDateRaw, end: endDateRaw });
      return false;
    } catch (error) {
      console.error("💥 Error in checkStaleSessionFromDates:", error);
      return true;
    }
  };

  const handleLogout = () => {
    Swal.fire({
      title: "Are you sure?",
      text: "You will be logged out and redirected to login page.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Yes, Logout",
      cancelButtonText: "Cancel",
    }).then((result) => {
      if (result.isConfirmed) {
        localStorage.removeItem("userData");
        setUserSubscriptionStatus(null);
        setHasStaleSession(false);
        dispatch(clearToken());
        Swal.fire("Logged out successfully!", "", "success");
        navigate("/login");
      }
    });
  };

  useEffect(() => {
    const initPage = async () => {
      const localStatus = checkLocalStorageSubscription();
      const userDetails = localStorage.getItem("userData");
      let parsedUserData = null;
      if (userDetails) parsedUserData = JSON.parse(userDetails);

      const start_date = parsedUserData?.start_date ? new Date(parsedUserData.start_date) : null;
      const end_date = parsedUserData?.end_date ? new Date(parsedUserData.end_date) : null;
      const today = new Date();

      if (localStatus === 2) {
        const isStale =
          !start_date || !end_date ||
          isNaN(start_date.getTime()) || isNaN(end_date.getTime()) ||
          today < start_date || today > end_date;

        if (isStale) {
          setHasStaleSession(true);
          setLoading(false);
          setPageStatus({ type: "ready" });
          return;
        }
        navigate("/student/dashboard", { replace: true });
        return;
      }

      setLoading(false);

      if (!encryptedStudentId) {
        setPageStatus({ type: "error", message: "User ID missing in URL." });
        return;
      }

      try {
        const statusRes = await getSubscriptionStatus(encryptedStudentId);
        if (!statusRes?.success) {
          setPageStatus({
            type: "error",
            message: statusRes?.message || "You cannot proceed to subscription selection at this time.",
          });
        }
        setPageStatus({ type: "ready" });
        const subRes = await getAllSubscriptions();
        if (subRes.success) {
          setSubscriptions(subRes.data);
        } else {
          setPageStatus({ type: "error", message: subRes?.message || "Failed to load subscriptions." });
        }
      } catch (error) {
        console.error("❌ API error:", error);
        setPageStatus({
          type: "error",
          message: error?.message || "An error occurred while checking registration status.",
        });
      }
    };

    initPage();
  }, [encryptedStudentId, navigate]);

  const handlePurchase = async (subId, subName) => {
    const studentId =
      encryptedStudentId ||
      JSON.parse(localStorage.getItem("userData"))?.user_id;

    if (!studentId) {
      Swal.fire("Error", "User ID missing. Please login first.", "error");
      navigate("/login");
      return;
    }

    try {
      const res = await upgradeSubscription({ subscription_id: subId, student_id: studentId });
      if (res.success) {
        const updated = updateLocalStorageWithResponse(res);
        Swal.fire("Success!", `${subName} subscription purchased successfully!`, "success");
        setTimeout(() => {
          const userData = localStorage.getItem("userData");
          if (userData && updated) navigate("/student/dashboard");
          else navigate("/login");
        }, 1500);
      } else {
        Swal.fire("Error", res.message || "Something went wrong.", "error");
      }
    } catch (error) {
      console.error("💥 Subscription purchase error:", error);
      Swal.fire("Error", "Failed to process subscription.", "error");
    }
  };

  const updateLocalStorageWithResponse = (response) => {
    try {
      const userDetails = localStorage.getItem("userData");
      if (!userDetails) return false;
      const parsedUserData = JSON.parse(userDetails);
      const institutes = parsedUserData.institutes || [];
      const personalInstituteIndex = institutes.findIndex(
        (inst) => inst.is_personal_subscription === 1
      );
      if (personalInstituteIndex === -1) return false;
      const updatedInstitutes = institutes.map((inst, index) => {
        if (index === personalInstituteIndex) {
          return {
            ...inst,
            subscription_status: 2,
            start_date: response.transaction.start_date,
            end_date: response.transaction.end_date,
            transaction_id: response.transaction.transaction_id,
            subscription_id: response.transaction.subscription_id,
          };
        }
        return inst;
      });
      const updatedUserData = {
        ...parsedUserData,
        start_date: response.transaction.start_date,
        end_date: response.transaction.end_date,
        subscription_id: response.transaction.subscription_id,
        institutes: updatedInstitutes,
      };
      localStorage.setItem("userData", JSON.stringify(updatedUserData));
      return true;
    } catch (error) {
      console.error("💥 Error updating localStorage:", error);
      return false;
    }
  };

  /* ─── Loading / Error states ─── */
  if (pageStatus.type === "loading") {
    return (
      <div style={s.center}>Checking registration status…</div>
    );
  }

  if (loading) {
    return <div style={s.center}>Loading subscriptions…</div>;
  }

  if (pageStatus.type === "error") {
    return (
      <div style={s.page}>
        <div style={s.errorCard}>
          <p style={s.errorTitle}>Cannot proceed</p>
          <p style={s.errorText}>{pageStatus.message}</p>
          <div style={s.actionRow}>
            <button style={s.actionBtn(true)} onClick={() => navigate("/login")}>
              Go to Login
            </button>
            <button style={s.actionBtn(false)} onClick={() => navigate("/student-registration")}>
              Go to Registrations
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ─── Stale session ─── */
  if (userSubscriptionStatus === 2 && hasStaleSession) {
    return (
      <div style={s.page}>
        <div style={s.staleCard}>
          <div style={{ display: "flex", alignItems: "flex-start", gap: 14, marginBottom: "1rem" }}>
            <div style={s.bannerIcon("yellow")}>
              <FaExclamationTriangle />
            </div>
            <div>
              <p style={s.bannerTitle}>Session issue detected</p>
              <p style={s.bannerText}>
                Your subscription data in this browser looks outdated or inconsistent. This can
                happen after a long session, a device switch, or a recent subscription change.
              </p>
            </div>
          </div>

          <p style={{ fontSize: 14, color: "#374151", lineHeight: 1.6, marginBottom: "1rem" }}>
            Please log out and sign in again so we can refresh your details.
          </p>

          <div style={s.infoNote}>
            <FaCheckCircle style={{ ...s.infoNoteIcon, color: "#16a34a" }} />
            <span>Your purchased subscription (if any) is safe on our servers.</span>
          </div>

          <div style={{ display: "flex", justifyContent: "flex-start", marginTop: "1.25rem" }}>
            <button
              onClick={handleLogout}
              style={{ ...s.logoutBtn, gap: 8 }}
            >
              <FaSignOutAlt style={{ fontSize: 13 }} />
              Logout and sign in again
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ─── Status 0 — needs subscription ─── */
  if (userSubscriptionStatus === 0) {
    return (
      <div style={s.page}>
        <div style={s.inner}>
          <div style={s.banner("blue")}>
            <div style={s.bannerIcon("blue")}>
              <FaInfoCircle />
            </div>
            <div style={s.bannerBody}>
              <p style={s.bannerTitle}>
                Oops! It seems you have opted for personal subscription but did not complete the process!
              </p>
              <p style={s.bannerText}>
                Before accessing our content, you need to select a subscription plan below.
              </p>
              {studentExists && (
                <InfoNote text="The student is already registered under institute(s). Please select a subscription tier to proceed with a personal subscription." />
              )}
            </div>
          </div>

          <div style={s.sectionHeader}>
            <h1 style={s.sectionTitle}>Choose a plan</h1>
            <LogoutButton onClick={handleLogout} />
          </div>

          <div style={s.grid}>
            {subscriptions.map((sub) => {
              const isCurrent = currentSubId === sub.id;
              return (
                <SubscriptionCard
                  key={sub.id}
                  sub={sub}
                  isCurrent={isCurrent}
                  currentDates={currentDates}
                  onPurchase={handlePurchase}
                  currentSubId={currentSubId}
                />
              );
            })}
          </div>

          <FooterNote showUpgradeNote />
        </div>
      </div>
    );
  }

  /* ─── Status 1 — subscription expired ─── */
  if (userSubscriptionStatus === 1) {
    return (
      <div style={s.page}>
        <div style={s.inner}>
          <div style={s.banner("red")}>
            <div style={s.bannerIcon("red")}>
              <FaExclamationTriangle />
            </div>
            <div style={s.bannerBody}>
              <p style={s.bannerTitle}>Your subscription has expired</p>
              <p style={s.bannerText}>
                Please select a new plan to continue accessing our content.
              </p>
              {studentExists && (
                <InfoNote text="The student is already registered under institute(s). Please select a subscription tier to proceed with a personal subscription." />
              )}
            </div>
          </div>

          <div style={s.sectionHeader}>
            <h1 style={s.sectionTitle}>Renew your plan</h1>
            <LogoutButton onClick={handleLogout} />
          </div>

          <div style={s.grid}>
            {subscriptions.map((sub) => (
              <SubscriptionCard
                key={sub.id}
                sub={sub}
                isCurrent={false}
                currentDates={currentDates}
                onPurchase={handlePurchase}
                currentSubId={null}
              />
            ))}
          </div>

          <FooterNote showUpgradeNote={false} />
        </div>
      </div>
    );
  }

  /* ─── Default — not logged in / fresh visit ─── */
  return (
    <div style={s.page}>
      <div style={s.inner}>
        {studentExists && (
          <div style={{ marginBottom: "1.5rem" }}>
            <InfoNote text="The student is already registered under institute(s). Please select a subscription tier to proceed with a personal subscription." />
          </div>
        )}

        <div style={s.sectionHeader}>
          <h1 style={s.sectionTitle}>Student subscriptions</h1>
        </div>

        <div style={s.grid}>
          {subscriptions.map((sub) => {
            const isCurrent = currentSubId === sub.id;
            return (
              <SubscriptionCard
                key={sub.id}
                sub={sub}
                isCurrent={isCurrent}
                currentDates={currentDates}
                onPurchase={handlePurchase}
                currentSubId={currentSubId}
              />
            );
          })}
        </div>

        <FooterNote showUpgradeNote />
      </div>
    </div>
  );
};

export default StudentSubscriptionsWithoutLogin;