// import { useEffect, useState } from "react";
// import InputField from "../../components/InputField";
// import CustomSelect from "../../components/Select";
// import { motion, AnimatePresence } from "framer-motion";
// import { FaCheck, FaChevronRight } from "react-icons/fa";
// import { FaRegCircleCheck, FaArrowLeftLong } from "react-icons/fa6";
// import { toast } from "react-toastify";
// import { useNavigate } from "react-router-dom";
// import {
//     fetchRealCourses,
//     fetchRealDepartments,
// } from "../../api/institute/instituteApi";
// import { registerInstituteStudent, getRegistrationStreams } from "../../api/auth/studentRegistration";
// import SkolarLogo2 from "../../assets/skolar-logo-2.png";
// import { FiUserPlus, FiUser } from "react-icons/fi";
// import { GoMail } from "react-icons/go";
// import { IoKeyOutline } from "react-icons/io5";
// import { CiHashtag } from "react-icons/ci";
// import { BiSolidInstitution } from "react-icons/bi";
// import { MdSubject } from "react-icons/md";
// import { LuCircleX } from "react-icons/lu";

// export default function InstituteStudentRegistrationForm({
//     institute,
//     email,
//     otpData,
//     url_id,
// }) {
//     const navigate = useNavigate();

//     const instituteName =
//         institute?.institute_name ||
//         institute?.name ||
//         otpData?.institute_name ||
//         "Your Institute";

//     const verifiedEmail = email || otpData?.email || "";

//     const [form, setForm] = useState({
//         firstname: "",
//         lastname: "",
//         email: verifiedEmail,
//         phone: "",
//         password: "",
//         confirmPassword: "",
//         courseId: null,
//         departmentId: null,
//         stream: "",
//         secondary_institute_name: instituteName,
//         passing_out_year: null,
//         admission_year: null,
//         enrollment_number: "",
//         gender: null,
//     });

//     const [errors, setErrors] = useState({});
//     const [courses, setCourses] = useState([]);
//     const [departments, setDepartments] = useState([]);
//     const [passingOutYears, setPassingOutYears] = useState([]);
//     const [admissionYears, setAdmissionYears] = useState([]);
//     const [step, setStep] = useState(1);
//     const [registrationLoading, setRegistrationLoading] = useState(false);

//     useEffect(() => {
//         setForm((prev) => ({
//             ...prev,
//             email: verifiedEmail,
//             secondary_institute_name: instituteName,
//         }));
//     }, [verifiedEmail, instituteName]);

//     const getOptionFromList = (list, id, labelKey = "name", valueKey = "id") => {
//         const found = list.find((item) => item[valueKey] === id);
//         return found ? { value: found[valueKey], label: found[labelKey] } : null;
//     };

//     const generateYears = () => [
//         { id: 2023, name: "2023" },
//         { id: 2024, name: "2024" },
//         { id: 2025, name: "2025" },
//         { id: 2026, name: "2026" },
//         { id: 2027, name: "2027" },
//         { id: 2028, name: "2028" },
//     ];

//     useEffect(() => {
//         const load = async () => {
//             try {
//                 const [coursesRes, departmentsRes] = await Promise.all([
//                     fetchRealCourses(),
//                     fetchRealDepartments(),
//                 ]);
//                 if (coursesRes?.success && Array.isArray(coursesRes.data)) setCourses(coursesRes.data);
//                 if (departmentsRes?.success && Array.isArray(departmentsRes.data)) setDepartments(departmentsRes.data);
//                 const years = generateYears();
//                 setPassingOutYears(years);
//                 setAdmissionYears(years);
//             } catch (err) {
//                 console.error("Error fetching lists:", err);
//             }
//         };
//         load();
//     }, []);

//     const handleChange = (name, value) => {
//         setForm((prev) => ({ ...prev, [name]: value }));
//         setErrors((prev) => ({ ...prev, [name]: "" }));
//     };

//     const passwordValidation = {
//         minLength: (form.password || "").length >= 6,
//         hasUppercase: /[A-Z]/.test(form.password || ""),
//         hasLowercase: /[a-z]/.test(form.password || ""),
//         hasNumber: /\d/.test(form.password || ""),
//         hasSpecialChar: /[@$!%*?#&^()_\-+=]/.test(form.password || ""),
//     };

