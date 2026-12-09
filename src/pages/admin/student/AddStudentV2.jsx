// import { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import { toast } from "react-toastify";
// import { FiMail, FiUser, FiPhone, FiMapPin } from "react-icons/fi";
// import { HiOutlineIdentification, HiOutlineKey } from "react-icons/hi";
// import { TbLoader2 } from "react-icons/tb";

// import Rootlayout from "../../../components/RootLayout";
// import Button from "../../../components/Button";
// import InputField from "../../../components/InputField";
// import ImageUploader from "../../../components/ImageUploader";
// import CustomSelect from "../../../components/Select";
// import { getStudentDetailsV2, upsertStudent } from "../../../api/student/studentApi";
// import {
//   fetchInstitutes,
//   fetchRealCourses,
//   fetchRealDepartments,
// } from "../../../api/institute/instituteApi";
// import { VITE_IMG_BASE_URL } from "../../../config/configuration";

// export default function AddStudentV2() {
//   const navigate = useNavigate();

//   const [email, setEmail] = useState("");
//   const [isExistingStudent, setIsExistingStudent] = useState(false);

//   const [loadingLookup, setLoadingLookup] = useState(false);
//   const [formLoading, setFormLoading] = useState(false);
//   const [showForm, setShowForm] = useState(false);
//   const [submitting, setSubmitting] = useState(false);

//   const [institutes, setInstitutes] = useState([]);
//   const [allInstitutes, setAllInstitutes] = useState([]);
//   const [courses, setCourses] = useState([]);
//   const [departments, setDepartments] = useState([]);
//   const [admissionYears, setAdmissionYears] = useState([]);
//   const [passingYears, setPassingYears] = useState([]);

//   const [selectedInstituteIds, setSelectedInstituteIds] = useState([]);
//   const [selectedGender, setSelectedGender] = useState([]);

//   const [existingInstitutesDisplay, setExistingInstitutesDisplay] = useState([]);
//   const [error, setError] = useState("");

//   const [formData, setFormData] = useState({
//     first_name: "",
//     last_name: "",
//     email: "",
//     password: "",
//     phone_number: "",
//     address: "",
//     profile_pic: null,
//     department_id: [],
//     course_id: [],
//     profile_summary: "",
//     stream: "",
//     admission_year: "",
//     passing_out_year: "",
//     enrollment_number: "",
//   });

//   const genders = [
//     { id: "Male", name: "Male" },
//     { id: "Female", name: "Female" },
//     { id: "Unisex", name: "Unisex" },
//   ];

//   const generateRandomPassword = (length = 10) => {
//     const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$";
//     return Array.from({ length }, () =>
//       chars.charAt(Math.floor(Math.random() * chars.length))
//     ).join("");
//   };

//   const generateYears = () => {
//     const currentYear = new Date().getFullYear();
//     const admissionOptions = [];
//     const passingOptions = [];
//     for (let i = currentYear - 4; i <= currentYear; i++) admissionOptions.push(i);
//     for (let i = currentYear - 4; i <= currentYear + 4; i++) passingOptions.push(i);
//     setAdmissionYears(admissionOptions.map((y) => ({ id: y, name: String(y) })));
//     setPassingYears(passingOptions.map((y) => ({ id: y, name: String(y) })));
//   };

//   useEffect(() => {
//     generateYears();
//     fetchBaseData();

//     const defaultGender = ["Male"];
//     setSelectedGender(defaultGender);
//     setFormData((prev) => ({
//       ...prev,
//       gender: defaultGender.join(","),
//       password: generateRandomPassword(),
//     }));
//   }, []);

//   useEffect(() => {
//     console.log("all institutes:", allInstitutes);
//   }, [allInstitutes]);

//   const fetchBaseData = async () => {
//     try {
//       const [instRes, courseRes, deptRes] = await Promise.all([
//         fetchInstitutes(),
//         fetchRealCourses(),
//         fetchRealDepartments(),
//       ]);

//       const formattedInst =
//         instRes?.data?.rows
//           .filter((inst) => !inst.is_personal_subscription)
//           .map((inst) => ({
//             id: inst.child_institute_id,
//             name: inst.name,
//           })) || [];
//       setInstitutes(formattedInst);
//       // console.log("all institutes raw:", instRes?.data?.rows);
//       setAllInstitutes(
//         instRes?.data?.rows.map((inst) => ({
//           id: inst.child_institute_id,
//           name: inst.name,
//         })) || []
//       );
//       setCourses((courseRes?.data || []).map((c) => ({ id: c.id, name: c.name })));
//       setDepartments(
//         (deptRes?.data || []).map((d) => ({ id: d.id, name: d.name }))
//       );
//     } catch (err) {
//       console.error(err);
//       toast.error("Failed to load base data.");
//     }
//   };

//   const handleEmailChange = (e) => {
//     const value = e.target.value;
//     setEmail(value);
//     setError("");
//     setIsExistingStudent(false);
//     setExistingInstitutesDisplay([]);
//     setSelectedInstituteIds([]);
//     setShowForm(false);
//     setFormData((prev) => ({ ...prev, email: value }));
//   };

