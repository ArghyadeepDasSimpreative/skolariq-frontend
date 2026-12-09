// import { useState, useEffect } from "react";
// import { useParams } from "react-router-dom";
// import { FaUniversity } from "react-icons/fa";
// import { GoMail } from "react-icons/go";
// import OTPInput from "../../components/OTPInput";
// import {
//   getInstituteDetailsByRegistrationLink,
//   requestInstituteRegistrationOtp,
//   verifyInstituteRegistrationOtp,
// } from "../../api/auth/studentRegistration";
// import RegistrationBackgroundImage from "../../assets/registration-background.svg";
// import InstituteStudentRegistrationForm from "./InstituteStudentRegistrationForm";

// const STEP_LOADING_INSTITUTE = "LOADING_INSTITUTE";
// const STEP_EMAIL_INPUT = "EMAIL_INPUT";
// const STEP_OTP_INPUT = "OTP_INPUT";
// const STEP_DATA_COLLECTION = "DATA_COLLECTION";

// const InstituteRegistration = () => {
//   const { url_id } = useParams();

//   const [step, setStep] = useState(STEP_LOADING_INSTITUTE);
//   const [institute, setInstitute] = useState(null);
//   const [email, setEmail] = useState("");
//   const [otp, setOtp] = useState("");
//   const [otpVerified, setOtpVerified] = useState(false);
//   const [otpData, setOtpData] = useState(null);

//   const [loading, setLoading] = useState(false);
//   const [error, setError] = useState("");
//   const [instituteError, setInstituteError] = useState("");

//   useEffect(() => {
//     const fetchInstitute = async () => {
//       try {
//         const response = await getInstituteDetailsByRegistrationLink(url_id, "1234");

//         if (response?.success) {
//           setInstitute(response.data);
//           setStep(STEP_EMAIL_INPUT);
//         } else {
//           setInstituteError(response?.message || "Invalid or expired registration link.");
//         }
//       } catch (err) {
//         setInstituteError(
//           err?.response?.data?.message ||
//           err?.message ||
//           "Unable to load registration details. Please try again later."
//         );
//       }
//     };

//     fetchInstitute();
//   }, [url_id]);

//   const handleSendOtp = async (e) => {
//     e.preventDefault();

//     const cleanEmail = email.trim();

//     if (!cleanEmail) {
//       setError("Please enter your email address.");
//       return;
//     }

//     if (!/\S+@\S+\.\S+/.test(cleanEmail)) {
//       setError("Please enter a valid email address.");
//       return;
//     }

//     try {
//       setLoading(true);
//       setError("");

//       const response = await requestInstituteRegistrationOtp({
//         email: cleanEmail,
//         institute_id: institute?.child_institute_id,
//         child_institute_id: institute?.child_institute_id,
//         url_id,
//       });

//       if (response?.success) {
//         const isVerified =
//           response?.otp_verified === true ||
//           response?.data?.otp_verified === true;

//         setOtpVerified(isVerified);
//         setOtpData(response?.data || null);

//         if (isVerified) {
//           setStep(STEP_DATA_COLLECTION);
//         } else {
//           setStep(STEP_OTP_INPUT);
//         }
//       } else {
//         setError(response?.message || "Failed to send OTP. Please try again.");
//       }
//     } catch (err) {
//       setError(
//         err?.response?.data?.message ||
//         err?.message ||
//         "Unable to send OTP. Please try again."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleVerifyOtp = async (e) => {
//     e.preventDefault();

//     if (!otp || otp.length < 6) {
//       setError("Please enter the complete 6-digit OTP.");
//       return;
//     }

//     try {
//       setLoading(true);
//       setError("");

//       const response = await verifyInstituteRegistrationOtp({
//         email: email.trim(),
//         otp,
//         institute_id: institute?.child_institute_id,
//         child_institute_id: institute?.child_institute_id,
//         url_id,
//       });

//       if (response?.success && (response?.otp_verified || response?.data?.otp_verified)) {
//         setOtpVerified(true);
//         setOtpData(response?.data || null);
//         setStep(STEP_DATA_COLLECTION);
//       } else {
//         setError(response?.message || "Invalid OTP. Please try again.");
//       }
//     } catch (err) {
//       setError(
//         err?.response?.data?.message ||
//         err?.message ||
//         "Unable to verify OTP. Please try again."
//       );
//     } finally {
//       setLoading(false);
//     }
//   };

//   const inputBaseClass =
//     "w-full h-10 rounded-lg border border-gray-300 pl-9 pr-3 text-[13px] text-gray-800 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder:text-gray-400";