//     const allPasswordValid = Object.values(passwordValidation).every(Boolean);

//     const validateStep = (s) => {
//         const newErrors = {};
//         if (s === 1) {
//             if (!form.firstname.trim()) newErrors.firstname = "First Name is required";
//             if (!form.lastname.trim()) newErrors.lastname = "Last Name is required";
//             if (!form.email.trim()) {
//                 newErrors.email = "Email is required";
//             } else if (!/\S+@\S+\.\S+/.test(form.email)) {
//                 newErrors.email = "Invalid Email address";
//             }
//             if (!form.phone.trim()) {
//                 newErrors.phone = "Phone Number is required";
//             } else if (!/^\d{10}$/.test(form.phone)) {
//                 newErrors.phone = "Phone Number must be 10 digits";
//             }
//             if (!form.gender) newErrors.gender = "Gender is required";
//             if (!form.password.trim()) {
//                 newErrors.password = "Set Password is required";
//             } else {
//                 const missing = [];
//                 if (!passwordValidation.minLength) missing.push("minimum 6 characters");
//                 if (!passwordValidation.hasUppercase) missing.push("one uppercase letter");
//                 if (!passwordValidation.hasLowercase) missing.push("one lowercase letter");
//                 if (!passwordValidation.hasNumber) missing.push("one number");
//                 if (!passwordValidation.hasSpecialChar) missing.push("one special character");
//                 if (missing.length > 0) newErrors.password = `Password must include ${missing.join(", ")}`;
//             }
//             if (!form.confirmPassword.trim()) {
//                 newErrors.confirmPassword = "Confirm Password is required";
//             } else if (form.confirmPassword !== form.password) {
//                 newErrors.confirmPassword = "Passwords do not match";
//             }
//         }
//         if (s === 2) {
//             if (!form.courseId) newErrors.courseId = "Course is required";
//             if (!form.departmentId) newErrors.departmentId = "Department is required";
//             if (!form.secondary_institute_name?.trim()) newErrors.secondary_institute_name = "Institute Name is required";
//             if (!form.passing_out_year) newErrors.passing_out_year = "Passing Out Year is required";
//             if (!form.enrollment_number?.trim()) newErrors.enrollment_number = "Enrollment Number is required";
//         }
//         setErrors(newErrors);
//         return newErrors;
//     };

//     const goNext = () => {
//         const v = validateStep(step);
//         if (Object.keys(v).length === 0) setStep((p) => Math.min(2, p + 1));
//     };

//     const goBack = () => setStep((p) => Math.max(1, p - 1));

//     const handleSubmit = async () => {
//         const v = validateStep(2);
//         if (Object.keys(v).length > 0) return;

//         if (!url_id) {
//             toast.error("Registration link is missing. Please use the latest link shared by your institute.");
//             return;
//         }

//         // Trim email and enrollment_number before sending to backend
//         const trimmedEmail = (form.email || "").trim();
//         const trimmedEnrollmentNumber = (form.enrollment_number || "").trim();

//         const payload = {
//             url_id,

//             email: trimmedEmail,

//             firstname: form.firstname,
//             lastname: form.lastname,
//             first_name: form.firstname,
//             last_name: form.lastname,

//             phone: form.phone,
//             phone_number: form.phone,

//             password: form.password,
//             gender: form.gender,

//             course_id: form.courseId,
//             department_id: form.departmentId,
//             stream: form.stream || null,
//             secondary_institute_name: form.secondary_institute_name,
//             passing_out_year: form.passing_out_year,
//             admission_year: form.admission_year || null,
//             enrollment_number: trimmedEnrollmentNumber,
//         };

//         try {
//             setRegistrationLoading(true);
//             const response = await registerInstituteStudent(payload);
//             if (response?.success) {
//                 toast.success(response?.message || "Registration completed successfully.");
//                 navigate("/login");
//             } else {
//                 toast.error(response?.message || "Registration failed. Please try again.");
//             }
//         } catch (error) {
//             toast.error(
//                 error?.response?.data?.message ||
//                 error?.message ||
//                 "Registration failed. Please try again."
//             );
//         } finally {
//             setRegistrationLoading(false);
//         }
//     };

//     const variants = {
//         initial: { opacity: 0, y: 8 },
//         in: { opacity: 1, y: 0 },
//         out: { opacity: 0, y: -8 },
//     };

