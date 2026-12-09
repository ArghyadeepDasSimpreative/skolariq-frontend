// import { useEffect, useState } from "react";
// import Button from "../../components/Button";
// import InputField from "../../components/InputField";
// import CustomSelect from "../../components/Select";
// import { motion, AnimatePresence } from "framer-motion";
// import {
//   FaCheck,
//   FaChevronLeft,
//   FaChevronRight,
//   FaCheckCircle,
//   FaTimesCircle,
// } from "react-icons/fa";
// import { studentSelfRegister } from "../../api/retail-user/retailUserApi";
// import OtpSend from "./OtpSend";
// import { toast } from "react-toastify";
// import { useNavigate } from "react-router-dom";
// import {
//   fetchRealCourses,
//   fetchRealDepartments,
// } from "../../api/institute/instituteApi";
// import RegistrationBackgroundImage from "../../assets/registration-background.svg";
// import SkolarLogo2 from "../../assets/skolar-logo-2.png";
// import { FiUserPlus } from "react-icons/fi";
// // import CryptoJS from "crypto-js";

// export default function StudentRegistration() {
//   const navigate = useNavigate();

//   const [form, setForm] = useState({
//     firstname: "",
//     lastname: "",
//     email: "",
//     phone: "",
//     password: "",
//     confirmPassword: "",
//     courseId: null,
//     departmentId: null,
//     stream: "",
//     secondary_institute_name: "",
//     passing_out_year: null,
//     gender: null, // "Male" | "Female" | "Unisex" | null
//   });

//   const [errors, setErrors] = useState({});
//   const [courses, setCourses] = useState([]);
//   const [departments, setDepartments] = useState([]);
//   const [passingOutYears, setPassingOutYears] = useState([]);
//   const [otpSuccess, setOtpSuccess] = useState(false);
//   const [step, setStep] = useState(1);
//   const [registrationLoading, setRegistrationLoading] = useState(false);

//   const getOptionFromList = (list, id, labelKey = "name", valueKey = "id") => {
//     const found = list.find((item) => item[valueKey] === id);
//     return found ? { value: found[valueKey], label: found[labelKey] } : null;
//   };

//   const generatePassingOutYears = () => {
//     return [
//       { id: 2023, name: "2023" },
//       { id: 2024, name: "2024" },
//       { id: 2025, name: "2025" },
//       { id: 2026, name: "2026" },
//       { id: 2027, name: "2027" },
//       { id: 2028, name: "2028" },
//     ];
//   };

//   useEffect(() => {
//     const load = async () => {
//       try {
//         const [coursesRes, departmentsRes] = await Promise.all([
//           fetchRealCourses(),
//           fetchRealDepartments(),
//         ]);
//         if (coursesRes?.success && Array.isArray(coursesRes.data)) {
//           setCourses(coursesRes.data);
//         }
//         if (departmentsRes?.success && Array.isArray(departmentsRes.data)) {
//           setDepartments(departmentsRes.data);
//         }
//         setPassingOutYears(generatePassingOutYears());
//       } catch (err) {
//         console.error("Error fetching lists:", err);
//       }
//     };
//     load();
//   }, []);

//   const handleChange = (name, value) => {
//     setForm((prev) => ({ ...prev, [name]: value }));
//     setErrors((prev) => ({ ...prev, [name]: "" }));
//   };

//   const passwordValidation = {
//     minLength: (form.password || "").length >= 6,
//     hasUppercase: /[A-Z]/.test(form.password || ""),
//     hasLowercase: /[a-z]/.test(form.password || ""),
//     hasNumber: /\d/.test(form.password || ""),
//     hasSpecialChar: /[@$!%*?#&^()_\-+=]/.test(form.password || ""),
//   };