//   const labelClass = "block text-[13px] font-medium text-gray-700 mb-1.5";

//   return (
//     <div
//       className="w-screen min-h-screen flex items-center justify-center px-4 py-8"
//       style={{
//         backgroundImage: `url(${RegistrationBackgroundImage})`,
//         backgroundSize: "cover",
//         backgroundPosition: "center",
//         backgroundRepeat: "no-repeat",
//       }}
//     >
//       <div className="w-full bg-white rounded-2xl shadow-[0px_2px_6px_0px_#00000040] px-6 py-6">
//         <div className="text-center mb-5">
//           <div className="flex justify-center mb-2.5">
//             <div className="flex items-center justify-center rounded-full bg-[#e9f0ff] p-2.5">
//               <div className="flex items-center justify-center rounded-full bg-[#bacfff] p-2">
//                 <FaUniversity className="text-blue-600" size={18} />
//               </div>
//             </div>
//           </div>

//           <h1 className="text-xl md:text-2xl font-medium text-gray-800 mb-1.5">
//             Institute Registration
//           </h1>

//           <p className="text-sm text-gray-500 leading-5">
//             {step === STEP_LOADING_INSTITUTE && "Loading registration details..."}
//             {step === STEP_EMAIL_INPUT && "Enter your email to receive a verification code."}
//             {step === STEP_OTP_INPUT && `Enter the 6-digit OTP sent to ${email}`}
//             {step === STEP_DATA_COLLECTION && "Email verified. Please continue registration."}
//           </p>
//         </div>

//         {instituteError && (
//           <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-600 text-center">
//             {instituteError}
//           </div>
//         )}

//         {error && !instituteError && (
//           <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-[13px] text-red-600">
//             {error}
//           </div>
//         )}

//         {step === STEP_LOADING_INSTITUTE && !instituteError && (
//           <div className="flex justify-center py-6">
//             <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
//           </div>
//         )}

//         {step === STEP_EMAIL_INPUT && institute && (
//           <>
//             <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-center mb-4">
//               <h2 className="text-lg font-medium text-blue-900 mb-1">
//                 Welcome to {institute?.institute_name || institute?.name}
//               </h2>
//               <p className="text-[13px] text-gray-600 leading-5">
//                 Please enter your email address to receive a one-time verification code.
//               </p>
//             </div>

//             <form onSubmit={handleSendOtp} className="space-y-4">
//               <div>
//                 <label className={labelClass}>Email Address</label>

//                 <div className="relative">
//                   <GoMail
//                     className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
//                     size={16}
//                   />

//                   <input
//                     type="email"
//                     value={email}
//                     onChange={(e) => {
//                       setEmail(e.target.value);
//                       setError("");
//                     }}
//                     placeholder="Enter Email"
//                     className={inputBaseClass}
//                   />
//                 </div>
//               </div>

//               <button
//                 type="submit"
//                 disabled={loading}
//                 className={`w-full h-10 rounded-md bg-blue-600 text-white text-sm font-medium transition-colors ${loading
//                   ? "opacity-60 cursor-not-allowed"
//                   : "hover:bg-blue-700 cursor-pointer"
//                   }`}
//               >
//                 {loading ? "Sending OTP..." : "Send OTP"}
//               </button>
//             </form>
//           </>
//         )}

//         {step === STEP_OTP_INPUT && (
//           <form onSubmit={handleVerifyOtp} className="space-y-5">
//             <OTPInput
//               number={6}
//               autoFocus
//               value={otp}
//               onChange={(val) => {
//                 setOtp(val);
//                 setError("");
//               }}
//               className="mt-1"
//             />

//             <button
//               type="submit"
//               disabled={loading}
//               className={`w-full h-10 rounded-md bg-blue-600 text-white text-sm font-medium transition-colors ${loading
//                 ? "opacity-60 cursor-not-allowed"
//                 : "hover:bg-blue-700 cursor-pointer"
//                 }`}
//             >
//               {loading ? "Verifying..." : "Verify OTP"}
//             </button>

//             <p className="text-center text-[13px] text-gray-500">
//               Didn't receive the code?{" "}
//               <button
//                 type="button"
//                 disabled={loading}
//                 onClick={() => {
//                   setOtp("");
//                   setError("");
//                   setStep(STEP_EMAIL_INPUT);
//                 }}
//                 className="text-blue-600 font-medium hover:underline disabled:opacity-50 cursor-pointer"
//               >
//                 Resend OTP
//               </button>
//             </p>
//           </form>
//         )}
//         {step === STEP_DATA_COLLECTION && (
//           <InstituteStudentRegistrationForm
//             institute={institute}
//             email={email || otpData?.email || ""}
//             otpData={otpData}
//             url_id={url_id}
//           />
//         )}
//       </div>
//     </div>
//   );
// };

