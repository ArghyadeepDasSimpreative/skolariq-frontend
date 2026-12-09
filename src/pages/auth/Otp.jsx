// import React, { useState } from 'react';
// import logo from '../../assets/skolar-logo.png';
// import { FaKey, FaLock, FaEnvelope, FaCheckCircle, FaTimesCircle } from "react-icons/fa";
// import InputField from '../../components/InputField';
// import Button from '../../components/Button';
// import { Link, useNavigate, useLocation } from 'react-router-dom';
// import { toast } from 'react-toastify';
// import { VITE_BASE_URL } from '../../config/configuration';

// function EnterOtp() {
//   const navigate = useNavigate();
//   const location = useLocation();
//   const queryParams = new URLSearchParams(location.search);
//   const userEmail = queryParams.get('email');

//   const [email, setEmail] = useState(userEmail || '');
//   const [otp, setOtp] = useState('');
//   const [newPassword, setNewPassword] = useState('');
//   const [confirmPassword, setConfirmPassword] = useState('');
//   const [isLoading, setIsLoading] = useState(false);

//   const passwordValidation = {
//     minLength: newPassword.length >= 6,
//     hasUppercase: /[A-Z]/.test(newPassword),
//     hasLowercase: /[a-z]/.test(newPassword),
//     hasNumber: /\d/.test(newPassword),
//     hasSpecialChar: /[@$!%*?#&^()_\-+=]/.test(newPassword),
//   };

//   const isPasswordValid = Object.values(passwordValidation).every(Boolean);

//   const handleOtpSubmit = async (e) => {
//     e.preventDefault();

//     if (!email) {
//       toast.error('Email is required');
//       return;
//     }

//     if (!isPasswordValid) {
//       toast.error('Please meet all password requirements.');
//       return;
//     }

//     if (newPassword !== confirmPassword) {
//       toast.error('Passwords do not match');
//       return;
//     }

//     try {
//       setIsLoading(true);

//       const response = await fetch(`${VITE_BASE_URL}/auth/reset-password`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           email,
//           otp,
//           new_password: newPassword,
//           confirm_password: confirmPassword
//         }),
//       });

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data.message || 'Failed to reset password');
//       }