//   const validateStep = (s) => {
//     const newErrors = {};
//     if (s === 1) {
//       if (!form.firstname.trim()) newErrors.firstname = "First name is required";
//       if (!form.lastname.trim()) newErrors.lastname = "Last name is required";
//       if (!form.email.trim()) {
//         newErrors.email = "Email is required";
//       } else if (!/\S+@\S+\.\S+/.test(form.email)) {
//         newErrors.email = "Invalid email address";
//       }
//       if (!form.phone.trim()) {
//         newErrors.phone = "Phone number is required";
//       } else if (!/^\d{10}$/.test(form.phone)) {
//         newErrors.phone = "Phone number must be 10 digits";
//       }

//       if (!form.password.trim()) {
//         newErrors.password = "Password is required";
//       } else {
//         const missing = [];
//         if (!passwordValidation.minLength) missing.push("minimum 6 characters");
//         if (!passwordValidation.hasUppercase) missing.push("one uppercase letter");
//         if (!passwordValidation.hasLowercase) missing.push("one lowercase letter");
//         if (!passwordValidation.hasNumber) missing.push("one number");
//         if (!passwordValidation.hasSpecialChar) missing.push("one special character");

//         if (missing.length > 0) {
//           newErrors.password = `Password must include ${missing.join(", ")}`;
//         }
//       }

//       if (!form.confirmPassword.trim()) {
//         newErrors.confirmPassword = "Confirm password is required";
//       } else if (form.confirmPassword !== form.password) {
//         newErrors.confirmPassword = "Passwords do not match";
//       }
//     } else if (s === 2) {
//       if (!form.courseId) newErrors.courseId = "Course is required";
//       if (!form.departmentId) newErrors.departmentId = "Department is required";
//       if (!form.secondary_institute_name?.trim())
//         newErrors.secondary_institute_name = "Institute name is required";
//       if (!form.passing_out_year)
//         newErrors.passing_out_year = "Passing out year is required";
//       if (!form.gender) newErrors.gender = "Gender is required";
//     }
//     setErrors((prev) => ({ ...prev, ...newErrors }));
//     return newErrors;
//   };

//   const goNext = () => {
//     const v = validateStep(step);
//     setErrors(v);
//     if (Object.keys(v).length === 0) {
//       setStep((p) => Math.min(2, p + 1));
//     }
//   };

//   const goBack = () => setStep((p) => Math.max(1, p - 1));

//   const handleSubmit = async () => {
//     const v = validateStep(2);
//     if (Object.keys(v).length > 0) return;

//     const payload = {
//       firstname: form.firstname,
//       lastname: form.lastname,
//       email: form.email,
//       phone: form.phone,
//       password: form.password,
//       course_id: form.courseId,
//       department_id: form.departmentId,
//       stream: form.stream || null,
//       secondary_institute_name: form.secondary_institute_name,
//       passing_out_year: form.passing_out_year,
//       gender: form.gender,
//     };

//     try {
//       setRegistrationLoading(true);
//       const response = await studentSelfRegister(payload);

//       if (response?.success) {
//         toast.success("Student registered successfully!");

//         const studentId = response.data.id;
//         setTimeout(() => {
//           navigate(
//             `/student-subscriptions/?student_id=${encodeURIComponent(studentId)}`
//           );
//         }, 1000);
//       } else {
//         toast.error(response?.message || "Registration failed");
//       }
//     } catch (error) {
//       console.error("Error in studentSelfRegister:", error);
//       toast.error("An error occurred while registering.");
//     } finally {
//       setRegistrationLoading(false);
//     }
//   };

//   const variants = {
//     initial: { opacity: 0, y: 10 },
//     in: { opacity: 1, y: 0 },
//     out: { opacity: 0, y: -10 },
//   };

//   const StepBadge = ({ num, label, active, done }) => (
//     <div className="flex items-center gap-2">
//       <div
//         className={`w-8 h-8 rounded-full flex items-center justify-center text-white ${done ? "bg-green-500" : active ? "bg-blue-600" : "bg-gray-300"
//           }`}
//       >
//         {done ? <FaCheck size={12} /> : num}
//       </div>
//       <span
//         className={`text-sm ${active ? "text-blue-700 font-medium" : "text-gray-600"
//           }`}
//       >
//         {label}
//       </span>
//     </div>
//   );

