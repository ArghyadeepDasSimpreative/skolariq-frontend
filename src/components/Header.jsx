// import React from "react";
// import { FaRegBell, FaUserCircle, FaSignOutAlt, FaUniversity } from "react-icons/fa";
// import { Link, useNavigate } from "react-router-dom";
// import { useDispatch, useSelector } from "react-redux";
// import { clearToken, setUserData } from "../redux/reducer/userReducer";
// import userImage from "../assets/user-img.png";
// import arrowIcon from "../assets/arrow-icon.svg";
// import { motion, AnimatePresence } from "framer-motion";
// import Swal from "sweetalert2";
// import { FaChevronDown, FaChevronUp } from "react-icons/fa6";
// import { LuCircleDollarSign } from "react-icons/lu";
// import { VITE_IMG_BASE_URL } from "../config/configuration";
// import { useProfileImage } from "../context/ProfileImageContext";

// const getRoleLabel = (role) => {
//   switch (role) {
//     case "0":
//       return "Admin";
//     case "1":
//       return "Student";
//     case "2":
//       return "Teacher";
//     default:
//       return "User";
//   }
// };

// function Header({ title }) {
//   const dispatch = useDispatch();
//   const navigate = useNavigate();
//   const { role, userData } = useSelector((state) => state.auth);

//   const { profileImage, setProfileImage } = useProfileImage();

//   const handleLogout = () => {
//     dispatch(clearToken());
//     navigate("/login");
//   };

//   const userDataFromStorage = JSON.parse(localStorage.getItem("userData"));
//   const userInstitutes = userDataFromStorage?.institutes || [];

//   const [selectedInstituteId, setSelectedInstituteId] = React.useState(
//     userDataFromStorage?.selectedInstituteId ||
//       (userInstitutes.length > 0 ? userInstitutes[0].child_institute_id : null)
//   );

//   const [assocOpen, setAssocOpen] = React.useState(false);

//   const handleInstituteChange = (instituteId) => {
//     if (instituteId === selectedInstituteId) return;

//     Swal.fire({
//       title: "Switch Institute?",
//       text: "Are you sure you want to switch your association?",
//       icon: "question",
//       showCancelButton: true,
//       confirmButtonText: "Yes, switch",
//       cancelButtonText: "Cancel",
//     }).then((result) => {
//       if (result.isConfirmed) {
//         const updatedUserData = {
//           ...userDataFromStorage,
//           selectedInstituteId: instituteId,
//         };

//         dispatch(setUserData(updatedUserData));
//         localStorage.setItem("userData", JSON.stringify(updatedUserData));
//         setSelectedInstituteId(instituteId);

//         Swal.fire("Switched!", "Your association has been changed.", "success");

//         setTimeout(() => window.location.reload(), 1000);
//       }
//     });
//   };

//   // On first render, read from localStorage and sync with context
//   React.useEffect(() => {
//     if (!profileImage) {
//       const userDataStr = localStorage.getItem("userData");
//       if (userDataStr) {
//         const userData = JSON.parse(userDataStr);
//         if (userData.profile_picture) {
//           setProfileImage(userData.profile_picture);
//         }
//       }
//     }
//   }, [profileImage, setProfileImage]);

//   // Compute image URL
//   const profileImageUrl = profileImage
//     ? `${VITE_IMG_BASE_URL}${profileImage}`
//     : null;

//   // First letter fallback
//   const firstName =
//     userData?.first_name ||
//     userDataFromStorage?.first_name ||
//     userDataFromStorage?.name ||
//     "";
//   const firstLetter = firstName
//     ? firstName.trim().charAt(0).toUpperCase()
//     : "";

//   return (
//     <header className="w-full bg-white flex items-center justify-between px-6">
//       {/* Title */}
//       <h2 className="text-xl font-semibold">{title}</h2>

//       {/* Action Icons */}
//       <ul className="flex items-center gap-6">
//         {/* Bell Icon */}
//         <li>
//           <Link to="#" aria-label="Notifications">
//             <FaRegBell size={24} color="#8280FF" />
//           </Link>
//         </li>

