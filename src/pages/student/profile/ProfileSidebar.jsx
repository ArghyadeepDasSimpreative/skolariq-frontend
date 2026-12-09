// import { FaUser, FaEdit, FaKey, FaInfo, FaCamera } from "react-icons/fa";
// import { VITE_IMG_BASE_URL } from "../../../config/configuration";

// const ProfileSidebar = ({ profilePic, onImageChange, activeTab, setActiveTab }) => {
//   const handleFileChange = (e) => {
//     if (e.target.files[0]) {
//       onImageChange(e.target.files[0]);
//       // reset file input so user can re-select same file
//       e.target.value = "";
//     }
//   };

//   const hasImage = Boolean(profilePic);

//   return (
//     <div className="w-64 bg-gray-50 rounded-2xl shadow p-6 flex flex-col items-center">
//       <div className="relative flex flex-col items-center">
//         {hasImage ? (
//           <>
//             <img
//               src={profilePic ? `${VITE_IMG_BASE_URL}/${profilePic}` : "/default-avatar.png"}
//               alt="Profile"
//               className="w-28 h-28 rounded-full object-cover border-4 border-gray-200 shadow-sm"
//             />
//             <label
//               htmlFor="profileUpload"
//               className="absolute -bottom-2 right-1 bg-blue-600 text-white p-2 rounded-full cursor-pointer hover:bg-blue-700 shadow-sm transition"
//             >
//               <FaEdit size={14} />
//             </label>
//           </>
//         ) : (
//           <>
//             <label
//               htmlFor="profileUpload"
//               className="w-28 h-28 rounded-full border-2 border-dashed border-blue-200 bg-blue-50 flex flex-col items-center justify-center text-center cursor-pointer hover:border-blue-300 hover:bg-blue-100 transition"
//             >
//               <FaCamera className="text-blue-500 mb-1" size={18} />
//               <span className="text-[11px] text-blue-700 font-medium leading-tight">
//                 No photo yet
//               </span>
//               <span className="text-[10px] text-blue-500">Click to upload</span>
//             </label>
//           </>
//         )}

//         <input
//           id="profileUpload"
//           type="file"
//           className="hidden"
//           accept="image/*"
//           onChange={handleFileChange}
//         />

//         {/* {!hasImage && (
//           <p className="mt-3 text-xs text-gray-500 text-center px-2">
//             A clear profile picture helps your mentor recognize you more easily.
//           </p>
//         )} */}
//       </div>

//       <div className="mt-6 w-full space-y-2">
//         <button
//           onClick={() => setActiveTab("profile")}
//           className={`w-full flex items-center gap-2 px-4 py-2 rounded-lg cursor-pointer text-sm transition ${
//             activeTab === "profile"
//               ? "bg-blue-600 text-white shadow-sm"
//               : "hover:bg-gray-200 text-gray-700"
//           }`}
//         >
//           <FaUser size={14} /> <span>Profile Details</span>
//         </button>
//         <button
//           onClick={() => setActiveTab("password")}
//           className={`w-full flex items-center gap-2 px-4 py-2 rounded-lg cursor-pointer text-sm transition ${
//             activeTab === "password"
//               ? "bg-blue-600 text-white shadow-sm"
//               : "hover:bg-gray-200 text-gray-700"
//           }`}
//         >
//           <FaKey size={14} /> <span>Reset Password</span>
//         </button>
//         <button
//           onClick={() => setActiveTab("additionalInfo")}
//           className={`w-full flex items-center gap-2 px-4 py-2 rounded-lg cursor-pointer text-sm transition ${
//             activeTab === "additionalInfo"
//               ? "bg-blue-600 text-white shadow-sm"
//               : "hover:bg-gray-200 text-gray-700"
//           }`}
//         >
//           <FaInfo size={14} /> <span>Additional Info</span>
//         </button>
//       </div>
//     </div>
//   );
// };

// export default ProfileSidebar;


import { FaUser, FaEdit, FaKey, FaInfo, FaCamera } from "react-icons/fa";
import { VITE_IMG_BASE_URL } from "../../../config/configuration";

const ProfileSidebar = ({ profilePic, onImageChange, activeTab, setActiveTab }) => {
  const handleFileChange = (e) => {
    if (e.target.files[0]) {
      onImageChange(e.target.files[0]);
      // reset file input so user can re-select same file
      e.target.value = "";
    }
  };

  const hasImage = Boolean(profilePic);

  const baseBtnClasses =
    "w-full flex items-center gap-2 px-4 py-2 rounded-xl cursor-pointer text-sm transition-colors duration-150";
  const activeClasses = "bg-blue-600 text-white shadow-sm";
  const inactiveClasses =
    "bg-transparent text-gray-700 hover:bg-gray-100";

  return (
    <div className="w-64 bg-gradient-to-b from-white to-gray-50 border border-gray-100 rounded-2xl shadow-md p-6 flex flex-col items-center">
      {/* Avatar block */}
      <div className="relative flex flex-col items-center">
        {hasImage ? (
          <>
            <div className="relative">
              <img
                src={profilePic ? `${VITE_IMG_BASE_URL}/${profilePic}` : "/default-avatar.png"}
                alt="Profile"
                className="w-28 h-28 rounded-full object-cover border-4 border-white shadow-md ring-1 ring-gray-200"
              />
              <label
                htmlFor="profileUpload"
                className="absolute -bottom-1 right-0 bg-white text-blue-600 p-1.5 rounded-full cursor-pointer shadow-sm border border-blue-100 hover:bg-blue-50 transition"
              >
                <FaEdit size={13} />
              </label>
            </div>
          </>
        ) : (
          <>
            <label
              htmlFor="profileUpload"
              className="w-28 h-28 rounded-full border-2 border-dashed border-blue-200 bg-blue-50 flex flex-col items-center justify-center text-center cursor-pointer hover:border-blue-300 hover:bg-blue-100 transition"
            >
              <FaCamera className="text-blue-500 mb-1" size={18} />
              <span className="text-[11px] text-blue-700 font-medium leading-tight">
                No photo yet
              </span>
              <span className="text-[10px] text-blue-500">Click to upload</span>
            </label>
          </>
        )}

        <input
          id="profileUpload"
          type="file"
          className="hidden"
          accept="image/*"
          onChange={handleFileChange}
        />
      </div>

      {/* Divider */}
      <div className="w-full mt-6 mb-3 border-t border-gray-100" />

      {/* Nav buttons */}
      <div className="w-full space-y-2">
        <button
          onClick={() => setActiveTab("profile")}
          className={`${baseBtnClasses} ${
            activeTab === "profile" ? activeClasses : inactiveClasses
          }`}
        >
          <FaUser size={14} />
          <span>Profile Details</span>
        </button>

        <button
          onClick={() => setActiveTab("password")}
          className={`${baseBtnClasses} ${
            activeTab === "password" ? activeClasses : inactiveClasses
          }`}
        >
          <FaKey size={14} />
          <span>Reset Password</span>
        </button>

        <button
          onClick={() => setActiveTab("additionalInfo")}
          className={`${baseBtnClasses} ${
            activeTab === "additionalInfo" ? activeClasses : inactiveClasses
          }`}
        >
          <FaInfo size={14} />
          <span>Additional Info</span>
        </button>
      </div>
    </div>
  );
};

export default ProfileSidebar;
