// import React, { useEffect, useState } from 'react';
// import MenuSidebar from './MenuSidebar';
// import Header from './Header';
// import { useCodingLanguages } from '../context/CodingLanguageContext';
// import Spinner from './Spinner';
// import { useDispatch, useSelector } from 'react-redux';
// import { useNavigate } from 'react-router-dom';
// import { hasInstituteAffiliation, isSubscriptionActive } from '../utils/institute';
// import { toast } from 'react-toastify';

// function RootLayout({ title, children }) {
//   const dispatch = useDispatch();
//   const { userData, userToken } = useSelector((state) => state.auth);
//   const { institutes, selectedInstituteId } = userData || {};
//   const role = JSON.parse(localStorage.getItem("userData"))?.role;
//   const { languages, loading } = useCodingLanguages();

//   const navigate = useNavigate()

//   // Load initial state from localStorage
//   const [isCollapsed, setIsCollapsed] = useState(() => {
//     const stored = localStorage.getItem('sidebarCollapsed');
//     return stored === 'true'; // will be true if "true", else false
//   });


//   // Sync state to localStorage on change
//   useEffect(() => {
//     localStorage.setItem('sidebarCollapsed', isCollapsed);
//   }, [isCollapsed]);

//   useEffect(() => {
//     if (parseInt(role) === 1) {
//       const noInstitute = !hasInstituteAffiliation();
//       const noActiveSub = !isSubscriptionActive();

//       if (noInstitute && noActiveSub) {
//         console.log("no institute is ", noInstitute)
//         // throw new Error("No institute affiliation and subscription expired");
//         // localStorage.removeItem("userData");
//         // localStorage.removeItem("access_token");
//         // localStorage.removeItem("role");

//         toast.error(
//           "You are not affiliated with any institution and your subscription has expired.Redirecting..."
//         );

//         let userDetails = JSON.parse(localStorage.getItem("userData"));
//         let studentId = userDetails?.user_id;
//         // hard redirect
//         setTimeout(()=> window.location.href = `/student-subscriptions-new?student_id=${studentId}`, 1000)

//       }
//     }
//   }, [role]);


//   return (
//     <div className="relative flex">
//       {/* Sidebar */}
//       <div
//         className={`fixed top-0 left-0 bottom-0 z-10 bg-gray-800 shadow-lg transition-all duration-300
//           ${isCollapsed ? 'w-18' : 'w-64'}
//         `}
//       >
//         <MenuSidebar isCollapsed={isCollapsed} setIsCollapsed={setIsCollapsed} />
//       </div>

//       {/* Main Content */}
//       <div
//         className={`transition-all duration-300 flex-1
//           ${isCollapsed ? 'ml-16' : 'ml-64'}
//         `}
//       >
//         {/* Header */}
//         <div
//           className={`fixed top-0 right-0 z-20 bg-white border-b border-gray-200 shadow-md flex items-center justify-between h-16
//             ${isCollapsed ? 'left-20' : 'left-64'}
//           `}
//         >
//           <Header title={title} />
//         </div>

//         {/* Content Area */}
//         <div className="mt-16 h-[calc(100vh-4rem)] p-6">
//           {loading ? (
//             <div className='flex w-full h-[40vh] justify-center items-center'>
//               <Spinner />
//             </div>
//           ) : (
//             children
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

// export default RootLayout;

import React, { useEffect, useState } from "react";
import MenuSidebar from "./MenuSidebar";
import Header from "./Header";
import { useCodingLanguages } from "../context/CodingLanguageContext";
import Spinner from "./Spinner";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  hasInstituteAffiliation,
  isSubscriptionActive,
} from "../utils/institute";
import { toast } from "react-toastify";
import { motion, AnimatePresence } from "framer-motion";
import { HiMenuAlt2 } from "react-icons/hi";

