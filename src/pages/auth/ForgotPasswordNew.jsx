// import { useState } from "react";
// import InputField from "../../components/InputField";
// import { GoMail } from "react-icons/go";
// import { IoKeyOutline } from "react-icons/io5";
// import RegistrationBackgroundImage from "../../assets/registration-background.svg";
// import SkolarLogo2 from "../../assets/skolar-logo-2.png";
// import { FaArrowLeftLong } from "react-icons/fa6";
// import { useNavigate } from "react-router-dom";
// import { toast } from "react-toastify";
// import { VITE_BASE_URL } from "../../config/configuration";
// import OTPInput from "../../components/OTPInput";

// export default function ForgotPasswordnew() {
//   const navigate = useNavigate();

//   const [step, setStep] = useState(1); // 1 = email, 2 = OTP screen
//   const [email, setEmail] = useState("");
//   const [otp, setOtp] = useState("");
//   const [resetToken, setResetToken] = useState("");
//   const [loading, setLoading] = useState(false);

//   const isValidEmail = (value) => /\S+@\S+\.\S+/.test(value);

//   const handleSendOtp = async () => {
//     if (!isValidEmail(email)) {
//       toast.error("Please enter a valid email.");
//       return;
//     }
//     setLoading(true);
//     try {
//       const res = await fetch(`${VITE_BASE_URL}/auth/forgot-password`, {
//         method: "POST",
//         headers: { "Content-Type": "application/json" },
//         body: JSON.stringify({ email }),
//       });
//       const data = await res.json();
//       if (!res.ok) throw new Error(data.message || "Failed to send OTP");
//       toast.success("We have sent the OTP! Check your email.");
//       setStep(2);
//     } catch (err) {
//       toast.error(err.message || "An error occurred while sending OTP");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleVerifyOtp = async () => {
//     if (otp.length !== 6) {
//       toast.error("Please enter the 6-digit code.");
//       return;
//     }

//     setLoading(true);
//     try {
//       const res = await fetch(
//         `${VITE_BASE_URL}/auth/verify-otp`,
//         {
//           method: "POST",
//           headers: { "Content-Type": "application/json" },
//           body: JSON.stringify({ email, otp }),
//         }
//       );
//       const data = await res.json();
//       if (!res.ok || !data.success) {
//         throw new Error(data.message || "Failed to verify OTP");
//       }
//       if (!data.data?.resetToken) {
//         throw new Error("Reset token missing in response");
//       }
//       setResetToken(data.data.resetToken);
//       toast.success("Code verified successfully.");
//       // next flow will use resetToken
//     } catch (err) {
//       toast.error(err.message || "An error occurred while verifying code");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const isEmailContinueDisabled = loading || !isValidEmail(email);
//   const isVerifyDisabled = loading || otp.length !== 6;

//   return (
//     <div
//       className="w-screen min-h-screen flex items-center justify-center"
//       style={{
//         backgroundImage: `url(${RegistrationBackgroundImage})`,
//         backgroundSize: "cover",
//         backgroundPosition: "center",
//         backgroundRepeat: "no-repeat",
//       }}
//     >
//       {/* Skolar logo bottom-right, slightly bigger */}
//       <div className="fixed bottom-3 right-3 z-10">
//         <img
//           src={SkolarLogo2}
//           alt="Skolar Logo"
//           className="w-20 h-auto opacity-90"
//         />
//       </div>

//       {/* Centered card */}
//       <div className="w-full max-w-md bg-white rounded-2xl shadow-[0px_2px_6px_0px_#00000040] px-6 py-6 md:px-8 md:py-7 flex flex-col items-center gap-5">
//         {/* Icon + title */}
//         <div className="flex flex-col items-center gap-2">
//           <div className="flex items-center justify-center rounded-full bg-[#e9f0ff] p-2.5">
//             <div className="flex items-center justify-center rounded-full bg-[#bacfff] p-2">
//               <IoKeyOutline className="text-blue-600" size={20} />
//             </div>
//           </div>

//           {step === 1 ? (
//             <>
//               <h2 className="text-xl md:text-2xl font-medium text-center text-gray-800">
//                 Forgot Password
//               </h2>
//               <p className="text-xs md:text-sm text-center text-gray-500">
//                 Enter your email to receive a verification code.
//               </p>
//             </>
//           ) : (
//             <>
//               <h2 className="text-xl md:text-2xl font-medium text-center text-gray-800">
//                 Check your E-mail
//               </h2>
//               <p className="text-[11px] md:text-xs text-center text-gray-500">
//                 We just sent a verification code to
//               </p>
//               <p className="text-xs md:text-sm text-center text-gray-700 font-medium">
//                 {email}
//               </p>
//             </>
//           )}
//         </div>