//   const handleOtpSuccess = (email) => {
//     setOtpSuccess(true);
//     setForm((prev) => ({ ...prev, email }));
//   };

//   const ValidationItem = ({ isValid, text }) => (
//     <div className="flex items-center gap-2 text-xs">
//       {isValid ? (
//         <FaCheckCircle className="text-green-500" />
//       ) : (
//         <FaTimesCircle className="text-red-500" />
//       )}
//       <span className={isValid ? "text-green-600" : "text-red-500"}>{text}</span>
//     </div>
//   );

//   if (!otpSuccess) {
//     return (
//       <div className="w-screen min-h-[70vh] flex items-center justify-center px-4">
//         <OtpSend verifyOtp={handleOtpSuccess} />
//       </div>
//     );
//   }


//   // Gender options for CustomSelect
//   const genderOptions = [
//     { id: "Male", name: "Male" },
//     { id: "Female", name: "Female" },
//     { id: "Unisex", name: "Other" }, // label "Other", value "Unisex"
//   ];

//   return (
//     <div className="w-screen min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 px-4 py-8">
//       <div className="w-full max-w-3xl bg-white shadow-2xl rounded-2xl p-6 md:p-10">
//         <h2 className="text-2xl md:text-3xl font-bold text-center text-gray-800 mb-6">
//           Student Registration
//         </h2>

//         <div className="flex items-center justify-between mb-6">
//           <StepBadge num={1} label="Personal" active={step === 1} done={step > 1} />
//           <div className="flex-1 h-px bg-gray-200 mx-2" />
//           <StepBadge num={2} label="Academic" active={step === 2} done={false} />
//         </div>

//         <div className="min-h-[380px]">
//           <AnimatePresence mode="wait">
//             {step === 1 && (
//               <motion.div
//                 key="step1"
//                 variants={variants}
//                 initial="initial"
//                 animate="in"
//                 exit="out"
//                 transition={{ duration: 0.2 }}
//               >
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                   <InputField
//                     name="firstname"
//                     label="First Name"
//                     placeholder="Enter first name"
//                     value={form.firstname}
//                     onChange={(e) => handleChange("firstname", e.target.value)}
//                     error={errors.firstname}
//                   />
//                   <InputField
//                     name="lastname"
//                     label="Last Name"
//                     placeholder="Enter last name"
//                     value={form.lastname}
//                     onChange={(e) => handleChange("lastname", e.target.value)}
//                     error={errors.lastname}
//                   />
//                   <InputField
//                     name="email"
//                     label="Email"
//                     placeholder="Enter email"
//                     type="email"
//                     value={form.email}
//                     onChange={(e) => handleChange("email", e.target.value)}
//                     readOnly
//                     error={errors.email}
//                   />
//                   <InputField
//                     name="phone"
//                     label="Phone Number"
//                     placeholder="Enter phone number"
//                     type="number"
//                     prefix="+91"
//                     value={form.phone}
//                     onChange={(e) => handleChange("phone", e.target.value)}
//                     error={errors.phone}
//                   />
//                   <CustomSelect
//                     data={genderOptions}
//                     config={{ key: "id", label: "name" }}
//                     label="Gender *"
//                     defaultValue={
//                       form.gender
//                         ? getOptionFromList(genderOptions, form.gender, "name", "id")
//                         : null
//                     }
//                     onSelect={(opt) => handleChange("gender", opt?.value || null)}
//                     error={errors.gender}
//                   />
//                   <div></div>

//                   <InputField
//                     name="password"
//                     label="Password"
//                     placeholder="Enter password"
//                     type="password"
//                     value={form.password}
//                     onChange={(e) => handleChange("password", e.target.value)}
//                     error={errors.password}
//                   />
//                   <InputField
//                     name="confirmPassword"
//                     label="Confirm Password"
//                     placeholder="Re-enter password"
//                     type="password"
//                     value={form.confirmPassword}
//                     onChange={(e) =>
//                       handleChange("confirmPassword", e.target.value)
//                     }
//                     error={errors.confirmPassword}
//                   />
//                 </div>