function RootLayout({ title, children }) {
  const dispatch = useDispatch();
  const { userData } = useSelector((state) => state.auth);
  const { institutes, selectedInstituteId } = userData || {};
  const role = JSON.parse(localStorage.getItem("userData"))?.role;
  const { languages, loading } = useCodingLanguages();
  const navigate = useNavigate();

  // Desktop collapse state (same behavior as before)
  const [isCollapsed, setIsCollapsed] = useState(() => {
    const stored = localStorage.getItem("sidebarCollapsed");
    return stored === "true";
  });

  // Mobile drawer state
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  // Sync collapse state to localStorage
  useEffect(() => {
    localStorage.setItem("sidebarCollapsed", isCollapsed);
  }, [isCollapsed]);

  // Subscription / institute effect (unchanged)
  useEffect(() => {
    if (parseInt(role) === 1) {
      const noInstitute = !hasInstituteAffiliation();
      const noActiveSub = !isSubscriptionActive();

      // console.log("no institute is ", noInstitute, "no active sub is ", noActiveSub)

      if (noInstitute && noActiveSub) {
        toast.error(
          "You are not affiliated with any institution and your subscription has expired.Redirecting..."
        );

        let userDetails = JSON.parse(localStorage.getItem("userData"));
        let studentId = userDetails?.user_id;

        setTimeout(
          () =>
            (window.location.href = `/student-subscriptions-new?student_id=${studentId}`),
          1000
        );
      }
    }
  }, [role]);

  const sidebarWidthExpanded = 256; // 64 * 4 (w-64)
  const sidebarWidthCollapsed = 72; // approx for w-18 / ml-16

  return (
    <div className="relative flex min-h-screen bg-white">
      {/* DESKTOP SIDEBAR (>= md) */}
      <div
        className={`hidden md:block fixed top-0 left-0 bottom-0 z-10 bg-gray-800 shadow-lg transition-all duration-300 ${isCollapsed ? "w-18" : "w-64"
          }`}
      >
        <MenuSidebar
          isCollapsed={isCollapsed}
          setIsCollapsed={setIsCollapsed}
        />
      </div>

      {/* MOBILE SIDEBAR (drawer, < md) */}
      <AnimatePresence>
        {isMobileSidebarOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              className="fixed inset-0 z-30 bg-black/40 backdrop-blur-sm md:hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileSidebarOpen(false)}
            />
            {/* Drawer */}
            <motion.div
              className="fixed top-0 bottom-0 left-0 z-40 w-64 bg-gray-800 shadow-xl md:hidden"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.25 }}
            >
              <MenuSidebar
                isCollapsed={false} // always expanded on mobile drawer
                setIsCollapsed={() => { }}
              />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* MAIN CONTENT AREA */}
      <div
        className={`transition-all duration-300 flex-1 w-full ${
          // left margin only on desktop since sidebar is fixed there
          isCollapsed ? "md:ml-16" : "md:ml-64"
          }`}
      >
        {/* HEADER */}
        <div
          className={`fixed top-0 right-0 z-20 bg-white border-b border-gray-200 shadow-md flex items-center justify-between h-16 px-4 md:px-6 ${isCollapsed ? "md:left-20" : "md:left-64"
            } left-0`}
        >
          {/* Mobile hamburger */}
          <button
            type="button"
            className="inline-flex items-center justify-center md:hidden mr-3 text-gray-700"
            onClick={() => setIsMobileSidebarOpen(true)}
            aria-label="Open sidebar"
          >
            <HiMenuAlt2 className="h-6 w-6" />
          </button>

          <Header title={title} />
        </div>

        {/* CONTENT AREA */}
        <div className="mt-16 h-[calc(100vh-4rem)] p-4 sm:p-6 overflow-auto">
          {loading ? (
            <div className="flex w-full h-[40vh] justify-center items-center">
              <Spinner />
            </div>
          ) : (
            children
          )}
        </div>
      </div>
    </div>
  );
}

export default RootLayout;