//   const hydrateFromExisting = (payload, inputEmail) => {
//     const user = payload.user;
//     const addData =
//       payload.student_additional_data || payload.user.student_additional_data;

//     setIsExistingStudent(true);

//     const instNames =
//       (payload.institutes || []).map((i) => i.name).filter(Boolean) || [];
//     setExistingInstitutesDisplay(instNames);

//     setFormData((prev) => ({
//       ...prev,
//       first_name: user.first_name || "",
//       last_name: user.last_name || "",
//       email: user.email || inputEmail,
//       phone_number: user.phone_number || "",
//       address: user.address || "",
//       profile_summary: user.profile_summary || "",
//       profile_pic: user.profile_pic || null,
//       stream: addData?.stream || "",
//       admission_year:
//         addData?.admission_year !== null && addData?.admission_year !== undefined
//           ? addData.admission_year
//           : "",
//       passing_out_year:
//         addData?.passing_out_year !== null &&
//           addData?.passing_out_year !== undefined
//           ? addData.passing_out_year
//           : "",
//       enrollment_number: addData?.enrollment_number || "",
//       password: "Set Already",
//       course_id: addData?.course_id ? [addData.course_id] : [],
//       department_id: addData?.department_id ? [addData.department_id] : [],
//     }));

//     const studentGender = user.gender ? [user.gender] : [];
//     setSelectedGender(studentGender);

//     const instituteIds = user.institute_id
//       ? String(user.institute_id)
//         .split(",")
//         .map((x) => parseInt(x.trim(), 10))
//         .filter((x) => !isNaN(x))
//       : [];
//     setSelectedInstituteIds(instituteIds);
//   };

//   const resetToNewStudent = (inputEmail) => {
//     setIsExistingStudent(false);
//     setExistingInstitutesDisplay([]);
//     setSelectedInstituteIds([]);

//     const defaultGender = ["Male"];
//     setSelectedGender(defaultGender);

//     setFormData({
//       first_name: "",
//       last_name: "",
//       email: inputEmail,
//       password: generateRandomPassword(),
//       phone_number: "",
//       address: "",
//       profile_pic: null,
//       department_id: [],
//       course_id: [],
//       profile_summary: "",
//       stream: "",
//       admission_year: "",
//       passing_out_year: "",
//       enrollment_number: "",
//     });
//   };

//   const handleLookup = async () => {
//     if (!email || !email.includes("@")) return;

//     try {
//       setLoadingLookup(true);
//       setError("");
//       setFormLoading(true);
//       setShowForm(false);

//       const res = await getStudentDetailsV2({ email });
//       if (res?.success && res.data?.user) {
//         hydrateFromExisting(res.data, email);
//         toast.info("Existing student found. You can update their details.");
//       } else {
//         resetToNewStudent(email);
//         toast.info("No existing student found. You can create a new one.");
//       }
//       setShowForm(true);
//     } catch (err) {
//       setError(err?.message || "Failed to fetch student.");
//       resetToNewStudent(email);
//       setShowForm(true);
//     } finally {
//       setLoadingLookup(false);
//       setFormLoading(false);
//     }
//   };

//   const handleFieldChange = (e) => {
//     const { name, value } = e.target;
//     if (name === "email") return;
//     setFormData((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleImageUploadSuccess = (imageUrl) => {
//     setFormData((prev) => ({ ...prev, profile_pic: imageUrl }));
//   };

//   const validateForm = () => {
//     const {
//       first_name,
//       last_name,
//       email: formEmail,
//       password,
//       phone_number,
//       address,
//       department_id,
//       profile_summary,
//     } = formData;

//     if (!first_name.trim() || !last_name.trim()) {
//       toast.error("Name is required.");
//       return false;
//     }
//     if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formEmail)) {
//       toast.error("Valid email is required.");
//       return false;
//     }
//     if (!isExistingStudent && !password.trim()) {
//       toast.error("Password is required for new student.");
//       return false;
//     }
//     if (!selectedInstituteIds.length && !existingInstitutesDisplay.length) {
//       toast.error("Institute is required.");
//       return false;
//     }
//     if (!/^\d{10}$/.test(phone_number)) {
//       toast.error("Valid 10-digit phone number is required.");
//       return false;
//     }
//     if (!address.trim()) {
//       toast.error("Address is required.");
//       return false;
//     }
//     if (!(department_id && department_id.length > 0)) {
//       toast.error("Department is required.");
//       return false;
//     }
//     if (!profile_summary.trim()) {
//       toast.error("Profile summary is required.");
//       return false;
//     }
//     return true;
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!validateForm()) return;

//     const payload = {
//       ...formData,
//       password: isExistingStudent ? undefined : formData.password,
//       department: formData.department_id[0] || "",
//       course: formData.course_id[0] || "",
//       institute_id: selectedInstituteIds.join(","),
//       gender: selectedGender.join(","),
//       profile_pic: formData.profile_pic || null,
//     };