//     const genderOptions = [
//         { id: "Male", name: "Male" },
//         { id: "Female", name: "Female" },
//         { id: "Unisex", name: "Other" },
//     ];

//     return (
//         <div className="min-h-screen flex flex-col items-center justify-center px-3 py-6 sm:px-4">
//             {/* Skolar branding */}
//             <div className="fixed bottom-3 right-3 z-10">
//                 <img src={SkolarLogo2} alt="Skolar" className="w-16 h-auto opacity-90" />
//             </div>

//             <div className="w-full max-w-2xl bg-white rounded-2xl shadow-[0px_2px_6px_0px_#00000040] overflow-hidden">

//                 {/* Top header band */}
//                 <div className="bg-gradient-to-r from-blue-600 to-blue-500 px-5 py-4 md:px-6 md:py-5 text-white">
//                     <div className="flex items-center gap-2.5 mb-1">
//                         <div className="flex items-center justify-center bg-white/20 rounded-full p-1.5">
//                             <FiUserPlus size={16} />
//                         </div>
//                         <h2 className="text-base md:text-lg font-semibold tracking-tight">Student Registration</h2>
//                     </div>
//                     <p className="text-xs md:text-sm text-blue-100 pl-0.5 leading-5">
//                         {instituteName}
//                         {verifiedEmail && (
//                             <span className="ml-1.5 opacity-80 font-normal">· {verifiedEmail}</span>
//                         )}
//                     </p>
//                 </div>

//                 {/* Step indicator */}
//                 <div className="flex border-b border-gray-100">
//                     {[
//                         { num: 1, label: "Personal Details" },
//                         { num: 2, label: "Academic Info" },
//                     ].map(({ num, label }) => {
//                         const done = step > num;
//                         const active = step === num;
//                         return (
//                             <div
//                                 key={num}
//                                 className={`flex-1 flex items-center gap-2 px-4 md:px-5 py-2.5 md:py-3 transition-colors
//                                     ${active ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50/50" : ""}
//                                     ${done ? "text-green-600" : ""}
//                                     ${!active && !done ? "text-gray-400" : ""}
//                                 `}
//                             >
//                                 <span className={`w-5 h-5 md:w-6 md:h-6 rounded-full flex items-center justify-center text-[10px] md:text-xs font-bold flex-shrink-0
//                                     ${done ? "bg-green-500 text-white" : active ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-500"}
//                                 `}>
//                                     {done ? <FaCheck size={8} /> : num}
//                                 </span>
//                                 <span className="text-xs md:text-sm font-medium">{label}</span>
//                             </div>
//                         );
//                     })}
//                 </div>

//                 {/* Form body */}
//                 <div className="px-5 py-4 md:px-6 md:py-5">
//                     <AnimatePresence mode="wait">
//                         {step === 1 && (
//                             <motion.div
//                                 key="step1"
//                                 variants={variants}
//                                 initial="initial"
//                                 animate="in"
//                                 exit="out"
//                                 transition={{ duration: 0.18 }}
//                             >
//                                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 md:gap-y-4">
//                                     <InputField
//                                         size="small"
//                                         name="firstname"
//                                         label="First Name"
//                                         placeholder="Enter First Name"
//                                         leftIcon={<FiUser />}
//                                         value={form.firstname}
//                                         onChange={(e) => handleChange("firstname", e.target.value)}
//                                         error={errors.firstname}
//                                     />
//                                     <InputField
//                                         size="small"
//                                         name="lastname"
//                                         label="Last Name"
//                                         leftIcon={<FiUser />}
//                                         placeholder="Enter Last Name"
//                                         value={form.lastname}
//                                         onChange={(e) => handleChange("lastname", e.target.value)}
//                                         error={errors.lastname}
//                                     />
//                                     <InputField
//                                         size="small"
//                                         name="email"
//                                         label="Email"
//                                         leftIcon={<GoMail />}
//                                         placeholder="Enter Email"
//                                         type="email"
//                                         value={form.email}
//                                         readOnly
//                                         error={errors.email}
//                                     />
//                                     <InputField
//                                         leftIcon={<CiHashtag />}
//                                         size="small"
//                                         name="phone"
//                                         label="Phone Number"
//                                         placeholder="Enter Phone Number"
//                                         type="number"
//                                         value={form.phone}
//                                         onChange={(e) => handleChange("phone", e.target.value)}
//                                         error={errors.phone}
//                                     />
//                                     <CustomSelect
//                                         size="small"
//                                         data={genderOptions}
//                                         config={{ key: "id", label: "name" }}
//                                         label="Gender *"
//                                         defaultValue={
//                                             form.gender
//                                                 ? getOptionFromList(genderOptions, form.gender, "name", "id")
//                                                 : null
//                                         }
//                                         onSelect={(opt) => handleChange("gender", opt?.value || null)}
//                                         error={errors.gender}
//                                         leftIcon={<FiUser />}
//                                     />