//         {/* Step 1: email input */}
//         {step === 1 && (
//           <div className="w-full flex flex-col gap-4">
//             <InputField
//               name="email"
//               label="Email"
//               placeholder="Enter your email here"
//               leftIcon={<GoMail />}
//               type="email"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//             />

//             <div className="w-full flex flex-col items-center gap-3 mt-2">
//               <button
//                 onClick={handleSendOtp}
//                 disabled={isEmailContinueDisabled}
//                 className={`
//                   flex items-center justify-center gap-2 px-4 py-2 rounded-md
//                   bg-blue-600 text-white text-sm font-medium hover:bg-blue-700
//                   transition-colors w-full max-w-xs
//                   ${
//                     isEmailContinueDisabled
//                       ? "opacity-60 cursor-not-allowed"
//                       : ""
//                   }
//                 `}
//               >
//                 {loading ? "Please wait..." : "Continue"}
//               </button>

//               <button
//                 type="button"
//                 onClick={() => navigate("/login")}
//                 className="flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer w-full max-w-xs"
//               >
//                 <FaArrowLeftLong size={14} />
//                 Back To Login
//               </button>
//             </div>
//           </div>
//         )}

//         {/* Step 2: OTP input */}
//         {step === 2 && (
//           <div className="w-full flex flex-col items-center gap-5">
//             {/* OTP boxes */}
//             <OTPInput
//               number={6}
//               value={otp}
//               onChange={(val) => setOtp(val)}
//               autoFocus
//               className="mt-1"
//             />

//             {/* Buttons in column */}
//             <div className="w-full flex flex-col items-center gap-3 mt-2">
//               <button
//                 onClick={handleVerifyOtp}
//                 disabled={isVerifyDisabled}
//                 className={`
//                   flex items-center justify-center gap-2 px-4 py-2 rounded-md
//                   bg-blue-600 text-white text-sm font-medium hover:bg-blue-700
//                   transition-colors w-full max-w-xs
//                   ${
//                     isVerifyDisabled
//                       ? "opacity-60 cursor-not-allowed"
//                       : ""
//                   }
//                 `}
//               >
//                 {loading ? "Please wait..." : "Verify Code"}
//               </button>

//               <button
//                 type="button"
//                 onClick={() => navigate("/login")}
//                 className="flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer w-full max-w-xs"
//               >
//                 <FaArrowLeftLong size={14} />
//                 Back To Login
//               </button>
//             </div>
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }


import { useState, useEffect } from "react";
import InputField from "../../components/InputField";
import { GoMail } from "react-icons/go";
import { IoKeyOutline } from "react-icons/io5";
import { FaLock } from "react-icons/fa6";
import RegistrationBackgroundImage from "../../assets/registration-background.svg";
import SkolarLogo2 from "../../assets/skolar-logo-2.png";
import { FaArrowLeftLong } from "react-icons/fa6";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { VITE_BASE_URL } from "../../config/configuration";
import OTPInput from "../../components/OTPInput";
import { FaRegCircleCheck } from "react-icons/fa6";
import { LuCircleX } from "react-icons/lu";