//         {/* Hover Dropdown */}
//         <li className="relative group">
//           <div className="flex items-center gap-2 cursor-pointer">
//             {/* User Avatar: image or first letter */}
//             {profileImageUrl ? (
//               <img
//                 src={profileImageUrl}
//                 alt="User"
//                 className="w-10 h-10 rounded-full object-cover"
//               />
//             ) : firstLetter ? (
//               <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-xl font-semibold text-gray-700">
//                 {firstLetter}
//               </div>
//             ) : (
//               <img
//                 src={userImage}
//                 alt="User"
//                 className="w-10 h-10 rounded-full object-cover"
//               />
//             )}

//             <div className="text-left">
//               <h5 className="text-sm font-semibold">
//                 {userData?.first_name || userDataFromStorage?.first_name}{" "}
//                 {userData?.last_name || userDataFromStorage?.last_name}
//               </h5>
//               <p className="text-xs text-gray-500">{getRoleLabel(role)}</p>
//             </div>
//             <button className="ml-2">
//               <img src={arrowIcon} alt="Arrow" />
//             </button>
//           </div>

//           {/* Dropdown Menu */}
//           <div className="absolute right-0 mt-2 w-56 bg-gray-900 text-gray-100 border border-gray-700 shadow-lg rounded-md opacity-0 invisible group-hover:visible group-hover:opacity-100 transition-all duration-200 z-50">
//             <ul className="py-1">
//               {/* Profile */}
//               <li>
//                 <Link
//                   to={`/${getRoleLabel(role).toLowerCase()}/profile`}
//                   className="flex items-center gap-2 px-4 py-2 text-sm text-gray-200 hover:bg-gray-800 hover:text-white transition-colors"
//                 >
//                   <FaUserCircle /> Profile
//                 </Link>
//               </li>

//               {/* Association Accordion */}
//               {role !== "0" && (
//                 <li>
//                   <button
//                     onClick={() => setAssocOpen((prev) => !prev)}
//                     className="flex items-center justify-between w-full px-4 py-2 text-sm text-gray-200 hover:bg-gray-800 hover:text-white transition-colors"
//                   >
//                     <span className="flex items-center gap-2">
//                       <FaUniversity /> Associations
//                     </span>
//                     <span>
//                       {assocOpen ? <FaChevronUp /> : <FaChevronDown />}
//                     </span>
//                   </button>

//                   <AnimatePresence>
//                     {assocOpen && (
//                       <motion.ul
//                         initial={{ height: 0, opacity: 0 }}
//                         animate={{ height: "auto", opacity: 1 }}
//                         exit={{ height: 0, opacity: 0 }}
//                         transition={{ duration: 0.3 }}
//                         className="overflow-hidden"
//                       >
//                         {userInstitutes.map((inst) => (
//                           <li key={inst.child_institute_id}>
//                             <button
//                               onClick={() =>
//                                 handleInstituteChange(
//                                   inst.child_institute_id
//                                 )
//                               }
//                               className={`block w-full text-left px-8 py-2 text-sm transition-colors cursor-pointer
//                                 ${
//                                   selectedInstituteId ===
//                                   inst.child_institute_id
//                                     ? "bg-blue-600 text-white font-medium"
//                                     : "text-gray-300 hover:bg-gray-800 hover:text-white"
//                                 } ${
//                                 inst.is_personal_subscription
//                                   ? "shimmer-text"
//                                   : ""
//                               }`}
//                             >
//                               {inst.name}
//                             </button>
//                           </li>
//                         ))}
//                       </motion.ul>
//                     )}
//                   </AnimatePresence>
//                 </li>
//               )}

//               <li>
//                 <Link
//                   to={`/${getRoleLabel(role).toLowerCase()}/subscriptions`}
//                   className="cursor-pointer flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-gray-800 hover:text-white transition-colors"
//                 >
//                   <LuCircleDollarSign /> Subscriptions
//                 </Link>
//               </li>

//               {/* Logout */}
//               <li>
//                 <button
//                   onClick={handleLogout}
//                   className="cursor-pointer flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-red-600 hover:text-white transition-colors"
//                 >
//                   <FaSignOutAlt /> Logout
//                 </button>
//               </li>
//             </ul>
//           </div>
//         </li>
//       </ul>
//     </header>
//   );
// }

// export default Header;