//                                     <div className="hidden sm:block" />

//                                     <InputField
//                                         leftIcon={<IoKeyOutline />}
//                                         size="small"
//                                         name="password"
//                                         label="Set Password"
//                                         placeholder="Enter Password"
//                                         type="password"
//                                         value={form.password}
//                                         onChange={(e) => handleChange("password", e.target.value)}
//                                         error={errors.password}
//                                     />
//                                     <InputField
//                                         size="small"
//                                         leftIcon={<IoKeyOutline />}
//                                         name="confirmPassword"
//                                         label="Confirm Password"
//                                         placeholder="Re-enter Password"
//                                         type="password"
//                                         value={form.confirmPassword}
//                                         onChange={(e) => handleChange("confirmPassword", e.target.value)}
//                                         error={errors.confirmPassword}
//                                     />
//                                 </div>

//                                 {/* Password strength — compact 2-col grid */}
//                                 {form.password && (
//                                     <div className={`mt-3 rounded-lg border px-3 py-2.5 grid grid-cols-2 gap-x-4 gap-y-1.5 ${allPasswordValid ? "border-green-200 bg-green-50" : "border-gray-200 bg-gray-50"}`}>
//                                         {[
//                                             [passwordValidation.minLength, "Min 6 characters"],
//                                             [passwordValidation.hasUppercase, "Uppercase letter"],
//                                             [passwordValidation.hasLowercase, "Lowercase letter"],
//                                             [passwordValidation.hasNumber, "One number"],
//                                             [passwordValidation.hasSpecialChar, "Special character"],
//                                         ].map(([valid, text]) => (
//                                             <div key={text} className="flex items-center gap-1.5">
//                                                 {valid ? (
//                                                     <FaRegCircleCheck className="text-green-500 flex-shrink-0" size={11} />
//                                                 ) : (
//                                                     <LuCircleX className="text-red-400 flex-shrink-0" size={11} />
//                                                 )}
//                                                 <span className={`text-[11px] md:text-xs ${valid ? "text-green-700" : "text-gray-500"}`}>{text}</span>
//                                             </div>
//                                         ))}
//                                     </div>
//                                 )}
//                             </motion.div>
//                         )}