//                 {form.password && (
//                   <div className="mt-4 bg-gray-50 p-3 rounded-lg border border-gray-200 space-y-1">
//                     <ValidationItem
//                       isValid={passwordValidation.minLength}
//                       text="Minimum 6 characters"
//                     />
//                     <ValidationItem
//                       isValid={passwordValidation.hasUppercase}
//                       text="At least one uppercase letter"
//                     />
//                     <ValidationItem
//                       isValid={passwordValidation.hasLowercase}
//                       text="At least one lowercase letter"
//                     />
//                     <ValidationItem
//                       isValid={passwordValidation.hasNumber}
//                       text="At least one number"
//                     />
//                     <ValidationItem
//                       isValid={passwordValidation.hasSpecialChar}
//                       text="At least one special character"
//                     />
//                   </div>
//                 )}
//               </motion.div>
//             )}

//             {step === 2 && (
//               <motion.div
//                 key="step2"
//                 variants={variants}
//                 initial="initial"
//                 animate="in"
//                 exit="out"
//                 transition={{ duration: 0.2 }}
//               >
//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
//                   <CustomSelect
//                     data={courses}
//                     config={{ key: "id", label: "name" }}
//                     label="Select Course *"
//                     defaultValue={getOptionFromList(courses, form.courseId)}
//                     onSelect={(opt) =>
//                       handleChange("courseId", opt?.value || null)
//                     }
//                     error={errors.courseId}
//                   />
//                   <CustomSelect
//                     data={departments}
//                     config={{ key: "id", label: "name" }}
//                     label="Select Department *"
//                     defaultValue={getOptionFromList(
//                       departments,
//                       form.departmentId
//                     )}
//                     onSelect={(opt) =>
//                       handleChange("departmentId", opt?.value || null)
//                     }
//                     error={errors.departmentId}
//                   />
//                   <InputField
//                     name="secondary_institute_name"
//                     label="Institute Name *"
//                     placeholder="Enter institute name"
//                     value={form.secondary_institute_name}
//                     onChange={(e) =>
//                       handleChange(
//                         "secondary_institute_name",
//                         e.target.value
//                       )
//                     }
//                     error={errors.secondary_institute_name}
//                   />
//                   <CustomSelect
//                     data={passingOutYears}
//                     config={{ key: "id", label: "name" }}
//                     label="Passing Out Year *"
//                     defaultValue={getOptionFromList(
//                       passingOutYears,
//                       form.passing_out_year
//                     )}
//                     onSelect={(opt) =>
//                       handleChange("passing_out_year", opt?.value || null)
//                     }
//                     error={errors.passing_out_year}
//                   />
//                   <div className="md:col-span-1">
//                     <InputField
//                       name="stream"
//                       label="Stream (Optional)"
//                       placeholder="Enter your stream (optional)"
//                       value={form.stream}
//                       onChange={(e) => handleChange("stream", e.target.value)}
//                       error={errors.stream}
//                     />
//                   </div>
//                 </div>
//               </motion.div>
//             )}
//           </AnimatePresence>
//         </div>

//         {/* Bottom navigation: Back (left) and Next/Register (right) */}
//         <div className="mt-8 flex items-center justify-between w-full">
//           <button
//             onClick={goBack}
//             disabled={step === 1}
//             className={`flex items-center gap-2 px-4 py-2 rounded-md border ${step === 1
//                 ? "border-gray-200 text-gray-300 cursor-not-allowed"
//                 : "border-gray-300 text-gray-700 hover:bg-gray-50"
//               }`}
//           >
//             <FaChevronLeft /> Back
//           </button>

//           {step < 2 ? (
//             <button
//               onClick={goNext}
//               className="flex items-center gap-2 px-5 py-2 rounded-md bg-blue-600 text-white hover:bg-blue-700"
//             >
//               Next <FaChevronRight />
//             </button>
//           ) : (
//             <Button
//               label="Register"
//               onClick={handleSubmit}
//               isLoading={registrationLoading}
//             />
//           )}
//         </div>
//       </div>
//     </div>
//   );
// }