//     try {
//       setSubmitting(true);
//       const res = await upsertStudent(payload);
//       if (res?.success) {
//         toast.success(
//           isExistingStudent ? "Student updated successfully." : "Student created successfully."
//         );

//       } else {
//         toast.error(res?.message || "Failed to save student.");
//       }
//     } catch (err) {
//       console.error(err);
//       toast.error(err?.response?.data?.message || err?.message || "Failed to save student.");
//     } finally {
//       setSubmitting(false);
//     }
//   };

//   const toSingleValue = (id) =>
//     id !== "" && id !== null && id !== undefined
//       ? { value: id, label: String(id) }
//       : null;

//   const toSingleValueFromList = (list, ids) => {
//     if (!ids || !ids.length) return null;
//     const id = ids[0];
//     const found = list.find((item) => item.id === id);
//     return found ? { value: found.id, label: found.name } : toSingleValue(id);
//   };

//   const toMultiValuesFromList = (list, ids) =>
//     (ids || []).map((id) => {
//       const found = list.find((item) => item.id === id);
//       return found ? { value: found.id, label: found.name } : { value: id, label: String(id) };
//     });

//   return (
//     <Rootlayout title="Add / Edit Student">
//       <div className="flex items-center justify-between mb-4">
//         <Button
//           type="button"
//           label="Go Back"
//           variant="secondary"
//           className="c-add-teacher-btn"
//           onClick={() => navigate(-1)}
//         />
//       </div>

//       <div className="max-w-5xl mx-auto bg-white rounded-lg shadow p-8 space-y-8">
//         {/* Step 1: Email lookup */}
//         <div className="space-y-4 border-b border-gray-100 pb-5">
//           <p className="text-base font-semibold text-gray-800">
//             1. Enter student email
//           </p>
//           <div className="flex flex-col sm:flex-row sm:items-end sm:gap-4 gap-3">
//             <div className="w-full sm:max-w-md">
//               <InputField
//                 name="student_email"
//                 label="Student Email"
//                 placeholder="student@example.com"
//                 value={email}
//                 onChange={handleEmailChange}
//                 type="email"
//                 error={error}
//                 leftIcon={<FiMail />}
//               />
//             </div>
//             <div className="flex gap-3">
//               <Button
//                 type="button"
//                 label={loadingLookup ? "Searching..." : "Search"}
//                 variant="primary"
//                 isLoading={loadingLookup}
//                 disabled={!email || !email.includes("@")}
//                 onClick={handleLookup}
//                 className="whitespace-nowrap"
//               />
//             </div>
//           </div>
//           {loadingLookup && (
//             <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
//               <TbLoader2 className="w-4 h-4 animate-spin" />
//               <span>Checking student in database…</span>
//             </div>
//           )}
//         </div>

//         {/* Step 2: Form, only after Search */}
//         {showForm && (
//           <form onSubmit={handleSubmit} className="space-y-8">
//             {formLoading ? (
//               <div className="flex items-center justify-center py-10 gap-2 text-gray-500">
//                 <TbLoader2 className="w-7 h-7 animate-spin" />
//                 <span className="text-base">Preparing form…</span>
//               </div>
//             ) : (
//               <>
//                 <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
//                   <p className="text-base font-semibold text-gray-800">
//                     2. {isExistingStudent ? "Update existing student" : "Create new student"}
//                   </p>
//                   {existingInstitutesDisplay.length > 0 && (
//                     <div className="flex flex-wrap gap-1.5 text-sm">
//                       <span className="text-gray-600 font-semibold mr-1">
//                         Institutes:
//                       </span>
//                       {existingInstitutesDisplay.map((name) => (
//                         <span
//                           key={name}
//                           className="inline-flex items-center px-3 py-0.5 rounded-full bg-gray-100 text-gray-900 border border-gray-300 text-sm"
//                         >
//                           {name}
//                         </span>
//                       ))}
//                     </div>
//                   )}
//                 </div>

//                 <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-base">
//                   <InputField
//                     label="First Name"
//                     name="first_name"
//                     value={formData.first_name}
//                     onChange={handleFieldChange}
//                     leftIcon={<FiUser />}
//                   />
//                   <InputField
//                     label="Last Name"
//                     name="last_name"
//                     value={formData.last_name}
//                     onChange={handleFieldChange}
//                     leftIcon={<FiUser />}
//                   />

//                   <InputField
//                     label="Email"
//                     name="email"
//                     type="email"
//                     value={formData.email}
//                     readOnly
//                     onChange={handleFieldChange}
//                     leftIcon={<FiMail />}
//                   />

//                   {isExistingStudent ? (
//                     <InputField
//                       label="Password"
//                       name="password"
//                       type="text"
//                       value={formData.password}
//                       readOnly
//                       leftIcon={<HiOutlineKey />}
//                     />
//                   ) : (
//                     <InputField
//                       label="Password"
//                       name="password"
//                       type="copy"
//                       value={formData.password}
//                       onChange={handleFieldChange}
//                       leftIcon={<HiOutlineKey />}
//                     />
//                   )}