// export default InstituteRegistration;

import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { FaUniversity } from "react-icons/fa";
import { GoMail } from "react-icons/go";
import OTPInput from "../../components/OTPInput";
import {
  getInstituteDetailsByRegistrationLink,
  requestInstituteRegistrationOtp,
  verifyInstituteRegistrationOtp,
} from "../../api/auth/studentRegistration";
import RegistrationBackgroundImage from "../../assets/registration-background.svg";
import InstituteStudentRegistrationForm from "./InstituteStudentRegistrationForm";

const STEP_LOADING_INSTITUTE = "LOADING_INSTITUTE";
const STEP_EMAIL_INPUT = "EMAIL_INPUT";
const STEP_OTP_INPUT = "OTP_INPUT";
const STEP_DATA_COLLECTION = "DATA_COLLECTION";

const InstituteRegistration = () => {
  const { url_id } = useParams();

  const [step, setStep] = useState(STEP_LOADING_INSTITUTE);
  const [institute, setInstitute] = useState(null);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [otpData, setOtpData] = useState(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [infoMessage, setInfoMessage] = useState("");
  const [instituteError, setInstituteError] = useState("");

  useEffect(() => {
    const fetchInstitute = async () => {
      try {
        const response = await getInstituteDetailsByRegistrationLink(url_id, "1234");
        if (response?.success) {
          setInstitute(response.data);
          setStep(STEP_EMAIL_INPUT);
        } else {
          setInstituteError(response?.message || "Invalid or expired registration link.");
        }
      } catch (err) {
        setInstituteError(
          err?.response?.data?.message ||
          err?.message ||
          "Unable to load registration details. Please try again later."
        );
      }
    };
    fetchInstitute();
  }, [url_id]);

  const handleSendOtp = async (e) => {
    e.preventDefault();
    const cleanEmail = email.trim();
    if (!cleanEmail) { setError("Please enter your email address."); return; }
    if (!/\S+@\S+\.\S+/.test(cleanEmail)) { setError("Please enter a valid email address."); return; }

    try {
      setLoading(true);
      setError("");
      setInfoMessage("");
      const response = await requestInstituteRegistrationOtp({
        email: cleanEmail,
        institute_id: institute?.child_institute_id,
        child_institute_id: institute?.child_institute_id,
        url_id,
      });

      if (response?.success) {
        // success: true — OTP freshly sent (new or resent)
        const isVerified = response?.otp_verified === true || response?.data?.otp_verified === true;
        setOtpVerified(isVerified);
        setOtpData(response?.data || null);
        setStep(isVerified ? STEP_DATA_COLLECTION : STEP_OTP_INPUT);
      } else if (response?.data && response?.otp_verified === false) {
        // success: false but a data object is present — means OTP was already sent
        // and is still within expiry. Land on OTP screen with the backend message shown.
        setOtpData(response?.data || null);
        setOtpVerified(false);
        setInfoMessage(response?.message || "OTP already sent. Please check your email.");
        setStep(STEP_OTP_INPUT);
      } else {
        // Hard error — stay on email screen and show message
        setError(response?.message || "Failed to send OTP. Please try again.");
      }
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Unable to send OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (!otp || otp.length < 6) { setError("Please enter the complete 6-digit OTP."); return; }

    try {
      setLoading(true);
      setError("");
      const response = await verifyInstituteRegistrationOtp({
        email: email.trim(),
        otp,
        institute_id: institute?.child_institute_id,
        child_institute_id: institute?.child_institute_id,
        url_id,
      });

      if (response?.success && (response?.otp_verified || response?.data?.otp_verified)) {
        setOtpVerified(true);
        setOtpData(response?.data || null);
        setStep(STEP_DATA_COLLECTION);
      } else {
        setError(response?.message || "Invalid OTP. Please try again.");
      }
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || "Unable to verify OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (step === STEP_DATA_COLLECTION) {
    return (
      <div
        className="w-screen min-h-screen"
        style={{
          backgroundImage: `url(${RegistrationBackgroundImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <InstituteStudentRegistrationForm
          institute={institute}
          email={email || otpData?.email || ""}
          otpData={otpData}
          url_id={url_id}
        />
      </div>
    );
  }

  return (
    <div
      className="w-screen min-h-screen flex items-center justify-center px-4 py-8"
      style={{
        backgroundImage: `url(${RegistrationBackgroundImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      <div className="w-full max-w-sm bg-white rounded-2xl shadow-[0px_2px_6px_0px_#00000040] px-6 py-6">

        {/* Header */}
        <div className="flex flex-col items-center mb-5">
          <div className="flex items-center justify-center rounded-full bg-[#e9f0ff] p-2.5 mb-3">
            <div className="flex items-center justify-center rounded-full bg-[#bacfff] p-2">
              <FaUniversity className="text-blue-600" size={18} />
            </div>
          </div>
          <h1 className="text-xl md:text-2xl font-medium text-gray-800 mb-1">
            Institute Registration
          </h1>
          <p className="text-xs md:text-sm text-gray-500 text-center leading-5">
            {step === STEP_LOADING_INSTITUTE && "Loading registration details..."}
            {step === STEP_EMAIL_INPUT && "Enter your email to receive a verification code."}
            {step === STEP_OTP_INPUT && `Enter the 6-digit OTP sent to ${email}`}
          </p>
        </div>

        {/* Errors */}
        {instituteError && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs md:text-[13px] text-red-600 text-center mb-4">
            {instituteError}
          </div>
        )}
        {error && !instituteError && (
          <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs md:text-[13px] text-red-600">
            {error}
          </div>
        )}
        {infoMessage && !error && !instituteError && (
          <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs md:text-[13px] text-amber-700">
            {infoMessage}
          </div>
        )}

        {/* Loading */}
        {step === STEP_LOADING_INSTITUTE && !instituteError && (
          <div className="flex justify-center py-6">
            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {/* Email Step */}
        {step === STEP_EMAIL_INPUT && institute && (
          <>
            <div className="rounded-xl border border-blue-100 bg-blue-50 px-4 py-3 text-center mb-4">
              <p className="text-[11px] md:text-xs text-gray-500 mb-0.5">Registering for</p>
              <h2 className="text-sm md:text-base font-semibold text-blue-900 leading-tight">
                {institute?.institute_name || institute?.name}
              </h2>
            </div>

            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs md:text-[13px] font-medium text-gray-700 mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <GoMail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={15} />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => { setEmail(e.target.value); setError(""); }}
                    placeholder="your@email.com"
                    className="w-full h-10 rounded-lg border border-gray-300 pl-9 pr-3 text-xs md:text-[13px] text-gray-800 outline-none transition-all focus:border-blue-500 focus:ring-2 focus:ring-blue-100 placeholder:text-gray-400"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full h-10 rounded-md bg-blue-600 text-white text-sm font-medium transition-colors ${loading ? "opacity-60 cursor-not-allowed" : "hover:bg-blue-700 cursor-pointer"
                  }`}
              >
                {loading ? "Sending OTP..." : "Send OTP"}
              </button>
            </form>
          </>
        )}

        {/* OTP Step */}
        {step === STEP_OTP_INPUT && (
          <form onSubmit={handleVerifyOtp} className="space-y-5">
            <div className="rounded-xl border border-blue-100 bg-blue-50 px-3 py-2.5 text-center">
              <p className="text-xs md:text-[13px] text-gray-600">
                Code sent to{" "}
                <span className="font-medium text-blue-800 break-all">{email}</span>
              </p>
            </div>

            <OTPInput
              number={6}
              autoFocus
              value={otp}
              onChange={(val) => { setOtp(val); setError(""); setInfoMessage(""); }}
              className="mt-1"
            />

            <button
              type="submit"
              disabled={loading}
              className={`w-full h-10 rounded-md bg-blue-600 text-white text-sm font-medium transition-colors ${loading ? "opacity-60 cursor-not-allowed" : "hover:bg-blue-700 cursor-pointer"
                }`}
            >
              {loading ? "Verifying..." : "Verify OTP"}
            </button>

            <p className="text-center text-xs md:text-[13px] text-gray-500">
              Didn't receive the code?{" "}
              <button
                type="button"
                disabled={loading}
                onClick={() => { setOtp(""); setError(""); setInfoMessage(""); setStep(STEP_EMAIL_INPUT); }}
                className="text-blue-600 font-medium hover:underline disabled:opacity-50 cursor-pointer"
              >
                Resend OTP
              </button>
            </p>
          </form>
        )}
      </div>
    </div>
  );
};

export default InstituteRegistration;