export default function ForgotPasswordnew() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1 = email, 2 = OTP, 3 = new password
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [resetToken, setResetToken] = useState("");
  const [loading, setLoading] = useState(false);

  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // resend OTP state
  const [resendLoading, setResendLoading] = useState(false);

  const isValidEmail = (value) => /\S+@\S+\.\S+/.test(value);

  const passwordValidation = {
    minLength: (newPassword || "").length >= 6,
    hasUppercase: /[A-Z]/.test(newPassword || ""),
    hasLowercase: /[a-z]/.test(newPassword || ""),
    hasNumber: /\d/.test(newPassword || ""),
    hasSpecialChar: /[@$!%*?#&^()_\-+=]/.test(newPassword || ""),
  };

  const ValidationItem = ({ isValid, text }) => (
    <div className="flex items-center gap-2 text-xs">
      {isValid ? (
        <FaRegCircleCheck
          className="text-green-500 flex-shrink-0"
          size={12}
        />
      ) : (
        <LuCircleX className="text-red-400 flex-shrink-0" size={13} />
      )}
      <span className={isValid ? "text-green-600" : "text-red-500"}>
        {text}
      </span>
    </div>
  );

  const handleSendOtp = async () => {
    if (!isValidEmail(email)) {
      toast.error("Please enter a valid email.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${VITE_BASE_URL}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to send OTP");
      toast.success("We have sent the OTP! Check your email.");
      setStep(2);
    } catch (err) {
      toast.error(err.message || "An error occurred while sending OTP");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (!isValidEmail(email)) {
      toast.error("Please enter a valid email.");
      return;
    }
    setResendLoading(true);
    try {
      const res = await fetch(`${VITE_BASE_URL}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || "Failed to resend OTP");
      toast.success("A new OTP has been sent to your email.");
    } catch (err) {
      toast.error(err.message || "An error occurred while resending OTP");
    } finally {
      setResendLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (otp.length !== 6) {
      toast.error("Please enter the 6-digit code.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${VITE_BASE_URL}/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, otp }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to verify OTP");
      }
      if (!data.data?.resetToken) {
        throw new Error("Reset token missing in response");
      }
      setResetToken(data.data.resetToken);
      toast.success("Code verified successfully.");
      setStep(3);
    } catch (err) {
      toast.error(err.message || "An error occurred while verifying code");
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    if (!newPassword || !confirmPassword) {
      toast.error("Please fill in both password fields.");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }
    const missing = [];
    if (!passwordValidation.minLength) missing.push("minimum 6 characters");
    if (!passwordValidation.hasUppercase) missing.push("one uppercase letter");
    if (!passwordValidation.hasLowercase) missing.push("one lowercase letter");
    if (!passwordValidation.hasNumber) missing.push("one number");
    if (!passwordValidation.hasSpecialChar)
      missing.push("one special character");
    if (missing.length > 0) {
      toast.error(`Password must include ${missing.join(", ")}`);
      return;
    }
    if (!resetToken) {
      toast.error("Reset token is missing. Please restart the process.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${VITE_BASE_URL}/auth/reset-password-new`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resetToken,
          new_password: newPassword,
          confirm_password: confirmPassword,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to reset password");
      }
      toast.success("Password reset successful. Redirecting to login...");
      setTimeout(() => {
        navigate("/login");
      }, 1000);
    } catch (err) {
      toast.error(err.message || "An error occurred while resetting password");
    } finally {
      setLoading(false);
    }
  };

  const isEmailContinueDisabled = loading || !isValidEmail(email);
  const isVerifyDisabled = loading || otp.length !== 6;
  const isCreatePasswordDisabled =
    loading ||
    !newPassword ||
    !confirmPassword ||
    newPassword !== confirmPassword;

  return (
    <div
      className="w-screen min-h-screen flex items-center justify-center px-4"
      style={{
        backgroundImage: `url(${RegistrationBackgroundImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Skolar logo bottom-right */}
      <div className="fixed bottom-3 right-3 z-10">
        <img
          src={SkolarLogo2}
          alt="Skolar Logo"
          className="w-20 h-auto opacity-90"
        />
      </div>

      {/* Centered card */}
      <div className="w-full max-w-md bg-white rounded-2xl shadow-[0px_2px_6px_0px_#00000040] px-5 py-6 md:px-8 md:py-7 flex flex-col items-center gap-5">
        {/* Icon + title */}
        <div className="flex flex-col items-center gap-2 text-center">
          <div className="flex items-center justify-center rounded-full bg-[#e9f0ff] p-2.5">
            <div className="flex items-center justify-center rounded-full bg-[#bacfff] p-2">
              <IoKeyOutline className="text-blue-600" size={20} />
            </div>
          </div>

          {step === 1 && (
            <>
              <h2 className="text-xl md:text-2xl font-medium text-gray-800">
                Forgot Password
              </h2>
              <p className="text-xs md:text-sm text-gray-500">
                Enter your email to receive a verification code.
              </p>
            </>
          )}

          {step === 2 && (
            <>
              <h2 className="text-xl md:text-2xl font-medium text-gray-800">
                Check your E-mail
              </h2>
              <p className="text-[11px] md:text-xs text-gray-500">
                We just sent a verification code to
              </p>
              <p className="text-xs md:text-sm text-gray-700 font-medium break-all">
                {email}
              </p>
            </>
          )}

          {step === 3 && (
            <>
              <h2 className="text-xl md:text-2xl font-medium text-gray-800">
                Setup New Password
              </h2>
              <p className="text-xs md:text-sm text-gray-500">
                Create a strong password for your account.
              </p>
            </>
          )}
        </div>

        {/* Step 1: email input */}
        {step === 1 && (
          <div className="w-full flex flex-col gap-4">
            <InputField
              name="email"
              label="Email"
              placeholder="Enter your email here"
              leftIcon={<GoMail />}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <div className="w-full flex flex-col items-center gap-3 mt-2">
              <button
                onClick={handleSendOtp}
                disabled={isEmailContinueDisabled}
                className={`
                  flex items-center justify-center gap-2 px-4 py-2 rounded-md
                  bg-blue-600 text-white text-sm font-medium hover:bg-blue-700
                  transition-colors w-full max-w-xs sm:max-w-sm
                  ${
                    isEmailContinueDisabled
                      ? "opacity-60 cursor-not-allowed"
                      : ""
                  }
                `}
              >
                {loading ? "Please wait..." : "Send OTP"}
              </button>

              <button
                type="button"
                onClick={() => navigate("/login")}
                className="flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer w-full max-w-xs sm:max-w-sm"
              >
                <FaArrowLeftLong size={14} />
                Back To Login
              </button>
            </div>
          </div>
        )}

        {/* Step 2: OTP input */}
        {step === 2 && (
          <div className="w-full flex flex-col items-center gap-5">
            <OTPInput
              number={6}
              value={otp}
              onChange={(val) => setOtp(val)}
              autoFocus
              className="mt-1"
            />

            <div className="w-full flex flex-col items-center gap-2 mt-2">
              <button
                onClick={handleVerifyOtp}
                disabled={isVerifyDisabled}
                className={`
                  flex items-center justify-center gap-2 px-4 py-2 rounded-md
                  bg-blue-600 text-white text-sm font-medium hover:bg-blue-700
                  transition-colors w-full max-w-xs sm:max-w-sm
                  ${
                    isVerifyDisabled
                      ? "opacity-60 cursor-not-allowed"
                      : ""
                  }
                `}
              >
                {loading ? "Please wait..." : "Verify Code"}
              </button>

              {/* Resend text */}
              <div className="text-sm md:text-xs mt-4">
                <span className="text-black">Didn’t receive a code? </span>
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resendLoading}
                  className={`
                    text-blue-600 font-medium hover:text-blue-700
                    ${resendLoading ? "opacity-60 cursor-not-allowed" : ""}
                  `}
                >
                  {resendLoading ? "Resending..." : "Resend Code"}
                </button>
              </div>

              <button
                type="button"
                onClick={() => navigate("/login")}
                className="flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer w-full max-w-xs sm:max-w-sm"
              >
                <FaArrowLeftLong size={14} />
                Back To Login
              </button>
            </div>
          </div>
        )}

        {/* Step 3: New password + validation */}
        {step === 3 && (
          <div className="w-full flex flex-col gap-4">
            <InputField
              name="new_password"
              label="New Password"
              placeholder="Enter new password"
              leftIcon={<FaLock />}
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />

            <InputField
              name="confirm_password"
              label="Confirm Password"
              placeholder="Re-enter new password"
              leftIcon={<FaLock />}
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />

            {newPassword && (
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-3 flex flex-col gap-1.5">
                <ValidationItem
                  isValid={passwordValidation.minLength}
                  text="Minimum 6 characters"
                />
                <ValidationItem
                  isValid={passwordValidation.hasUppercase}
                  text="At least one uppercase letter"
                />
                <ValidationItem
                  isValid={passwordValidation.hasLowercase}
                  text="At least one lowercase letter"
                />
                <ValidationItem
                  isValid={passwordValidation.hasNumber}
                  text="At least one number"
                />
                <ValidationItem
                  isValid={passwordValidation.hasSpecialChar}
                  text="At least one special character"
                />
              </div>
            )}

            <div className="w-full flex flex-col items-center gap-3 mt-2">
              <button
                onClick={handleResetPassword}
                disabled={isCreatePasswordDisabled}
                className={`
                  flex items-center justify-center gap-2 px-4 py-2 rounded-md
                  bg-blue-600 text-white text-sm font-medium hover:bg-blue-700
                  transition-colors w-full max-w-xs sm:max-w-sm
                  ${
                    isCreatePasswordDisabled
                      ? "opacity-60 cursor-not-allowed"
                      : ""
                  }
                `}
              >
                {loading ? "Please wait..." : "Create Password"}
              </button>

              <button
                type="button"
                onClick={() => navigate("/login")}
                className="flex items-center justify-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer w-full max-w-xs sm:max-w-sm"
              >
                <FaArrowLeftLong size={14} />
                Back To Login
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}