//       toast.success('Password has been reset successfully!');
//       navigate('/');
//     } catch (err) {
//       toast.error(err.message || 'An error occurred while resetting password');
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const ValidationItem = ({ isValid, text }) => (
//     <div className="flex items-center gap-2 text-xs">
//       {isValid ? (
//         <FaCheckCircle className="text-green-500" />
//       ) : (
//         <FaTimesCircle className="text-red-500" />
//       )}
//       <span className={isValid ? "text-green-600" : "text-red-500"}>
//         {text}
//       </span>
//     </div>
//   );

//   return (
//     <div className='flex items-center justify-center h-screen'>
//       <div className='c-login-form-area'>
//         <img src={logo} alt="logo" className='w-50 h-11 mx-auto mb-10' />

//         <form onSubmit={handleOtpSubmit} className='flex flex-col gap-4'>

//           <InputField
//             type="email"
//             label="Email Address"
//             placeholder="Enter your email"
//             icon={<FaEnvelope color='#757575' />}
//             value={email}
//             onChange={(e) => setEmail(e.target.value)}
//           />

//           <InputField
//             type="text"
//             label="Enter OTP"
//             placeholder="6-digit code"
//             icon={<FaKey color='#757575' />}
//             value={otp}
//             onChange={(e) => {
//               const value = e.target.value;
//               if (/^\d*$/.test(value)) {
//                 setOtp(value);
//               }
//             }}
//             maxLength={6}
//             inputMode="numeric"
//             pattern="\d*"
//           />

//           <InputField
//             type="password"
//             label="New Password"
//             placeholder="Enter new password"
//             icon={<FaLock color='#757575' />}
//             value={newPassword}
//             onChange={(e) => setNewPassword(e.target.value)}
//           />

//           {newPassword && (
//             <div className="bg-gray-50 p-3 rounded-lg border border-gray-200 space-y-1">
//               <ValidationItem
//                 isValid={passwordValidation.minLength}
//                 text="Minimum 6 characters"
//               />
//               <ValidationItem
//                 isValid={passwordValidation.hasUppercase}
//                 text="At least one uppercase letter"
//               />
//               <ValidationItem
//                 isValid={passwordValidation.hasLowercase}
//                 text="At least one lowercase letter"
//               />
//               <ValidationItem
//                 isValid={passwordValidation.hasNumber}
//                 text="At least one number"
//               />
//               <ValidationItem
//                 isValid={passwordValidation.hasSpecialChar}
//                 text="At least one special character"
//               />
//             </div>
//           )}

//           <InputField
//             type="password"
//             label="Confirm Password"
//             placeholder="Re-enter new password"
//             icon={<FaLock color='#757575' />}
//             value={confirmPassword}
//             onChange={(e) => setConfirmPassword(e.target.value)}
//           />

//           <Button
//             type="submit"
//             label={isLoading ? "Submitting..." : "Reset Password"}
//             disabled={isLoading}
//           />

//           <div className='block'>
//             <Link to="/" className='c-forgot-link'>Back</Link>
//           </div>

//         </form>
//       </div>
//     </div>
//   );
// }

// export default EnterOtp;

import React, { useState } from "react";
import logo from "../../assets/skolar-logo.png";
import {
  FaKey,
  FaLock,
  FaEnvelope,
  FaCheckCircle,
  FaTimesCircle,
} from "react-icons/fa";
import InputField from "../../components/InputField";
import Button from "../../components/Button";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import { VITE_BASE_URL } from "../../config/configuration";
import OTPInput from "react-otp-input";

function EnterOtp() {
  const navigate = useNavigate();
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const userEmail = queryParams.get("email");

  const [email, setEmail] = useState(userEmail || "");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const passwordValidation = {
    minLength: newPassword.length >= 6,
    hasUppercase: /[A-Z]/.test(newPassword),
    hasLowercase: /[a-z]/.test(newPassword),
    hasNumber: /\d/.test(newPassword),
    hasSpecialChar: /[@$!%*?#&^()_\-+=]/.test(newPassword),
  };

  const isPasswordValid = Object.values(passwordValidation).every(Boolean);

  const handleOtpSubmit = async (e) => {
    e.preventDefault();

    if (!email) {
      toast.error("Email is required");
      return;
    }

    if (!isPasswordValid) {
      toast.error("Please meet all password requirements.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      setIsLoading(true);

      const response = await fetch(`${VITE_BASE_URL}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          otp,
          new_password: newPassword,
          confirm_password: confirmPassword,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to reset password");
      }

      toast.success("Password has been reset successfully!");
      navigate("/");
    } catch (err) {
      toast.error(err.message || "An error occurred while resetting password");
    } finally {
      setIsLoading(false);
    }
  };

  const ValidationItem = ({ isValid, text }) => (
    <div className="flex items-center gap-2 text-[11px] sm:text-xs md:text-sm">
      {isValid ? (
        <FaCheckCircle className="text-green-500" />
      ) : (
        <FaTimesCircle className="text-red-500" />
      )}
      <span className={isValid ? "text-green-600" : "text-red-500"}>
        {text}
      </span>
    </div>
  );

  return (
    <div className="flex items-center justify-center min-h-screen px-3 sm:px-4 md:px-0 bg-gray-50">
      <div className="c-login-form-area w-full max-w-md sm:max-w-lg md:max-w-md bg-white rounded-2xl sm:rounded-3xl shadow-md sm:shadow-lg px-4 sm:px-6 md:px-8 py-6 sm:py-8 md:py-10">
        <img
          src={logo}
          alt="logo"
          className="mx-auto mb-6 sm:mb-8 h-9 sm:h-11 md:h-12 object-contain"
        />

        <form
          onSubmit={handleOtpSubmit}
          className="flex flex-col gap-4 sm:gap-5"
        >
          <InputField
            type="email"
            label="Email Address"
            placeholder="Enter your email"
            icon={<FaEnvelope color="#757575" />}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <InputField
            type="text"
            label="Enter OTP"
            placeholder="6-digit code"
            icon={<FaKey color="#757575" />}
            value={otp}
            onChange={(e) => {
              const value = e.target.value;
              if (/^\d*$/.test(value)) {
                setOtp(value);
              }
            }}
            maxLength={6}
            inputMode="numeric"
            pattern="\d*"
          />

          <InputField
            type="password"
            label="New Password"
            placeholder="Enter new password"
            icon={<FaLock color="#757575" />}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
          />

          {newPassword && (
            <div className="bg-gray-50 p-3 sm:p-4 rounded-lg border border-gray-200 space-y-1.5 sm:space-y-2">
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

          <InputField
            type="password"
            label="Confirm Password"
            placeholder="Re-enter new password"
            icon={<FaLock color="#757575" />}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
          />

          <Button
            type="submit"
            label={isLoading ? "Submitting..." : "Reset Password"}
            disabled={isLoading}
          />

          <div className="block mt-1">
            <Link
              to="/"
              className="c-forgot-link text-[11px] sm:text-xs md:text-sm"
            >
              Back
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default EnterOtp;