import React from "react";
import {
  FaRegBell,
  FaUserCircle,
  FaSignOutAlt,
  FaUniversity,
} from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { clearToken, setUserData } from "../redux/reducer/userReducer";
import userImage from "../assets/user-img.png";
import arrowIcon from "../assets/arrow-icon.svg";
import { motion, AnimatePresence } from "framer-motion";
import { FaChevronDown, FaChevronUp } from "react-icons/fa6";
import { LuCircleDollarSign } from "react-icons/lu";
import { VITE_IMG_BASE_URL } from "../config/configuration";
import { useProfileImage } from "../context/ProfileImageContext";
import Swal from "sweetalert2";

const getRoleLabel = (role) => {
  switch (role) {
    case "0":
      return "Admin";
    case "1":
      return "Student";
    case "2":
      return "Teacher";
    case "3":
      return "Institute-Admin";
    default:
      return "User";
  }
};

function Header({ title }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { role, userData } = useSelector((state) => state.auth);

  const { profileImage, setProfileImage } = useProfileImage();

  const handleLogout = () => {
    dispatch(clearToken());
    navigate("/login");
  };

  const userDataFromStorage = JSON.parse(localStorage.getItem("userData"));
  const userInstitutes = userDataFromStorage?.institutes || [];

  const [selectedInstituteId, setSelectedInstituteId] = React.useState(
    userDataFromStorage?.selectedInstituteId ||
    (userInstitutes.length > 0 ? userInstitutes[0].child_institute_id : null)
  );

  const [assocOpen, setAssocOpen] = React.useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = React.useState(false);

  const handleInstituteChange = (instituteId) => {
    console.log("Attempting to switch to institute ID:", instituteId, " and selecetd institute id is:", selectedInstituteId);
    if (instituteId === selectedInstituteId) {
      return;
    }

    else {
      Swal.fire({
        title: "Switch Institute?",
        text: "Are you sure you want to switch your association?",
        icon: "question",
        showCancelButton: true,
        confirmButtonText: "Yes, switch",
        cancelButtonText: "Cancel",
      }).then((result) => {
        if (result.isConfirmed) {
          const updatedUserData = {
            ...userDataFromStorage,
            selectedInstituteId: instituteId,
          };

          dispatch(setUserData(updatedUserData));
          localStorage.setItem("userData", JSON.stringify(updatedUserData));
          setSelectedInstituteId(instituteId);

          Swal.fire("Switched!", "Your association has been changed.", "success");

          setTimeout(() => window.location.reload(), 1000);
        }
      });
    }
  };

  // Sync profile image from localStorage on first render
  React.useEffect(() => {
    if (!profileImage) {
      const userDataStr = localStorage.getItem("userData");
      if (userDataStr) {
        const storedUserData = JSON.parse(userDataStr);
        if (storedUserData.profile_picture) {
          setProfileImage(storedUserData.profile_picture);
        }
      }
    }
  }, [profileImage, setProfileImage]);

  const profileImageUrl = profileImage
    ? `${VITE_IMG_BASE_URL}${profileImage}`
    : null;

  const firstName =
    userData?.first_name ||
    userDataFromStorage?.first_name ||
    userDataFromStorage?.name ||
    "";
  const firstLetter = firstName
    ? firstName.trim().charAt(0).toUpperCase()
    : "";

  const fullName = `${userData?.first_name || userDataFromStorage?.first_name || ""
    } ${userData?.last_name || userDataFromStorage?.last_name || ""}`.trim();

  return (
    <header className="w-full bg-white flex items-center justify-between px-4 md:px-6">
      {/* Title */}
      <h2 className="text-lg md:text-xl font-semibold truncate">{title}</h2>

      {/* Action Icons */}
      <ul className="flex items-center gap-4 md:gap-6">
        {/* Bell Icon */}
        {/* <li>
          <Link to="#" aria-label="Notifications">
            <FaRegBell size={22} className="text-[#8280FF]" />
          </Link>
        </li> */}

        {/* Profile + Dropdown (click-based) */}
        <li className="relative">
          <button
            type="button"
            onClick={() => setIsProfileMenuOpen((prev) => !prev)}
            className="flex items-center gap-2 cursor-pointer"
          >
            {/* User Avatar: image or first letter */}
            {profileImageUrl ? (
              <img
                src={profileImageUrl}
                alt="User"
                className="w-9 h-9 md:w-10 md:h-10 rounded-full object-cover"
              />
            ) : firstLetter ? (
              <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-gray-200 flex items-center justify-center text-base md:text-xl font-semibold text-gray-700">
                {firstLetter}
              </div>
            ) : (
              <img
                src={userImage}
                alt="User"
                className="w-9 h-9 md:w-10 md:h-10 rounded-full object-cover"
              />
            )}

            <div className="text-left hidden sm:block">
              <h5 className="text-xs md:text-sm font-semibold max-w-[140px] md:max-w-[180px] truncate">
                {fullName || "User"}
              </h5>
              <p className="text-[11px] md:text-xs text-gray-500">
                {getRoleLabel(role)}
              </p>
            </div>

            <span className="ml-1 hidden sm:inline-block">
              <img src={arrowIcon} alt="Arrow" />
            </span>
          </button>

          {/* Dropdown Menu (click, animated) */}
          <AnimatePresence>
            {isProfileMenuOpen && (
              <>
                {/* Click-away backdrop for small screens */}
                <motion.div
                  className="fixed inset-0 z-40 md:hidden"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 0 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setIsProfileMenuOpen(false)}
                />

                <motion.div
                  className="absolute right-0 mt-2 w-56 bg-gray-900 text-gray-100 border border-gray-700 shadow-lg rounded-md z-50"
                  initial={{ opacity: 0, y: -5 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -5 }}
                  transition={{ duration: 0.15 }}
                >
                  <ul className="py-1">
                    {/* Profile */}
                    {
                      role !== "0" && role !== "3" && (

                        <li>
                          <Link
                            to={`/${getRoleLabel(role).toLowerCase()}/profile`}
                            className="flex items-center gap-2 px-4 py-2 text-sm text-gray-200 hover:bg-gray-800 hover:text-white transition-colors"
                            onClick={() => setIsProfileMenuOpen(false)}
                          >
                            <FaUserCircle /> Profile
                          </Link>
                        </li>
                      )}

                    {/* Association Accordion */}
                    {role !== "0" && role !== "3" && (
                      <li>
                        <button
                          onClick={() => setAssocOpen((prev) => !prev)}
                          className="flex items-center justify-between w-full px-4 py-2 text-sm text-gray-200 hover:bg-gray-800 hover:text-white transition-colors"
                        >
                          <span className="flex items-center gap-2">
                            <FaUniversity /> Associations
                          </span>
                          <span>
                            {assocOpen ? <FaChevronUp /> : <FaChevronDown />}
                          </span>
                        </button>

                        <AnimatePresence>
                          {assocOpen && (
                            <motion.ul
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.2 }}
                              className="overflow-hidden"
                            >
                              {userInstitutes.map((inst) => (
                                <li key={inst.child_institute_id}>
                                  <button
                                    onClick={() => {
                                      handleInstituteChange(
                                        inst.child_institute_id
                                      );
                                      setIsProfileMenuOpen(false);
                                    }}
                                    className={`block w-full text-left px-8 py-2 text-sm transition-colors cursor-pointer
                                      ${selectedInstituteId ===
                                        inst.child_institute_id
                                        ? "bg-blue-600 text-white font-medium"
                                        : "text-gray-300 hover:bg-gray-800 hover:text-white"
                                      } ${inst.is_personal_subscription
                                        ? "shimmer-text"
                                        : ""
                                      }`}
                                  >
                                    {inst.name}
                                  </button>
                                </li>
                              ))}
                            </motion.ul>
                          )}
                        </AnimatePresence>
                      </li>
                    )}

                    {/* Subscriptions */}
                    {
                      role !== "0" && role !== "3" && (

                        <li>
                          <Link
                            to={`/${getRoleLabel(role).toLowerCase()}/subscriptions`}
                            className="cursor-pointer flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-gray-800 hover:text-white transition-colors"
                            onClick={() => setIsProfileMenuOpen(false)}
                          >
                            <LuCircleDollarSign /> Subscriptions
                          </Link>
                        </li>
                      )}

                    {/* Logout */}
                    <li>
                      <button
                        onClick={() => {
                          setIsProfileMenuOpen(false);
                          handleLogout();
                        }}
                        className="cursor-pointer flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-gray-200 hover:bg-red-600 hover:text-white transition-colors"
                      >
                        <FaSignOutAlt /> Logout
                      </button>
                    </li>
                  </ul>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </li>
      </ul>

    </header>
  );
}

export default Header;