//                   <CustomSelect
//                     label="Select Institute(s)"
//                     data={institutes}
//                     config={{ key: "id", label: "name" }}
//                     isMulti
//                     value={toMultiValuesFromList(institutes, selectedInstituteIds)}
//                     onSelect={(selected) => {
//                       const ids = (selected || []).map((opt) => opt.value);
//                       setSelectedInstituteIds(ids);
//                     }}
//                   />

//                   <InputField
//                     label="Phone Number"
//                     name="phone_number"
//                     value={formData.phone_number}
//                     onChange={handleFieldChange}
//                     leftIcon={<FiPhone />}
//                   />

//                   <CustomSelect
//                     label="Gender"
//                     data={genders}
//                     config={{ key: "id", label: "name" }}
//                     isMulti={false}
//                     value={
//                       selectedGender[0]
//                         ? { value: selectedGender[0], label: selectedGender[0] }
//                         : null
//                     }
//                     onSelect={(opt) => {
//                       setSelectedGender(opt ? [opt.value] : []);
//                     }}
//                   />

//                   <InputField
//                     label="Address"
//                     name="address"
//                     value={formData.address}
//                     onChange={handleFieldChange}
//                     leftIcon={<FiMapPin />}
//                   />

//                   <CustomSelect
//                     label="Department"
//                     data={departments}
//                     config={{ key: "id", label: "name" }}
//                     isMulti={false}
//                     value={toSingleValueFromList(departments, formData.department_id)}
//                     onSelect={(opt) =>
//                       setFormData((prev) => ({
//                         ...prev,
//                         department_id: opt ? [opt.value] : [],
//                       }))
//                     }
//                   />

//                   <CustomSelect
//                     label="Course"
//                     data={courses}
//                     config={{ key: "id", label: "name" }}
//                     isMulti={false}
//                     value={toSingleValueFromList(courses, formData.course_id)}
//                     onSelect={(opt) =>
//                       setFormData((prev) => ({
//                         ...prev,
//                         course_id: opt ? [opt.value] : [],
//                       }))
//                     }
//                   />

//                   <InputField
//                     label="Stream"
//                     name="stream"
//                     value={formData.stream}
//                     onChange={handleFieldChange}
//                     leftIcon={<HiOutlineIdentification />}
//                   />

//                   <InputField
//                     label="Enrollment Number"
//                     name="enrollment_number"
//                     value={formData.enrollment_number}
//                     onChange={handleFieldChange}
//                     leftIcon={<HiOutlineIdentification />}
//                   />

//                   <CustomSelect
//                     label="Admission Year"
//                     data={admissionYears}
//                     config={{ key: "id", label: "name" }}
//                     isMulti={false}
//                     value={
//                       formData.admission_year
//                         ? {
//                           value: formData.admission_year,
//                           label: String(formData.admission_year),
//                         }
//                         : null
//                     }
//                     onSelect={(opt) =>
//                       setFormData((prev) => ({
//                         ...prev,
//                         admission_year: opt ? opt.value : "",
//                       }))
//                     }
//                   />

//                   <CustomSelect
//                     label="Passing Out Year"
//                     data={passingYears}
//                     config={{ key: "id", label: "name" }}
//                     isMulti={false}
//                     value={
//                       formData.passing_out_year
//                         ? {
//                           value: formData.passing_out_year,
//                           label: String(formData.passing_out_year),
//                         }
//                         : null
//                     }
//                     onSelect={(opt) =>
//                       setFormData((prev) => ({
//                         ...prev,
//                         passing_out_year: opt ? opt.value : "",
//                       }))
//                     }
//                   />
//                 </div>

//                 <InputField
//                   label="Profile Summary"
//                   name="profile_summary"
//                   value={formData.profile_summary}
//                   onChange={handleFieldChange}
//                   isTextarea
//                 />

//                 <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
//                   <ImageUploader
//                     initialImageUrl={
//                       formData.profile_pic
//                         ? `${VITE_IMG_BASE_URL}${formData.profile_pic}`
//                         : undefined
//                     }
//                     onUploadSuccess={handleImageUploadSuccess}
//                   />

//                   <div className="md:text-right w-full md:w-auto">
//                     <Button
//                       type="submit"
//                       label={
//                         isExistingStudent
//                           ? "Update Student"
//                           : "Save Student"
//                       }
//                       variant="primary"
//                       className="w-full md:w-[240px]"
//                       isLoading={submitting}
//                       disabled={submitting}
//                     />
//                   </div>
//                 </div>
//               </>
//             )}
//           </form>
//         )}
//       </div>
//     </Rootlayout>
//   );
// }

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FiMail, FiUser, FiPhone, FiMapPin } from "react-icons/fi";
import { HiOutlineIdentification, HiOutlineKey } from "react-icons/hi";
import { TbLoader2 } from "react-icons/tb";