//                         {step === 2 && (
//                             <motion.div
//                                 key="step2"
//                                 variants={variants}
//                                 initial="initial"
//                                 animate="in"
//                                 exit="out"
//                                 transition={{ duration: 0.18 }}
//                             >
//                                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 md:gap-y-4">
//                                     <CustomSelect
//                                         size="small"
//                                         data={courses}
//                                         config={{ key: "id", label: "name" }}
//                                         label="Select Course *"
//                                         defaultValue={getOptionFromList(courses, form.courseId)}
//                                         onSelect={(opt) => handleChange("courseId", opt?.value || null)}
//                                         error={errors.courseId}
//                                     />
//                                     <CustomSelect
//                                         size="small"
//                                         data={departments}
//                                         config={{ key: "id", label: "name" }}
//                                         label="Select Department *"
//                                         defaultValue={getOptionFromList(departments, form.departmentId)}
//                                         onSelect={(opt) => handleChange("departmentId", opt?.value || null)}
//                                         error={errors.departmentId}
//                                     />
//                                     <InputField
//                                         size="small"
//                                         name="secondary_institute_name"
//                                         label="Institute Name *"
//                                         placeholder="Enter Institute Name"
//                                         value={form.secondary_institute_name}
//                                         onChange={(e) => handleChange("secondary_institute_name", e.target.value)}
//                                         error={errors.secondary_institute_name}
//                                         leftIcon={<BiSolidInstitution />}
//                                     />
//                                     <InputField
//                                         size="small"
//                                         name="enrollment_number"
//                                         label="Enrollment Number *"
//                                         placeholder="Enter Enrollment Number"
//                                         value={form.enrollment_number}
//                                         onChange={(e) => handleChange("enrollment_number", e.target.value)}
//                                         error={errors.enrollment_number}
//                                         leftIcon={<CiHashtag />}
//                                     />
//                                     <CustomSelect
//                                         size="small"
//                                         data={passingOutYears}
//                                         config={{ key: "id", label: "name" }}
//                                         label="Passing Out Year *"
//                                         defaultValue={getOptionFromList(passingOutYears, form.passing_out_year)}
//                                         onSelect={(opt) => handleChange("passing_out_year", opt?.value || null)}
//                                         error={errors.passing_out_year}
//                                     />
//                                     <CustomSelect
//                                         size="small"
//                                         data={admissionYears}
//                                         config={{ key: "id", label: "name" }}
//                                         label="Admission Year"
//                                         defaultValue={getOptionFromList(admissionYears, form.admission_year)}
//                                         onSelect={(opt) => handleChange("admission_year", opt?.value || null)}
//                                         error={errors.admission_year}
//                                     />
//                                     <div className="sm:col-span-2">
//                                         <InputField
//                                             size="small"
//                                             name="stream"
//                                             label="Stream (Optional)"
//                                             placeholder="Enter Your Stream (Optional)"
//                                             value={form.stream}
//                                             onChange={(e) => handleChange("stream", e.target.value)}
//                                             error={errors.stream}
//                                             leftIcon={<MdSubject />}
//                                         />
//                                     </div>
//                                 </div>
//                             </motion.div>
//                         )}
//                     </AnimatePresence>
//                 </div>

//                 {/* Footer actions */}
//                 <div className="border-t border-gray-100 px-5 md:px-6 py-3.5 flex items-center justify-between gap-3 bg-gray-50/50">
//                     {step === 1 ? (
//                         <button
//                             onClick={() => navigate("/login")}
//                             className="flex items-center gap-2 px-3 py-2 rounded-md text-xs md:text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer border-0 bg-transparent"
//                         >
//                             <FaArrowLeftLong size={13} />
//                             Back To Login
//                         </button>
//                     ) : (
//                         <button
//                             onClick={goBack}
//                             className="flex items-center gap-2 px-3 py-2 rounded-md text-xs md:text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer border-0 bg-transparent"
//                         >
//                             <FaArrowLeftLong size={13} />
//                             Back
//                         </button>
//                     )}

//                     {step < 2 ? (
//                         <button
//                             onClick={goNext}
//                             className="flex items-center gap-2 px-4 py-2 rounded-md bg-blue-600 text-white text-xs md:text-sm font-medium hover:bg-blue-700 transition-colors cursor-pointer"
//                         >
//                             Next <FaChevronRight size={11} />
//                         </button>
//                     ) : (
//                         <button
//                             type="button"
//                             onClick={handleSubmit}
//                             disabled={registrationLoading}
//                             className={`flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-blue-600 text-white text-xs md:text-sm font-medium hover:bg-blue-700 transition-colors ${registrationLoading ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
//                         >
//                             {registrationLoading ? "Please wait..." : "Register"}
//                         </button>
//                     )}
//                 </div>
//             </div>
//         </div>
//     );
// }

import { useEffect, useState } from "react";
import InputField from "../../components/InputField";
import CustomSelect from "../../components/Select";
import { motion, AnimatePresence } from "framer-motion";
import { FaCheck, FaChevronRight } from "react-icons/fa";
import { FaRegCircleCheck, FaArrowLeftLong } from "react-icons/fa6";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import {
    fetchRealCourses,
    fetchRealDepartments,
} from "../../api/institute/instituteApi";
import { registerInstituteStudent, getRegistrationStreams } from "../../api/auth/studentRegistration";
import SkolarLogo2 from "../../assets/skolar-logo-2.png";
import { FiUserPlus, FiUser } from "react-icons/fi";
import { GoMail } from "react-icons/go";
import { IoKeyOutline } from "react-icons/io5";
import { CiHashtag } from "react-icons/ci";
import { MdSubject } from "react-icons/md";
import { LuCircleX } from "react-icons/lu";