import { useEffect, useState } from "react";
import Button from "../../components/Button";
import InputField from "../../components/InputField";
import CustomSelect from "../../components/Select";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaCheck,
  FaChevronRight
} from "react-icons/fa";
import { FaRegCircleCheck } from "react-icons/fa6";
import { studentSelfRegister } from "../../api/retail-user/retailUserApi";
import OtpSend from "./OtpSend";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import {
  fetchRealCourses,
  fetchRealDepartments,
} from "../../api/institute/instituteApi";
import RegistrationBackgroundImage from "../../assets/registration-background.svg";
import SkolarLogo2 from "../../assets/skolar-logo-2.png";
import { FiUserPlus } from "react-icons/fi";
import { FaArrowLeftLong } from "react-icons/fa6";
import { GoMail } from "react-icons/go";
import { IoKeyOutline } from "react-icons/io5";
import { CiHashtag } from "react-icons/ci";
import { FiUser } from "react-icons/fi";
import { BiSolidInstitution } from "react-icons/bi";
import { MdSubject } from "react-icons/md";
import { LuCircleX } from "react-icons/lu";

export default function StudentRegistration() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    firstname: "",
    lastname: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    courseId: null,
    departmentId: null,
    stream: "",
    secondary_institute_name: "",
    passing_out_year: null,
    gender: null,
  });

  const [errors, setErrors] = useState({});
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [passingOutYears, setPassingOutYears] = useState([]);
  const [otpSuccess, setOtpSuccess] = useState(false);
  const [step, setStep] = useState(1);
  const [registrationLoading, setRegistrationLoading] = useState(false);

  const getOptionFromList = (list, id, labelKey = "name", valueKey = "id") => {
    const found = list.find((item) => item[valueKey] === id);
    return found ? { value: found[valueKey], label: found[labelKey] } : null;
  };

  const generatePassingOutYears = () => [
    { id: 2023, name: "2023" },
    { id: 2024, name: "2024" },
    { id: 2025, name: "2025" },
    { id: 2026, name: "2026" },
    { id: 2027, name: "2027" },
    { id: 2028, name: "2028" },
  ];

  useEffect(() => {
    const load = async () => {
      try {
        const [coursesRes, departmentsRes] = await Promise.all([
          fetchRealCourses(),
          fetchRealDepartments(),
        ]);
        if (coursesRes?.success && Array.isArray(coursesRes.data)) setCourses(coursesRes.data);
        if (departmentsRes?.success && Array.isArray(departmentsRes.data)) setDepartments(departmentsRes.data);
        setPassingOutYears(generatePassingOutYears());
      } catch (err) {
        console.error("Error fetching lists:", err);
      }
    };
    load();
  }, []);

  const handleChange = (name, value) => {
    setForm((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  };

  const passwordValidation = {
    minLength: (form.password || "").length >= 6,
    hasUppercase: /[A-Z]/.test(form.password || ""),
    hasLowercase: /[a-z]/.test(form.password || ""),
    hasNumber: /\d/.test(form.password || ""),
    hasSpecialChar: /[@$!%*?#&^()_\-+=]/.test(form.password || ""),
  };

  const validateStep = (s) => {
    const newErrors = {};
    if (s === 1) {
      if (!form.firstname.trim()) newErrors.firstname = "First Name is required";
      if (!form.lastname.trim()) newErrors.lastname = "Last Name is required";
      if (!form.email.trim()) {
        newErrors.email = "Email is required";
      } else if (!/\S+@\S+\.\S+/.test(form.email)) {
        newErrors.email = "Invalid Email address";
      }
      if (!form.phone.trim()) {
        newErrors.phone = "Phone Number is required";
      } else if (!/^\d{10}$/.test(form.phone)) {
        newErrors.phone = "Phone Number must be 10 digits";
      }
      if (!form.password.trim()) {
        newErrors.password = "Set Password is required";
      } else {
        const missing = [];
        if (!passwordValidation.minLength) missing.push("minimum 6 characters");
        if (!passwordValidation.hasUppercase) missing.push("one uppercase letter");
        if (!passwordValidation.hasLowercase) missing.push("one lowercase letter");
        if (!passwordValidation.hasNumber) missing.push("one number");
        if (!passwordValidation.hasSpecialChar) missing.push("one special character");
        if (missing.length > 0) newErrors.password = `Password must include ${missing.join(", ")}`;
      }
      if (!form.confirmPassword.trim()) {
        newErrors.confirmPassword = "Confirm Password is required";
      } else if (form.confirmPassword !== form.password) {
        newErrors.confirmPassword = "Passwords do not match";
      }
    } else if (s === 2) {
      if (!form.courseId) newErrors.courseId = "Course is required";
      if (!form.departmentId) newErrors.departmentId = "Department is required";
      if (!form.secondary_institute_name?.trim()) newErrors.secondary_institute_name = "Institute Name is required";
      if (!form.passing_out_year) newErrors.passing_out_year = "Passing Out Year is required";
      if (!form.gender) newErrors.gender = "Gender is required";
    }
    setErrors((prev) => ({ ...prev, ...newErrors }));
    return newErrors;
  };

  const goNext = () => {
    const v = validateStep(step);
    setErrors(v);
    if (Object.keys(v).length === 0) setStep((p) => Math.min(2, p + 1));
  };

  const goBack = () => setStep((p) => Math.max(1, p - 1));

  const handleSubmit = async () => {
    const v = validateStep(2);
    if (Object.keys(v).length > 0) return;
    const payload = {
      firstname: form.firstname,
      lastname: form.lastname,
      email: form.email,
      phone: form.phone,
      password: form.password,
      course_id: form.courseId,
      department_id: form.departmentId,
      stream: form.stream || null,
      secondary_institute_name: form.secondary_institute_name,
      passing_out_year: form.passing_out_year,
      gender: form.gender,
    };
    try {
      setRegistrationLoading(true);
      const response = await studentSelfRegister(payload);
      if (response?.success) {
        toast.success("Student registered successfully!");
        const studentId = response.data.id;
        setTimeout(() => {
          navigate(`/student-subscriptions/?student_id=${encodeURIComponent(studentId)}`);
        }, 1000);
      } else {
        toast.error(response?.message || "Registration failed");
      }
    } catch (error) {
      console.error("Error in studentSelfRegister:", error);
      toast.error("An error occurred while registering.");
    } finally {
      setRegistrationLoading(false);
    }
  };

  const variants = {
    initial: { opacity: 0, y: 8 },
    in: { opacity: 1, y: 0 },
    out: { opacity: 0, y: -8 },
  };

  const StepBadge = ({ num, label, active, done }) => (
    <div className="flex items-center gap-2">
      <div
        className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-sm font-medium ${
          done ? "bg-green-500" : active ? "bg-blue-600" : "bg-gray-300"
        }`}
      >
        {done ? <FaCheck size={11} /> : num}
      </div>
      <span className={`text-sm ${active ? "text-gray-900 font-medium" : "text-gray-500"}`}>
        {label}
      </span>
    </div>
  );

  const handleOtpSuccess = (email) => {
    setOtpSuccess(true);
    setForm((prev) => ({ ...prev, email }));
  };

  const ValidationItem = ({ isValid, text }) => (
    <div className="flex items-center gap-2 text-xs">
      {isValid ? (
        <FaRegCircleCheck className="text-green-500 flex-shrink-0" size={12} />
      ) : (
        <LuCircleX className="text-red-400 flex-shrink-0" size={12} />
      )}
      <span className={isValid ? "text-green-600" : "text-red-500"}>{text}</span>
    </div>
  );

  if (!otpSuccess) {
    return (
      <div
        className="w-screen h-screen flex items-center justify-center"
        style={{
          backgroundImage: `url(${RegistrationBackgroundImage})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        <OtpSend verifyOtp={handleOtpSuccess} />
        <div className="fixed bottom-3 right-3">
          <img src={SkolarLogo2} alt="Skolar Logo" className="w-24 h-auto opacity-90" />
        </div>
      </div>
    );
  }

  const genderOptions = [
    { id: "Male", name: "Male" },
    { id: "Female", name: "Female" },
    { id: "Unisex", name: "Other" },
  ];

  return (
    <div
      className="w-screen min-h-screen flex justify-center"
      style={{
        backgroundImage: `url(${RegistrationBackgroundImage})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundRepeat: "no-repeat",
      }}
    >
      {/* Skolar logo bottom-right */}
      <div className="fixed bottom-3 right-3 z-10">
        <img src={SkolarLogo2} alt="Skolar Logo" className="w-16 h-auto opacity-90" />
      </div>

      {/* Card — centered with minimum 200px vertical margin */}
      <div
        className="
      w-full max-w-2xl bg-white rounded-2xl
      shadow-[0px_2px_6px_0px_#00000040]
      flex flex-col
      my-[50px] mx-auto
    "
      >
        {/* ── Fixed top section: icon + title + stepper ── */}
        <div className="px-6 pt-5 pb-4 md:px-8 md:pt-6 flex-shrink-0">
          <div className="flex justify-center mb-2">
            <div className="flex items-center justify-center rounded-full bg-[#e9f0ff] p-2.5">
              <div className="flex items-center justify-center rounded-full bg-[#bacfff] p-2">
                <FiUserPlus className="text-blue-600" size={20} />
              </div>
            </div>
          </div>
          <h2 className="text-xl md:text-2xl font-medium text-center text-gray-800 mb-4">
            Student Registration
          </h2>
          <div className="flex items-center justify-between">
            <StepBadge num={1} label="Personal Details" active={step === 1} done={step > 1} />
            <div className="flex-1 h-px bg-gray-200 mx-2" />
            <StepBadge num={2} label="Academic" active={step === 2} done={false} />
          </div>
        </div>

        {/* ── Scrollable fields area ── */}
        <div className="flex-1 px-6 md:px-8">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                variants={variants}
                initial="initial"
                animate="in"
                exit="out"
                transition={{ duration: 0.2 }}
                className="space-y-3 pb-2"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <InputField
                    size="small"
                    name="firstname"
                    label="First Name"
                    placeholder="Enter First Name"
                    leftIcon={<FiUser />}
                    value={form.firstname}
                    onChange={(e) => handleChange("firstname", e.target.value)}
                    error={errors.firstname}
                  />
                  <InputField
                    size="small"
                    name="lastname"
                    label="Last Name"
                    leftIcon={<FiUser />}
                    placeholder="Enter Last Name"
                    value={form.lastname}
                    onChange={(e) => handleChange("lastname", e.target.value)}
                    error={errors.lastname}
                  />
                  <InputField
                    size="small"
                    name="email"
                    label="Email"
                    leftIcon={<GoMail />}
                    placeholder="Enter Email"
                    type="email"
                    value={form.email}
                    onChange={(e) => handleChange("email", e.target.value)}
                    readOnly
                    error={errors.email}
                  />
                  <InputField
                    leftIcon={<CiHashtag />}
                    size="small"
                    name="phone"
                    label="Phone Number"
                    placeholder="Enter Phone Number"
                    type="number"
                    value={form.phone}
                    onChange={(e) => handleChange("phone", e.target.value)}
                    error={errors.phone}
                  />
                  <CustomSelect
                    size="small"
                    data={genderOptions}
                    config={{ key: "id", label: "name" }}
                    label="Gender *"
                    defaultValue={
                      form.gender
                        ? getOptionFromList(genderOptions, form.gender, "name", "id")
                        : null
                    }
                    onSelect={(opt) => handleChange("gender", opt?.value || null)}
                    error={errors.gender}
                    leftIcon={<FiUser />}
                  />
                  <div className="hidden md:block" />
                  <InputField
                    leftIcon={<IoKeyOutline />}
                    size="small"
                    name="password"
                    label="Set Password"
                    placeholder="Enter Password"
                    type="password"
                    value={form.password}
                    onChange={(e) => handleChange("password", e.target.value)}
                    error={errors.password}
                  />
                  <InputField
                    size="small"
                    leftIcon={<IoKeyOutline />}
                    name="confirmPassword"
                    label="Confirm Password"
                    placeholder="Re-enter Password"
                    type="password"
                    value={form.confirmPassword}
                    onChange={(e) => handleChange("confirmPassword", e.target.value)}
                    error={errors.confirmPassword}
                  />
                </div>

                {form.password && (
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
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                variants={variants}
                initial="initial"
                animate="in"
                exit="out"
                transition={{ duration: 0.2 }}
                className="pb-2"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <CustomSelect
                    size="small"
                    data={courses}
                    config={{ key: "id", label: "name" }}
                    label="Select Course *"
                    defaultValue={getOptionFromList(courses, form.courseId)}
                    onSelect={(opt) => handleChange("courseId", opt?.value || null)}
                    error={errors.courseId}
                  />
                  <CustomSelect
                    size="small"
                    data={departments}
                    config={{ key: "id", label: "name" }}
                    label="Select Department *"
                    defaultValue={getOptionFromList(departments, form.departmentId)}
                    onSelect={(opt) => handleChange("departmentId", opt?.value || null)}
                    error={errors.departmentId}
                  />
                  <InputField
                    size="small"
                    name="secondary_institute_name"
                    label="Institute Name *"
                    placeholder="Enter Institute Name"
                    value={form.secondary_institute_name}
                    onChange={(e) =>
                      handleChange("secondary_institute_name", e.target.value)
                    }
                    error={errors.secondary_institute_name}
                    leftIcon={<BiSolidInstitution />}
                  />
                  <CustomSelect
                    size="small"
                    data={passingOutYears}
                    config={{ key: "id", label: "name" }}
                    label="Passing Out Year *"
                    defaultValue={getOptionFromList(
                      passingOutYears,
                      form.passing_out_year
                    )}
                    onSelect={(opt) =>
                      handleChange("passing_out_year", opt?.value || null)
                    }
                    error={errors.passing_out_year}
                  />
                  <div className="md:col-span-1">
                    <InputField
                      size="small"
                      name="stream"
                      label="Stream (Optional)"
                      placeholder="Enter Your Stream (Optional)"
                      value={form.stream}
                      onChange={(e) => handleChange("stream", e.target.value)}
                      error={errors.stream}
                      leftIcon={<MdSubject />}
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* ── Fixed bottom nav ── */}
        <div className="flex-shrink-0 border-t border-gray-100 px-6 md:px-8 py-4 flex items-center justify-between gap-3">
          {step === 1 ? (
            <button
              onClick={() => navigate("/login")}
              className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer border-0 bg-transparent"
            >
              <FaArrowLeftLong size={14} />
              Back To Login
            </button>
          ) : (
            <button
              onClick={goBack}
              className="flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors cursor-pointer border-0 bg-transparent"
            >
              <FaArrowLeftLong size={14} />
              Back
            </button>
          )}

          {step < 2 ? (
            <button
              onClick={goNext}
              className="flex items-center gap-2 px-4 py-2 rounded-md bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              Next <FaChevronRight size={12} />
            </button>
          ) : (
            // Register button: same blue style as Next,
            // font-size + weight aligned with Back To Login (text-sm font-medium)
            <button
              type="button"
              onClick={handleSubmit}
              disabled={registrationLoading}
              className={`
                flex items-center justify-center gap-2 px-4 py-2 rounded-md
                bg-blue-600 text-white text-sm font-medium
                hover:bg-blue-700 transition-colors
                ${registrationLoading ? "opacity-60 cursor-not-allowed" : ""}
              `}
            >
              {registrationLoading ? "Please wait..." : "Register"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