import Rootlayout from "../../../components/RootLayout";
import Button from "../../../components/Button";
import InputField from "../../../components/InputField";
import ImageUploader from "../../../components/ImageUploader";
import CustomSelect from "../../../components/Select";
import {
  getStudentDetailsV2,
  upsertStudent,
} from "../../../api/student/studentApi";
import {
  fetchInstitutes,
  fetchRealCourses,
  fetchRealDepartments,
} from "../../../api/institute/instituteApi";
import { VITE_IMG_BASE_URL } from "../../../config/configuration";

export default function AddStudentV2() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [isExistingStudent, setIsExistingStudent] = useState(false);
  const [loadingLookup, setLoadingLookup] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [institutes, setInstitutes] = useState([]);
  const [allInstitutes, setAllInstitutes] = useState([]);
  const [courses, setCourses] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [admissionYears, setAdmissionYears] = useState([]);
  const [passingYears, setPassingYears] = useState([]);

  const [selectedInstituteIds, setSelectedInstituteIds] = useState([]);
  const [selectedGender, setSelectedGender] = useState([]);

  const [existingInstitutesDisplay, setExistingInstitutesDisplay] =
    useState([]);

  const [error, setError] = useState("");
  const [nonStudentMessage, setNonStudentMessage] = useState("");
  const [nonStudentType, setNonStudentType] = useState("");

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
    phone_number: "",
    address: "",
    profile_pic: null,
    department_id: [],
    course_id: [],
    profile_summary: "",
    stream: "",
    admission_year: "",
    passing_out_year: "",
    enrollment_number: "",
  });

  const genders = [
    { id: "Male", name: "Male" },
    { id: "Female", name: "Female" },
    { id: "Unisex", name: "Unisex" },
  ];

  const generateRandomPassword = (length = 10) => {
    const chars =
      "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$";

    return Array.from({ length }, () =>
      chars.charAt(Math.floor(Math.random() * chars.length))
    ).join("");
  };

  const generateYears = () => {
    const currentYear = new Date().getFullYear();

    const admissionOptions = [];
    const passingOptions = [];

    for (let i = currentYear - 4; i <= currentYear; i++) {
      admissionOptions.push(i);
    }

    for (let i = currentYear - 4; i <= currentYear + 4; i++) {
      passingOptions.push(i);
    }

    setAdmissionYears(
      admissionOptions.map((y) => ({
        id: y,
        name: String(y),
      }))
    );

    setPassingYears(
      passingOptions.map((y) => ({
        id: y,
        name: String(y),
      }))
    );
  };

  useEffect(() => {
    generateYears();
    fetchBaseData();

    const defaultGender = ["Male"];

    setSelectedGender(defaultGender);

    setFormData((prev) => ({
      ...prev,
      gender: defaultGender.join(","),
      password: generateRandomPassword(),
    }));
  }, []);

  useEffect(() => {
    console.log("all institutes:", allInstitutes);
  }, [allInstitutes]);

  const fetchBaseData = async () => {
    try {
      const [instRes, courseRes, deptRes] = await Promise.all([
        fetchInstitutes(),
        fetchRealCourses(),
        fetchRealDepartments(),
      ]);

      const formattedInst =
        instRes?.data?.rows
          ?.filter((inst) => !inst.is_personal_subscription)
          ?.map((inst) => ({
            id: inst.child_institute_id,
            name: inst.name,
          })) || [];

      setInstitutes(formattedInst);

      setAllInstitutes(
        instRes?.data?.rows?.map((inst) => ({
          id: inst.child_institute_id,
          name: inst.name,
        })) || []
      );

      setCourses(
        (courseRes?.data || []).map((c) => ({
          id: c.id,
          name: c.name,
        }))
      );

      setDepartments(
        (deptRes?.data || []).map((d) => ({
          id: d.id,
          name: d.name,
        }))
      );
    } catch (err) {
      console.error(err);
      toast.error("Failed to load base data.");
    }
  };

  const handleEmailChange = (e) => {
    const value = e.target.value;

    setEmail(value);
    setError("");
    setNonStudentMessage("");
    setNonStudentType("");
    setIsExistingStudent(false);
    setExistingInstitutesDisplay([]);
    setSelectedInstituteIds([]);
    setShowForm(false);

    setFormData((prev) => ({
      ...prev,
      email: value,
    }));
  };

  const hydrateFromExisting = (payload, inputEmail) => {
    const user = payload.user;

    const addData =
      payload.student_additional_data ||
      payload.user.student_additional_data;

    setIsExistingStudent(true);

    const instNames =
      (payload.institutes || [])
        .map((i) => i.name)
        .filter(Boolean) || [];

    setExistingInstitutesDisplay(instNames);

    setFormData((prev) => ({
      ...prev,
      first_name: user.first_name || "",
      last_name: user.last_name || "",
      email: user.email || inputEmail,
      phone_number: user.phone_number || "",
      address: user.address || "",
      profile_summary: user.profile_summary || "",
      profile_pic: user.profile_pic || null,
      stream: addData?.stream || "",
      admission_year:
        addData?.admission_year !== null &&
          addData?.admission_year !== undefined
          ? addData.admission_year
          : "",
      passing_out_year:
        addData?.passing_out_year !== null &&
          addData?.passing_out_year !== undefined
          ? addData.passing_out_year
          : "",
      enrollment_number: addData?.enrollment_number || "",
      password: "Set Already",
      course_id: addData?.course_id ? [addData.course_id] : [],
      department_id: addData?.department_id
        ? [addData.department_id]
        : [],
    }));

    const studentGender = user.gender ? [user.gender] : [];

    setSelectedGender(studentGender);

    const instituteIds = user.institute_id
      ? String(user.institute_id)
        .split(",")
        .map((x) => parseInt(x.trim(), 10))
        .filter((x) => !isNaN(x))
      : [];

    setSelectedInstituteIds(instituteIds);
  };

  const resetToNewStudent = (inputEmail) => {
    setIsExistingStudent(false);
    setExistingInstitutesDisplay([]);
    setSelectedInstituteIds([]);
    setNonStudentMessage("");
    setNonStudentType("");

    const defaultGender = ["Male"];

    setSelectedGender(defaultGender);

    setFormData({
      first_name: "",
      last_name: "",
      email: inputEmail,
      password: generateRandomPassword(),
      phone_number: "",
      address: "",
      profile_pic: null,
      department_id: [],
      course_id: [],
      profile_summary: "",
      stream: "",
      admission_year: "",
      passing_out_year: "",
      enrollment_number: "",
    });
  };

  const handleLookup = async () => {
    if (!email || !email.includes("@")) return;

    try {
      setLoadingLookup(true);
      setError("");
      setNonStudentMessage("");
      setNonStudentType("");
      setFormLoading(true);
      setShowForm(false);
      setIsExistingStudent(false);

      const res = await getStudentDetailsV2({ email });

      const response =
        res?.is_student !== undefined
          ? res
          : res?.data?.is_student !== undefined
            ? res.data
            : res;

      console.log("Student lookup response:", response);

      if (response?.is_student === false) {
        setShowForm(false);
        setIsExistingStudent(false);
        setExistingInstitutesDisplay([]);
        setSelectedInstituteIds([]);

        const userType = response?.user_type || "non_student";

        let message = "This user is not a student.";

        if (userType === "teacher") {
          message = "This user is a teacher.";
        } else if (userType === "institute_admin") {
          message = "This user is an institute admin.";
        } else if (userType === "non_student") {
          message = "This user is not a student.";
        } else if (response?.message) {
          message = response.message;
        }

        setNonStudentType(userType);
        setNonStudentMessage(message);

        return;
      }

      if (
        response?.is_student === true &&
        response?.data?.user
      ) {
        hydrateFromExisting(response.data, email);

        setShowForm(true);

        toast.info(
          "Existing student found. You can update their details."
        );

        return;
      }

      if (
        response?.success === true &&
        response?.data?.user &&
        response?.is_student !== false
      ) {
        hydrateFromExisting(response.data, email);

        setShowForm(true);

        toast.info(
          "Existing student found. You can update their details."
        );

        return;
      }

      resetToNewStudent(email);

      setShowForm(true);

      toast.info(
        "No existing student found. You can create a new one."
      );
    } catch (err) {
      console.error("Student lookup error:", err);

      const errorResponse =
        err?.response?.data?.is_student !== undefined
          ? err.response.data
          : err?.response?.data?.data?.is_student !== undefined
            ? err.response.data.data
            : null;

      if (errorResponse?.is_student === false) {
        setShowForm(false);
        setIsExistingStudent(false);

        const userType =
          errorResponse?.user_type || "non_student";

        let message =
          errorResponse?.message ||
          "This user is not a student.";

        if (userType === "teacher") {
          message = "This user is a teacher.";
        } else if (userType === "institute_admin") {
          message = "This user is an institute admin.";
        }

        setNonStudentType(userType);
        setNonStudentMessage(message);

        return;
      }

      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Failed to fetch student."
      );

      resetToNewStudent(email);
      setShowForm(true);
    } finally {
      setLoadingLookup(false);
      setFormLoading(false);
    }
  };

  const handleFieldChange = (e) => {
    const { name, value } = e.target;

    if (name === "email") return;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageUploadSuccess = (imageUrl) => {
    setFormData((prev) => ({
      ...prev,
      profile_pic: imageUrl,
    }));
  };

  const validateForm = () => {
    const {
      first_name,
      last_name,
      email: formEmail,
      password,
      phone_number,
      address,
      department_id,
      profile_summary,
    } = formData;

    if (!first_name.trim() || !last_name.trim()) {
      toast.error("Name is required.");
      return false;
    }

    if (
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formEmail)
    ) {
      toast.error("Valid email is required.");
      return false;
    }

    if (!isExistingStudent && !password.trim()) {
      toast.error("Password is required for new student.");
      return false;
    }

    if (
      !selectedInstituteIds.length &&
      !existingInstitutesDisplay.length
    ) {
      toast.error("Institute is required.");
      return false;
    }

    if (!/^\d{10}$/.test(phone_number)) {
      toast.error("Valid 10-digit phone number is required.");
      return false;
    }

    if (!address.trim()) {
      toast.error("Address is required.");
      return false;
    }

    if (!(department_id && department_id.length > 0)) {
      toast.error("Department is required.");
      return false;
    }

    if (!profile_summary.trim()) {
      toast.error("Profile summary is required.");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    const payload = {
      ...formData,
      password: isExistingStudent
        ? undefined
        : formData.password,
      department: formData.department_id[0] || "",
      course: formData.course_id[0] || "",
      institute_id: selectedInstituteIds.join(","),
      gender: selectedGender.join(","),
      profile_pic: formData.profile_pic || null,
    };

    try {
      setSubmitting(true);

      const res = await upsertStudent(payload);

      if (res?.success) {
        toast.success(
          isExistingStudent
            ? "Student updated successfully."
            : "Student created successfully."
        );
      } else {
        toast.error(
          res?.message || "Failed to save student."
        );
      }
    } catch (err) {
      console.error(err);

      toast.error(
        err?.response?.data?.message ||
        err?.message ||
        "Failed to save student."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const toSingleValue = (id) =>
    id !== "" &&
      id !== null &&
      id !== undefined
      ? {
        value: id,
        label: String(id),
      }
      : null;

  const toSingleValueFromList = (list, ids) => {
    if (!ids || !ids.length) return null;

    const id = ids[0];

    const found = list.find(
      (item) => item.id === id
    );

    return found
      ? {
        value: found.id,
        label: found.name,
      }
      : toSingleValue(id);
  };

  const toMultiValuesFromList = (list, ids) =>
    (ids || []).map((id) => {
      const found = list.find(
        (item) => item.id === id
      );

      return found
        ? {
          value: found.id,
          label: found.name,
        }
        : {
          value: id,
          label: String(id),
        };
    });

  return (
    <Rootlayout title="Add / Edit Student">
      <div className="flex items-center justify-between mb-4">
        <Button
          type="button"
          label="Go Back"
          variant="secondary"
          className="c-add-teacher-btn"
          onClick={() => navigate(-1)}
        />
      </div>

      <div className="max-w-5xl mx-auto bg-white rounded-lg shadow p-8 space-y-8">
        <div className="space-y-4 border-b border-gray-100 pb-5">
          <p className="text-base font-semibold text-gray-800">
            1. Enter student email
          </p>

          <div className="flex flex-col sm:flex-row sm:items-end sm:gap-4 gap-3">
            <div className="w-full sm:max-w-md">
              <InputField
                name="student_email"
                label="Student Email"
                placeholder="student@example.com"
                value={email}
                onChange={handleEmailChange}
                type="email"
                error={error}
                leftIcon={<FiMail />}
              />
            </div>

            <div className="flex gap-3">
              <Button
                type="button"
                label={
                  loadingLookup
                    ? "Searching..."
                    : "Search"
                }
                variant="primary"
                isLoading={loadingLookup}
                disabled={
                  !email || !email.includes("@")
                }
                onClick={handleLookup}
                className="whitespace-nowrap"
              />
            </div>
          </div>

          {loadingLookup && (
            <div className="flex items-center gap-2 text-sm text-gray-500 mt-1">
              <TbLoader2 className="w-4 h-4 animate-spin" />
              <span>
                Checking student in database…
              </span>
            </div>
          )}

          {nonStudentMessage && (
            <div className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-4">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700">
                  <FiUser className="w-4 h-4" />
                </div>

                <div>
                  <p className="text-sm font-semibold text-amber-900">
                    Student form unavailable
                  </p>

                  <p className="mt-1 text-sm text-amber-800">
                    {nonStudentMessage}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="space-y-8"
          >
            {formLoading ? (
              <div className="flex items-center justify-center py-10 gap-2 text-gray-500">
                <TbLoader2 className="w-7 h-7 animate-spin" />
                <span className="text-base">
                  Preparing form…
                </span>
              </div>
            ) : (
              <>
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                  <p className="text-base font-semibold text-gray-800">
                    2.{" "}
                    {isExistingStudent
                      ? "Update existing student"
                      : "Create new student"}
                  </p>

                  {existingInstitutesDisplay.length >
                    0 && (
                      <div className="flex flex-wrap gap-1.5 text-sm">
                        <span className="text-gray-600 font-semibold mr-1">
                          Institutes:
                        </span>

                        {existingInstitutesDisplay.map(
                          (name) => (
                            <span
                              key={name}
                              className="inline-flex items-center px-3 py-0.5 rounded-full bg-gray-100 text-gray-900 border border-gray-300 text-sm"
                            >
                              {name}
                            </span>
                          )
                        )}
                      </div>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-base">
                  <InputField
                    label="First Name"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleFieldChange}
                    leftIcon={<FiUser />}
                  />

                  <InputField
                    label="Last Name"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleFieldChange}
                    leftIcon={<FiUser />}
                  />

                  <InputField
                    label="Email"
                    name="email"
                    type="email"
                    value={formData.email}
                    readOnly
                    onChange={handleFieldChange}
                    leftIcon={<FiMail />}
                  />

                  {isExistingStudent ? (
                    <InputField
                      label="Password"
                      name="password"
                      type="text"
                      value={formData.password}
                      readOnly
                      leftIcon={<HiOutlineKey />}
                    />
                  ) : (
                    <InputField
                      label="Password"
                      name="password"
                      type="copy"
                      value={formData.password}
                      onChange={handleFieldChange}
                      leftIcon={<HiOutlineKey />}
                    />
                  )}

                  <CustomSelect
                    label="Select Institute(s)"
                    data={institutes}
                    config={{
                      key: "id",
                      label: "name",
                    }}
                    isMulti
                    value={toMultiValuesFromList(
                      institutes,
                      selectedInstituteIds
                    )}
                    onSelect={(selected) => {
                      const ids = (selected || []).map(
                        (opt) => opt.value
                      );

                      setSelectedInstituteIds(ids);
                    }}
                  />

                  <InputField
                    label="Phone Number"
                    name="phone_number"
                    value={formData.phone_number}
                    onChange={handleFieldChange}
                    leftIcon={<FiPhone />}
                  />

                  <CustomSelect
                    label="Gender"
                    data={genders}
                    config={{
                      key: "id",
                      label: "name",
                    }}
                    isMulti={false}
                    value={
                      selectedGender[0]
                        ? {
                          value: selectedGender[0],
                          label: selectedGender[0],
                        }
                        : null
                    }
                    onSelect={(opt) => {
                      setSelectedGender(
                        opt ? [opt.value] : []
                      );
                    }}
                  />

                  <InputField
                    label="Address"
                    name="address"
                    value={formData.address}
                    onChange={handleFieldChange}
                    leftIcon={<FiMapPin />}
                  />

                  <CustomSelect
                    label="Department"
                    data={departments}
                    config={{
                      key: "id",
                      label: "name",
                    }}
                    isMulti={false}
                    value={toSingleValueFromList(
                      departments,
                      formData.department_id
                    )}
                    onSelect={(opt) =>
                      setFormData((prev) => ({
                        ...prev,
                        department_id: opt
                          ? [opt.value]
                          : [],
                      }))
                    }
                  />

                  <CustomSelect
                    label="Course"
                    data={courses}
                    config={{
                      key: "id",
                      label: "name",
                    }}
                    isMulti={false}
                    value={toSingleValueFromList(
                      courses,
                      formData.course_id
                    )}
                    onSelect={(opt) =>
                      setFormData((prev) => ({
                        ...prev,
                        course_id: opt
                          ? [opt.value]
                          : [],
                      }))
                    }
                  />

                  <InputField
                    label="Stream"
                    name="stream"
                    value={formData.stream}
                    onChange={handleFieldChange}
                    leftIcon={
                      <HiOutlineIdentification />
                    }
                  />

                  <InputField
                    label="Enrollment Number"
                    name="enrollment_number"
                    value={
                      formData.enrollment_number
                    }
                    onChange={handleFieldChange}
                    leftIcon={
                      <HiOutlineIdentification />
                    }
                  />

                  <CustomSelect
                    label="Admission Year"
                    data={admissionYears}
                    config={{
                      key: "id",
                      label: "name",
                    }}
                    isMulti={false}
                    value={
                      formData.admission_year
                        ? {
                          value:
                            formData.admission_year,
                          label: String(
                            formData.admission_year
                          ),
                        }
                        : null
                    }
                    onSelect={(opt) =>
                      setFormData((prev) => ({
                        ...prev,
                        admission_year: opt
                          ? opt.value
                          : "",
                      }))
                    }
                  />

                  <CustomSelect
                    label="Passing Out Year"
                    data={passingYears}
                    config={{
                      key: "id",
                      label: "name",
                    }}
                    isMulti={false}
                    value={
                      formData.passing_out_year
                        ? {
                          value:
                            formData.passing_out_year,
                          label: String(
                            formData.passing_out_year
                          ),
                        }
                        : null
                    }
                    onSelect={(opt) =>
                      setFormData((prev) => ({
                        ...prev,
                        passing_out_year: opt
                          ? opt.value
                          : "",
                      }))
                    }
                  />
                </div>

                <InputField
                  label="Profile Summary"
                  name="profile_summary"
                  value={formData.profile_summary}
                  onChange={handleFieldChange}
                  isTextarea
                />

                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <ImageUploader
                    initialImageUrl={
                      formData.profile_pic
                        ? `${VITE_IMG_BASE_URL}${formData.profile_pic}`
                        : undefined
                    }
                    onUploadSuccess={
                      handleImageUploadSuccess
                    }
                  />

                  <div className="md:text-right w-full md:w-auto">
                    <Button
                      type="submit"
                      label={
                        isExistingStudent
                          ? "Update Student"
                          : "Save Student"
                      }
                      variant="primary"
                      className="w-full md:w-[240px]"
                      isLoading={submitting}
                      disabled={submitting}
                    />
                  </div>
                </div>
              </>
            )}
          </form>
        )}
      </div>
    </Rootlayout>
  );
}