export default function InstituteStudentRegistrationForm({
    institute,
    email,
    otpData,
    url_id,
}) {
    const navigate = useNavigate();

    const instituteName =
        institute?.institute_name ||
        institute?.name ||
        otpData?.institute_name ||
        "Your Institute";

    const verifiedEmail = email || otpData?.email || "";

    const [form, setForm] = useState({
        firstname: "",
        lastname: "",
        email: verifiedEmail,
        phone: "",
        password: "",
        confirmPassword: "",
        courseId: null,
        departmentId: null,
        stream: null,
        passing_out_year: null,
        admission_year: null,
        enrollment_number: "",
        gender: null,
    });

    const [errors, setErrors] = useState({});
    const [courses, setCourses] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [streams, setStreams] = useState([]);
    const [passingOutYears, setPassingOutYears] = useState([]);
    const [admissionYears, setAdmissionYears] = useState([]);
    const [step, setStep] = useState(1);
    const [registrationLoading, setRegistrationLoading] = useState(false);

    useEffect(() => {
        setForm((prev) => ({
            ...prev,
            email: verifiedEmail,
        }));
    }, [verifiedEmail]);

    const getOptionFromList = (list, id, labelKey = "name", valueKey = "id") => {
        const found = list.find((item) => item[valueKey] === id);
        return found ? { value: found[valueKey], label: found[labelKey] } : null;
    };

    // Stream value stored as the literal name string; match by name for defaultValue
    const getStreamOption = (nameValue) => {
        if (!nameValue) return null;
        return { value: nameValue, label: nameValue };
    };

    const generateYears = () => [
        { id: 2023, name: "2023" },
        { id: 2024, name: "2024" },
        { id: 2025, name: "2025" },
        { id: 2026, name: "2026" },
        { id: 2027, name: "2027" },
        { id: 2028, name: "2028" },
    ];

    // Fetch courses, departments, years
    useEffect(() => {
        const load = async () => {
            try {
                const [coursesRes, departmentsRes] = await Promise.all([
                    fetchRealCourses(),
                    fetchRealDepartments(),
                ]);
                if (coursesRes?.success && Array.isArray(coursesRes.data)) setCourses(coursesRes.data);
                if (departmentsRes?.success && Array.isArray(departmentsRes.data)) setDepartments(departmentsRes.data);
                const years = generateYears();
                setPassingOutYears(years);
                setAdmissionYears(years);
            } catch (err) {
                console.error("Error fetching lists:", err);
            }
        };
        load();
    }, []);

    // Fetch streams using url_id as param
    useEffect(() => {
        if (!url_id) return;
        const loadStreams = async () => {
            try {
                const streamsRes = await getRegistrationStreams(url_id);
                if (streamsRes?.success && Array.isArray(streamsRes.data)) {
                    setStreams(streamsRes.data);
                }
            } catch (err) {
                console.error("Error fetching streams:", err);
            }
        };
        loadStreams();
    }, [url_id]);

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

    const allPasswordValid = Object.values(passwordValidation).every(Boolean);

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
            if (!form.gender) newErrors.gender = "Gender is required";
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
        }
        if (s === 2) {
            if (!form.courseId) newErrors.courseId = "Course is required";
            if (!form.departmentId) newErrors.departmentId = "Department is required";
            if (!form.passing_out_year) newErrors.passing_out_year = "Passing Out Year is required";
            if (!form.enrollment_number?.trim()) newErrors.enrollment_number = "Enrollment Number is required";
        }
        setErrors(newErrors);
        return newErrors;
    };

    const goNext = () => {
        const v = validateStep(step);
        if (Object.keys(v).length === 0) setStep((p) => Math.min(2, p + 1));
    };

    const goBack = () => setStep((p) => Math.max(1, p - 1));

    const handleSubmit = async () => {
        const v = validateStep(2);
        if (Object.keys(v).length > 0) return;

        if (!url_id) {
            toast.error("Registration link is missing. Please use the latest link shared by your institute.");
            return;
        }

        const trimmedFirstname = (form.firstname || "").trim();
        const trimmedLastname = (form.lastname || "").trim();
        const trimmedEmail = (form.email || "").trim();
        const trimmedPhone = (form.phone || "").trim();
        const trimmedPassword = (form.password || "").trim();
        const trimmedEnrollmentNumber = (form.enrollment_number || "").trim();
        const trimmedStream = (form.stream || "").trim() || null;

        const payload = {
            url_id,

            email: trimmedEmail,

            firstname: trimmedFirstname,
            lastname: trimmedLastname,
            first_name: trimmedFirstname,
            last_name: trimmedLastname,

            phone: trimmedPhone,
            phone_number: trimmedPhone,

            password: trimmedPassword,
            gender: form.gender,

            course_id: form.courseId,
            department_id: form.departmentId,
            stream: trimmedStream,
            passing_out_year: form.passing_out_year,
            admission_year: form.admission_year || null,
            enrollment_number: trimmedEnrollmentNumber,
        };

        try {
            setRegistrationLoading(true);
            const response = await registerInstituteStudent(payload);
            if (response?.success) {
                toast.success(response?.message || "Registration completed successfully.");
                navigate("/login");
            } else {
                toast.error(response?.message || "Registration failed. Please try again.");
            }
        } catch (error) {
            toast.error(
                error?.response?.data?.message ||
                error?.message ||
                "Registration failed. Please try again."
            );
        } finally {
            setRegistrationLoading(false);
        }
    };

    const variants = {
        initial: { opacity: 0, y: 8 },
        in: { opacity: 1, y: 0 },
        out: { opacity: 0, y: -8 },
    };

    const genderOptions = [
        { id: "Male", name: "Male" },
        { id: "Female", name: "Female" },
        { id: "Unisex", name: "Other" },
    ];

    // Both key and label use the stream name so the stored value IS the name
    const streamSelectData = streams.map((s) => ({ id: s.name, name: s.name }));

    return (
        <div className="min-h-screen flex flex-col items-center justify-center px-3 py-6 sm:px-4">
            {/* Skolar branding */}
            <div className="fixed bottom-3 right-3 z-10">
                <img src={SkolarLogo2} alt="Skolar" className="w-16 h-auto opacity-90" />
            </div>

            <div className="w-full max-w-2xl bg-white rounded-2xl shadow-[0px_2px_6px_0px_#00000040] overflow-hidden">

                {/* Top header band */}
                <div className="bg-gradient-to-r from-blue-600 to-blue-500 px-5 py-4 md:px-6 md:py-5 text-white">
                    <div className="flex items-center gap-2.5 mb-1">
                        <div className="flex items-center justify-center bg-white/20 rounded-full p-1.5">
                            <FiUserPlus size={16} />
                        </div>
                        <h2 className="text-base md:text-lg font-semibold tracking-tight">Student Registration</h2>
                    </div>
                    <p className="text-xs md:text-sm text-blue-100 pl-0.5 leading-5">
                        {instituteName}
                        {verifiedEmail && (
                            <span className="ml-1.5 opacity-80 font-normal">· {verifiedEmail}</span>
                        )}
                    </p>
                </div>

                {/* Step indicator */}
                <div className="flex border-b border-gray-100">
                    {[
                        { num: 1, label: "Personal Details" },
                        { num: 2, label: "Academic Info" },
                    ].map(({ num, label }) => {
                        const done = step > num;
                        const active = step === num;
                        return (
                            <div
                                key={num}
                                className={`flex-1 flex items-center gap-2 px-4 md:px-5 py-2.5 md:py-3 transition-colors
                                    ${active ? "text-blue-600 border-b-2 border-blue-600 bg-blue-50/50" : ""}
                                    ${done ? "text-green-600" : ""}
                                    ${!active && !done ? "text-gray-400" : ""}
                                `}
                            >
                                <span className={`w-5 h-5 md:w-6 md:h-6 rounded-full flex items-center justify-center text-[10px] md:text-xs font-bold flex-shrink-0
                                    ${done ? "bg-green-500 text-white" : active ? "bg-blue-600 text-white" : "bg-gray-200 text-gray-500"}
                                `}>
                                    {done ? <FaCheck size={8} /> : num}
                                </span>
                                <span className="text-xs md:text-sm font-medium">{label}</span>
                            </div>
                        );
                    })}
                </div>

                {/* Form body */}
                <div className="px-5 py-4 md:px-6 md:py-5">
                    <AnimatePresence mode="wait">
                        {step === 1 && (
                            <motion.div
                                key="step1"
                                variants={variants}
                                initial="initial"
                                animate="in"
                                exit="out"
                                transition={{ duration: 0.18 }}
                            >
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 md:gap-y-4">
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

                                    <div className="hidden sm:block" />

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

                                {/* Password strength — compact 2-col grid */}
                                {form.password && (
                                    <div className={`mt-3 rounded-lg border px-3 py-2.5 grid grid-cols-2 gap-x-4 gap-y-1.5 ${allPasswordValid ? "border-green-200 bg-green-50" : "border-gray-200 bg-gray-50"}`}>
                                        {[
                                            [passwordValidation.minLength, "Min 6 characters"],
                                            [passwordValidation.hasUppercase, "Uppercase letter"],
                                            [passwordValidation.hasLowercase, "Lowercase letter"],
                                            [passwordValidation.hasNumber, "One number"],
                                            [passwordValidation.hasSpecialChar, "Special character"],
                                        ].map(([valid, text]) => (
                                            <div key={text} className="flex items-center gap-1.5">
                                                {valid ? (
                                                    <FaRegCircleCheck className="text-green-500 flex-shrink-0" size={11} />
                                                ) : (
                                                    <LuCircleX className="text-red-400 flex-shrink-0" size={11} />
                                                )}
                                                <span className={`text-[11px] md:text-xs ${valid ? "text-green-700" : "text-gray-500"}`}>{text}</span>
                                            </div>
                                        ))}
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
                                transition={{ duration: 0.18 }}
                            >
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-3 md:gap-y-4">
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
                                        name="enrollment_number"
                                        label="Enrollment Number *"
                                        placeholder="Enter Enrollment Number"
                                        value={form.enrollment_number}
                                        onChange={(e) => handleChange("enrollment_number", e.target.value)}
                                        error={errors.enrollment_number}
                                        leftIcon={<CiHashtag />}
                                    />
                                    <CustomSelect
                                        size="small"
                                        data={passingOutYears}
                                        config={{ key: "id", label: "name" }}
                                        label="Passing Out Year *"
                                        defaultValue={getOptionFromList(passingOutYears, form.passing_out_year)}
                                        onSelect={(opt) => handleChange("passing_out_year", opt?.value || null)}
                                        error={errors.passing_out_year}
                                    />
                                    <CustomSelect
                                        size="small"
                                        data={admissionYears}
                                        config={{ key: "id", label: "name" }}
                                        label="Admission Year"
                                        defaultValue={getOptionFromList(admissionYears, form.admission_year)}
                                        onSelect={(opt) => handleChange("admission_year", opt?.value || null)}
                                        error={errors.admission_year}
                                    />
                                    <CustomSelect
                                        size="small"
                                        data={streamSelectData}
                                        config={{ key: "id", label: "name" }}
                                        label="Stream*"
                                        defaultValue={getStreamOption(form.stream)}
                                        onSelect={(opt) => handleChange("stream", opt?.value || null)}
                                        error={errors.stream}
                                        leftIcon={<MdSubject />}
                                    />
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                {/* Footer actions */}
                <div className="border-t border-gray-100 px-5 md:px-6 py-3.5 flex items-center justify-between gap-3 bg-gray-50/50">
                    {step === 1 ? (
                        <button
                            onClick={() => navigate("/login")}
                            className="flex items-center gap-2 px-3 py-2 rounded-md text-xs md:text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer border-0 bg-transparent"
                        >
                            <FaArrowLeftLong size={13} />
                            Back To Login
                        </button>
                    ) : (
                        <button
                            onClick={goBack}
                            className="flex items-center gap-2 px-3 py-2 rounded-md text-xs md:text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer border-0 bg-transparent"
                        >
                            <FaArrowLeftLong size={13} />
                            Back
                        </button>
                    )}

                    {step < 2 ? (
                        <button
                            onClick={goNext}
                            className="flex items-center gap-2 px-4 py-2 rounded-md bg-blue-600 text-white text-xs md:text-sm font-medium hover:bg-blue-700 transition-colors cursor-pointer"
                        >
                            Next <FaChevronRight size={11} />
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={registrationLoading}
                            className={`flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-blue-600 text-white text-xs md:text-sm font-medium hover:bg-blue-700 transition-colors ${registrationLoading ? "opacity-60 cursor-not-allowed" : "cursor-pointer"}`}
                        >
                            {registrationLoading ? "Please wait..." : "Register"}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}