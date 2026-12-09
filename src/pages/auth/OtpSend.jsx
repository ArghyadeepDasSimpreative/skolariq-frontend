// import React, { useState } from 'react'
// import { studentRegisterOtpSend, studentRegisterOtpVerify } from '../../api/retail-user/retailUserApi'
// import InputField from '../../components/InputField'
// import Button from '../../components/Button'
// import { toast } from 'react-toastify'

// function CustomOtpInput({ number = 6, value, onChange }) {
//   const handleChange = (e, index) => {
//     const val = e.target.value.replace(/[^0-9]/g, '')
//     let otpArray = value.split('')
//     otpArray[index] = val
//     const newOtp = otpArray.join('')
//     onChange(newOtp)

//     if (val && e.target.nextSibling) {
//       e.target.nextSibling.focus()
//     }
//   }

//   const handleKeyDown = (e, index) => {
//     if (e.key === 'Backspace' && !value[index] && e.target.previousSibling) {
//       e.target.previousSibling.focus()
//     }
//   }

//   return (
//     <div className="flex justify-center space-x-2">
//       {Array.from({ length: number }).map((_, i) => (
//         <input
//           key={i}
//           type="text"
//           maxLength={1}
//           value={value[i] || ''}
//           onChange={(e) => handleChange(e, i)}
//           onKeyDown={(e) => handleKeyDown(e, i)}
//           className="w-12 h-12 border rounded-lg text-center text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
//         />
//       ))}
//     </div>
//   )
// }

// export default function OtpSend({verifyOtp}) {
//   const [email, setEmail] = useState('')
//   const [otpSent, setOtpSent] = useState(false)
//   const [otp, setOtp] = useState('')
//   const [isSending, setIsSending] = useState(false)
//   const [isVerifying, setIsVerifying] = useState(false)

//   const handleSendOtp = async () => {
//     setIsSending(true)
//     try {
//       const res = await studentRegisterOtpSend({ email })
//       if (res?.success) {
//         toast.success(res.message || 'OTP sent successfully!')
//         setOtpSent(true)
//       } else {
//         toast.error(res?.message || 'Failed to send OTP')
//       }
//     } catch (error) {
//       console.error(error)
//       toast.error(error?.message ||'Something went wrong')
//     } finally {
//       setIsSending(false)
//     }
//   }

//   const handleVerifyOtp = async () => {
//     setIsVerifying(true)
//     try {
//       const res = await studentRegisterOtpVerify({ email, otp })
//       if (res?.success) {
//         toast.success('OTP verified successfully!');
//         verifyOtp(email);
//       } else {
//         toast.error(res?.message || 'Invalid OTP')
//       }
//     } catch (error) {
//       console.error(error)
//       toast.error(error?.message || 'Something went wrong')
//     } finally {
//       setIsVerifying(false)
//     }
//   }

//   return (
//     <div className="max-w-xl mx-auto p-6 rounded-2xl shadow bg-white">
//       <h2 className="text-xl font-semibold mb-4">Register - Verify Email</h2>

//       {/* Email input */}
//       <InputField
//         label="Email"
//         type="email"
//         placeholder="Enter your email"
//         value={email}
//         onChange={(e) => setEmail(e.target.value)}
//       />

//       {!otpSent && (
//         <Button
//           label="Send OTP"
//           onClick={handleSendOtp}
//           isLoading={isSending}
//           className="mt-4 w-full"
//         />
//       )}

//       {/* OTP input */}
//       {otpSent && (
//         <div className="mt-6">
//           <label className="block mb-2 font-medium">Enter OTP</label>
//           <CustomOtpInput number={6} value={otp} onChange={setOtp} />

//           <Button
//             label="Verify OTP"
//             onClick={handleVerifyOtp}
//             isLoading={isVerifying}
//             className="mt-4 w-full"
//           />
//         </div>
//       )}
//     </div>
//   )
// }

import React, { useState } from "react";
import {
  studentRegisterOtpSend,
  studentRegisterOtpVerify,
} from "../../api/retail-user/retailUserApi";
import InputField from "../../components/InputField";
import Button from "../../components/Button";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

function CustomOtpInput({ number = 6, value, onChange }) {
  const handleChange = (e, index) => {
    const val = e.target.value.replace(/[^0-9]/g, "");
    const otpArray = value.split("");
    otpArray[index] = val;
    const newOtp = otpArray.join("");
    onChange(newOtp);

    if (val && e.target.nextSibling) {
      e.target.nextSibling.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === "Backspace" && !value[index] && e.target.previousSibling) {
      e.target.previousSibling.focus();
    }
  };

  return (
    <div className="flex justify-center space-x-2">
      {Array.from({ length: number }).map((_, i) => (
        <input
          key={i}
          type="text"
          inputMode="numeric"
          maxLength={1}
          value={value[i] || ""}
          onChange={(e) => handleChange(e, i)}
          onKeyDown={(e) => handleKeyDown(e, i)}
          className="w-12 h-12 border rounded-lg text-center text-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      ))}
    </div>
  );
}

export default function OtpSend({ verifyOtp }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const handleSendOtp = async () => {
    if (!email) {
      toast.error("Please enter an email.");
      return;
    }

    setIsSending(true);
    try {
      const res = await studentRegisterOtpSend({ email });
      if (res?.success) {
        toast.success(res.message || "OTP sent successfully!");
        setOtpSent(true);
      } else {
        toast.error(res?.message || "Failed to send OTP");
      }
    } catch (error) {
      console.error(error);
      toast.error(error?.message || "Something went wrong");
    } finally {
      setIsSending(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp || otp.length < 6) {
      toast.error("Please enter the full OTP.");
      return;
    }

    setIsVerifying(true);
    try {
      const res = await studentRegisterOtpVerify({ email, otp });
      if (res?.success) {
        if (res?.userAlreadyExists) {
          setTimeout(() => {
            navigate(`/student-subscriptions/?student_id=${encodeURIComponent(res?.user_id)}&student_exists=true`);
          }, 1000);
        }
        else {
          toast.success("OTP verified successfully!");
          verifyOtp(email);
        }
      } else {
        toast.error(res?.message || "Invalid OTP");
      }
    } catch (error) {
      console.error(error);
      toast.error(error?.message || "Something went wrong");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto p-6 rounded-2xl shadow bg-white">
      <h2 className="text-xl font-semibold mb-4">Register - Verify Email</h2>

      {/* Email input */}
      <InputField
        label="Email"
        type="email"
        placeholder="Enter your email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />

      {!otpSent && (
        <Button
          label="Send OTP"
          onClick={handleSendOtp}
          isLoading={isSending}
          className="mt-4 w-full"
        />
      )}

      {/* OTP input */}
      {otpSent && (
        <div className="mt-6">
          <label className="block mb-2 font-medium">Enter OTP</label>
          <CustomOtpInput number={6} value={otp} onChange={setOtp} />

          <Button
            label="Verify OTP"
            onClick={handleVerifyOtp}
            isLoading={isVerifying}
            className="mt-4 w-full"
          />
        </div>
      )}
    </div>
  );
}
