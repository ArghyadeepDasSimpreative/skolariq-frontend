// import React, { useState, useEffect } from 'react';
// import RootLayout from '../../../components/RootLayout';
// import InputField from '../../../components/InputField';
// import MultiSelectDropdown from '../../../components/MultiSelectDropdown';
// import { fetchInstitutes } from '../../../api/institute/instituteApi';
// import { createAssessmentQuestionsBank, createAssessment } from '../../../api/assessment/assessmentApi'
// import { useSelector } from 'react-redux';
// import { toast } from 'react-toastify';
// import { VITE_BASE_URL } from '../../../config/configuration';
// import Button from '../../../components/Button';
// import QuestionPopup from '../../../components/QuestionPopup';
// import { useNavigate } from 'react-router-dom';
// import TextEditor from '../../../components/TextEditor';
// import AutoSelectQuestions from '../../../components/AutoSelectQuestions';

// function CreateTest() {
//   const navigate = useNavigate();
//   const { userData } = useSelector((state) => state.auth);
//   const [isLoading, setIsLoading] = useState(false);
//   const [showPopup, setShowPopup] = useState(false);
//   const [popupData, setPopupData] = useState({
//     institute_id: null,
//     levels: [],
//     totalQuestions: 0,
//     totalMarks: 0,
//   });

//   const [activeTab, setActiveTab] = useState('basic');
//   const [formErrors, setFormErrors] = useState({});
//   const [institutes, setInstitutes] = useState([]);
//   const [lavel1, setLavel1] = useState([]);
//   const [lavel2, setLavel2] = useState([]);
//   const [lavel3, setLavel3] = useState([]);
//   const [lavel4, setLavel4] = useState([]);
//   const [formData, setFormData] = useState({
//     assessmentType: '',
//     question_selection_rule: 'manual',
//     sections: [
//       {
//         section_name: '',
//         level1: '',
//         level2: '',
//         level3: '',
//         level4: '',
//         total_question_no: '',
//         total_marks: '',
//         duration: '',
//         question_selection_rule: 'manual',
//       },
//     ],
//     // common fields
//     institute_id: [userData.selectedInstituteId] || 0,
//     test_name: '',
//     test_creater_id: userData?.user_id || 1,
//     start_date: '',
//     end_date: '',
//     question_bank_id: '',
//     result_display_type: 'No result',
//     questions: [],
//     assessment_information: ''
//   });
//   const [showAutoSelectionSection, setShowAutoSelectionSection] = useState([]);



//   /* Fetch Institute*/
//   const fetchInstitutesData = async () => {
//     try {
//       const { data } = await fetchInstitutes();
//       const formattedData = data?.rows?.map(institute => ({
//         id: institute.child_institute_id,
//         name: institute.name
//       })) || [];
//       // Add "Global" option at the beginning
//       const globalOption = { id: 0, name: 'Global' };
//       const finalData = [globalOption, ...formattedData];
//       setInstitutes(finalData);
//     } catch (error) {
//       console.error("Error fetching institutes:", error);
//       toast.error("Failed to fetch institutes.");
//     }
//   };

//   const fetchLevels = async () => {
//     const token = localStorage.getItem('access_token');
//     try {
//       const response = await fetch(`${VITE_BASE_URL}/child-institutes/all-levels`, {
//         headers: {
//           'Content-Type': 'application/json',
//           'Authorization': `Bearer ${token}`,
//         },
//       });

//       const data = await response.json();
//       if (!response.ok) {
//         throw new Error(data?.message || 'Failed to fetch levels');
//       }

//       if (Array.isArray(data.data.tree)) {
//         const topLevelOnly = data.data.tree.map(node => ({
//           id: node.id || Date.now() + Math.random(),
//           name: node.name || '', // Add other relevant properties if needed
//         }));
//         setLavel1(topLevelOnly);
//       } else {
//         throw new Error('Invalid data format: Expected an array of levels');
//       }
//     } catch (error) {
//       toast.error(`Error fetching levels: ${error.message}`);
//     }
//   };

//   useEffect(() => {
//     fetchInstitutesData();
//     fetchLevels();
//   }, []);

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({
//       ...prev,
//       [name]: value,
//     }));
//   };

//   const handelLavel1 = async (levelId) => {
//     setLavel2([]);
//     setLavel3([]);
//     setLavel4([]);
//     const token = localStorage.getItem('access_token');
//     try {
//       const response = await fetch(`${VITE_BASE_URL}/child-institutes/get-level?level_id=${levelId}`, {
//         method: 'GET',
//         headers: {
//           'Content-Type': 'application/json',
//           'Authorization': `Bearer ${token}`,
//         },
//       });

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data?.message || 'Failed to fetch level details');
//       }

//       // Do something with data (e.g., set state)
//       const formattedData = data?.data[0]?.sublevels?.map(lavel => ({
//         id: lavel.id,
//         name: lavel.name
//       })) || [];
//       if (formattedData.length > 0) {
//         setLavel2(formattedData);
//       } else {
//         // toast.error('No sublevels found!');
//         setLavel2(formattedData);
//       }
//     } catch (error) {
//       console.error('Error fetching level details:', error.message);
//       toast.error('Failed to fetch level details');
//     }
//   };

//   const handelLavel2 = async (levelId) => {
//     setLavel3([]);
//     setLavel4([]);
//     const token = localStorage.getItem('access_token');
//     try {
//       const response = await fetch(`${VITE_BASE_URL}/child-institutes/get-level?level_id=${levelId}`, {
//         method: 'GET',
//         headers: {
//           'Content-Type': 'application/json',
//           'Authorization': `Bearer ${token}`,
//         },
//       });

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data?.message || 'Failed to fetch level details');
//       }

//       // Do something with data (e.g., set state)
//       const formattedData = data?.data[0]?.sublevels?.map(lavel => ({
//         id: lavel.id,
//         name: lavel.name
//       })) || [];
//       if (formattedData.length > 0) {
//         setLavel3(formattedData);
//       } else {
//         // toast.error('No sublevels found!');
//         setLavel3(formattedData);
//       }
//     } catch (error) {
//       console.error('Error fetching level details:', error.message);
//       toast.error('Failed to fetch level details');
//     }
//   };

//   const handelLavel3 = async (levelId) => {
//     setLavel4([]);
//     const token = localStorage.getItem('access_token');
//     try {
//       const response = await fetch(`${VITE_BASE_URL}/child-institutes/get-level?level_id=${levelId}`, {
//         method: 'GET',
//         headers: {
//           'Content-Type': 'application/json',
//           'Authorization': `Bearer ${token}`,
//         },
//       });

//       const data = await response.json();

//       if (!response.ok) {
//         throw new Error(data?.message || 'Failed to fetch level details');
//       }

//       // Do something with data (e.g., set state)
//       const formattedData = data?.data[0]?.sublevels?.map(lavel => ({
//         id: lavel.id,
//         name: lavel.name
//       })) || [];
//       if (formattedData.length > 0) {
//         setLavel4(formattedData);
//       } else {
//         // toast.error('No sublevels found!');
//         setLavel4(formattedData);
//       }
//     } catch (error) {
//       console.error('Error fetching level details:', error.message);
//       toast.error('Failed to fetch level details');
//     }
//   };


//   const addNewSection = () => {
//     setFormData((prevState) => ({
//       ...prevState,
//       sections: [
//         ...prevState.sections,
//         {
//           level1: '',
//           level2: '',
//           level3: '',
//           level4: '',
//           total_question_no: '',
//           total_marks: '',
//           duration: '',
//           question_selection_rule: '', // default
//         },
//       ],
//     }));
//   };

//   const removeSection = (index) => {
//     const updatedSections = formData.sections.filter((_, i) => i !== index);
//     setFormData((prevData) => ({ ...prevData, sections: updatedSections }));
//   };


//   const handleSectionChange = (index, level, value) => {
//     const updatedSections = [...formData.sections];
//     updatedSections[index] = {
//       ...updatedSections[index],
//       [level]: value,
//     };
//     setFormData({
//       ...formData,
//       sections: updatedSections,
//     });
//   };

//   // Generate payload based on form data
//   const generatePayload = () => {
//     let payload = {
//       institute_id: formData.institute_id || "",
//       assessmentType: formData.sections.length > 1 ? "multiple" : "single",
//       test_name: formData.test_name || "",
//       question_bank_id: formData.question_bank_id || "",
//       question_selection_rule: formData.question_selection_rule || "",
//       result_display_type: formData.result_display_type || "",
//       start_date: formData.start_date || "",
//       end_date: formData.end_date || "",
//       test_creater_id: formData.test_creater_id || "",
//       assessment_information: formData.assessment_information || "",
//       questions: formData.questions || [],
//       sections: formData.sections || "",
//     };
//     return payload;
//   };

//   const handelChooseQueston = (index) => {
//     const payload = generatePayload();
//     const section = payload.sections[index];
//     const errors = {};
//     if (!payload.institute_id) errors.institute_id = 'Institute is required';
//     if (!payload.test_name) errors.test_name = 'Assessment/Test name is required';
//     if (!payload.start_date) errors.start_date = 'Start date is required';
//     if (!payload.end_date) errors.end_date = 'End date is required';
//     if (!section.section_name) errors[`section_name_${index}`] = 'Section name is required';
//     if (!section.level1) errors[`level1_${index}`] = 'Course is required';
//     if (!section.level2) errors[`level2_${index}`] = 'Category is required';
//     if (!section.duration) errors[`duration_${index}`] = 'Duration is required';
//     if (Object.keys(errors).length > 0) {
//       console.log(errors)
//       setFormErrors(errors);
//       toast.error("Please fill in all required fields before selecting questions.");
//       return;
//     }
//     setFormErrors({});
//     setPopupData({
//       ...payload,
//       sectionIndex: index,
//       questions: payload.sections?.[index]?.questions || []
//     });
//     if (payload.sections[index].question_selection_rule == "manual") {
//       setShowAutoSelectionSection(prev => {
//         return prev.filter(item => item != index)
//       });
//       setShowPopup(true);
//     }
//     else {
//       setShowAutoSelectionSection(prev => {
//         prev.push(index);
//         return prev
//       });
//       setShowPopup(false);
//     }
//   };



//   const handelClose = (result) => {
//     setShowPopup(false);
//     const updatedSections = [...formData.sections];
//     const sectionIndex = popupData.sectionIndex;

//     updatedSections[sectionIndex] = {
//       ...updatedSections[sectionIndex],
//       questions: result.questions,
//       total_marks: result.total_marks,
//       total_question_no: result.total_questions,
//     };

//     setFormData({
//       ...formData,
//       sections: updatedSections
//     });
//   };



//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     const payload = generatePayload();
//     let formData = {
//       institute_id: payload.institute_id,
//       section: payload.sections.map((section, index) => ({
//         level1: section.level1,
//         level2: section.level2,
//         level3: section.level3 || null,
//         level4: section.level4 || null,
//         section_name: section.section_name,
//         question_no: section.total_question_no,
//         marks: section.total_marks,
//         duration: section.duration,
//         questions: section.questions,
//         selection_type: section.question_selection_rule,
//       }))
//     };
//     try {
//       setIsLoading(true);
//       const response = await createAssessmentQuestionsBank(formData);
//       if (response.success) {
//         // If successful, show success message
//         testCreateApiCall(response.data.question_bank_id);
//         console.log('Question Banks Id => ', response.data.question_bank_id);
//       } else {
//         const warningMessages = response.warnings?.length
//           ? response.warnings.join(' | ')
//           : 'Something went wrong, but no further details were provided.';
//         toast.error(`Warning(s): ${warningMessages}`);
//       }
//     } catch (error) {
//       console.error('Error occurred during question bank creation:', error);
//       if (error.response) {
//         const errorMessage = error.response?.data?.message || 'Server error. Please try again later.';
//         toast.error(errorMessage);
//       } else if (error.request) {
//         toast.error('Network error. Please check your connection and try again.');
//       } else {
//         toast.error(error?.message || 'Something went wrong');
//       }
//     }
//     finally {
//       setIsLoading(false);
//     }
//   };

//   const testCreateApiCall = async (questionBankId) => {
//     try {
//       const payload = generatePayload();
//       const formData = {
//         institute_id: payload.institute_id,
//         test_name: payload.test_name,
//         test_creater_id: userData.user_id,
//         start_date: payload.start_date,
//         end_date: payload.end_date,
//         result_rule: payload.result_display_type,
//         shuffle_rule: "Shuffle when students will attempt the exam",
//         question_bank_id: questionBankId,
//         assessment_information: payload.assessment_information,
//         assessmentType: payload.assessmentType,
//       };
//       const response = await createAssessment(formData);
//       if (response.success) {
//         toast.success('Assessment created successfully!');
//         console.log('Assessment Response:', response);
//         navigate(-1); // Navigate back to the previous page
//       } else {
//         toast.error(response.message || 'Something went wrong while creating the assessment.');
//       }
//     } catch (error) {
//       console.error('Error during test creation API call:', error);
//       toast.error(error.message || 'An error occurred while creating the assessment. Please try again.');
//     } finally {
//       setIsLoading(false);
//     }
//   };

//    const handleAutomaticQuestionData = (index, data) => {
//     console.log(index, " and ", data);
//     const updatedFormData = { ...formData };
//     const sectionToUpdate = { ...updatedFormData.sections[index], ...data };
//     updatedFormData.sections[index] = sectionToUpdate;
//     console.log(updatedFormData)
//     setFormData(updatedFormData);
//   };




//   return (
//     <RootLayout title="Create Assessment">

//       <Button
//         label="Back"
//         variant="secondary"
//         onClick={() => navigate(-1)}
//         className="mb-4"
//       />

//       <div className="flex space-x-4 border-b mb-6">
//         <button
//           onClick={() => setActiveTab('basic')}
//           className={`pb-2 px-4 ${activeTab === 'basic' ? 'border-b-2 border-blue-600 text-blue-600 font-semibold' : 'text-gray-500'}`}
//         >
//           Basic Information
//         </button>
//         <button
//           onClick={() => setActiveTab('questions')}
//           className={`pb-2 px-4 ${activeTab === 'questions' ? 'border-b-2 border-blue-600 text-blue-600 font-semibold' : 'text-gray-500'}`}
//         >
//           Select Questions
//         </button>
//         <button
//           onClick={() => setActiveTab('instruction')}
//           className={`pb-2 px-4 ${activeTab === 'instruction' ? 'border-b-2 border-blue-600 text-blue-600 font-semibold' : 'text-gray-500'}`}
//         >
//           Instruction
//         </button>
//       </div>
//       <form
//         onSubmit={handleSubmit}
//         className="w-full mx-auto bg-white p-6 rounded-lg shadow mt-6 space-y-6"
//       >
//         {activeTab === 'basic' && (
//           <>
//             <div className="grid grid-cols-2 gap-x-6 gap-y-3">
//               <div>
//                 <MultiSelectDropdown
//                   label="Select Institute"
//                   readonly={true}
//                   options={institutes}
//                   value={formData.institute_id}
//                   onChange={(value) => {
//                     const selectedId = value[0]?.toString(); // Convert to string
//                     setFormData({ ...formData, institute_id: selectedId });
//                   }}
//                   multiple={false}
//                 />
//                 {formErrors.institute_id && <p className="text-red-500 text-sm mt-1">{formErrors.institute_id}</p>}
//               </div>
//               <div>
//                 <InputField
//                   label="Assessment Name"
//                   name="test_name"
//                   placeholder="Enter Assessment name"
//                   value={formData.test_name}
//                   onChange={handleChange}
//                 />
//                 {formErrors.test_name && <p className="text-red-500 text-sm mt-1">{formErrors.test_name}</p>}
//               </div>
//               <div>
//                 <InputField
//                   label="Start Date & Time"
//                   name="start_date"
//                   type="datetime-local"
//                   value={formData.start_date}
//                   onChange={handleChange}
//                 />
//                 {formErrors.start_date && <p className="text-red-500 text-sm mt-1">{formErrors.start_date}</p>}
//               </div>
//               <div>
//                 <InputField
//                   label="End Date & Time"
//                   name="end_date"
//                   type="datetime-local"
//                   value={formData.end_date}
//                   onChange={handleChange}
//                 />
//                 {formErrors.end_date && <p className="text-red-500 text-sm mt-1">{formErrors.end_date}</p>}
//               </div>
//             </div>
//             <div className="grid grid-cols-1 gap-x-6 gap-y-3">
//               <div>
//                 <label className="block font-medium text-gray-700 mb-2">Result Display Option</label>
//                 <div className="flex flex-wrap gap-x-6">
//                   <label className="inline-flex items-center space-x-2">
//                     <input
//                       type="radio"
//                       name="result_display_type"
//                       value="No result"
//                       checked={formData.result_display_type === 'No result'}
//                       onChange={handleChange}
//                       className="form-radio"
//                     />
//                     <span>No result</span>
//                   </label>

//                   <label className="inline-flex items-center space-x-2">
//                     <input
//                       type="radio"
//                       name="result_display_type"
//                       value="Result immediately after exam submission"
//                       checked={formData.result_display_type === 'Result immediately after exam submission'}
//                       onChange={handleChange}
//                       className="form-radio"
//                     />
//                     <span>Automatic</span>
//                   </label>

//                   <label className="inline-flex items-center space-x-2">
//                     <input
//                       type="radio"
//                       name="result_display_type"
//                       value="Result immediately after exam completion"
//                       checked={formData.result_display_type === 'Result immediately after exam completion'}
//                       onChange={handleChange}
//                       className="form-radio"
//                     />
//                     <span>Manual</span>
//                   </label>
//                 </div>
//               </div>
//             </div>
//           </>
//         )}

//         {activeTab === 'questions' && (
//           <>
//             {formData.sections.map((section, index) => (
//               <div key={index} className="section-wrapper mb-6 border-1 border-gray-300 px-4 py-8 rounded shadow-sm">
//                 <h3 className="font-bold mb-2">Section {index + 1}</h3>
//                 <div>
//                   {/* Section Name */}
//                   <InputField
//                     label="Section Name"
//                     name={`section_name_${index}`}
//                     value={section.section_name || ''}
//                     onChange={(e) => handleSectionChange(index, 'section_name', e.target.value)}
//                   />
//                   {formErrors[`section_name_${index}`] && (
//                     <p className="text-red-500 text-sm mt-1">{formErrors[`section_name_${index}`]}</p>
//                   )}
//                 </div>
//                 <div className="grid grid-cols-2 gap-x-6 gap-y-3 mb-2">
//                   <div>
//                     {/* Level 1 */}
//                     <MultiSelectDropdown
//                       label="Level 1"
//                       options={lavel1}
//                       value={section.level1}
//                       onChange={(value) => {
//                         handleSectionChange(index, 'level1', value[0]?.toString());
//                         handelLavel1(value[0]?.toString()); // Fetch level 2 based on level 1 selection
//                         setLavel2([]); // Reset level 2, 3, and 4 when level 1 changes
//                         setLavel3([]);
//                         setLavel4([]);
//                         setFormData((prev) => ({
//                           ...prev,
//                           sections: prev.sections.map((section, i) =>
//                             i === index
//                               ? {
//                                 ...section,
//                                 level1: value[0]?.toString(),
//                                 level2: '',  // Reset
//                                 level3: '',  // Reset
//                                 level4: '',  // Reset
//                               }
//                               : section
//                           ),
//                         }));
//                       }}
//                       multiple={false}
//                     />
//                     {formErrors[`level1_${index}`] && (
//                       <p className="text-red-500 text-sm mt-1">{formErrors[`level1_${index}`]}</p>
//                     )}
//                   </div>
//                   {/* Level 2 */}
//                   {lavel2.length > 0 && section.level1 && (
//                     <div>
//                       <MultiSelectDropdown
//                         label="Level 2"
//                         options={lavel2}
//                         value={section.level2}
//                         onChange={(value) => {
//                           handleSectionChange(index, 'level2', value[0]?.toString());
//                           handelLavel2(value[0]?.toString()); // Fetch level 3 based on level 2 selection
//                         }}
//                         multiple={false}
//                       />
//                       {formErrors[`level2_${index}`] && (
//                         <p className="text-red-500 text-sm mt-1">{formErrors[`level2_${index}`]}</p>
//                       )}
//                     </div>
//                   )}

//                   {/* Level 3 */}
//                   {lavel3.length > 0 && section.level2 && (
//                     <MultiSelectDropdown
//                       label="Level 3"
//                       options={lavel3}
//                       value={section.level3}
//                       onChange={(value) => {
//                         handleSectionChange(index, 'level3', value[0]?.toString());
//                         handelLavel3(value[0]?.toString()); // Fetch level 4 based on level 3 selection
//                       }}
//                       multiple={false}
//                     />
//                   )}

//                   {/* Level 4 */}
//                   {lavel4.length > 0 && section.level3 && (
//                     <MultiSelectDropdown
//                       label="Level 4"
//                       options={lavel4}
//                       value={section.level4}
//                       onChange={(value) => {
//                         handleSectionChange(index, 'level4', value[0]?.toString());
//                       }}
//                       multiple={false}
//                     />
//                   )}
//                 </div>

//                 <div className="grid grid-cols-3 gap-x-6 gap-y-3 mb-2">
//                   <div>
//                     <InputField
//                       label="Total Questions"
//                       placeholder="e.g. 40"
//                       name={`total_question_no_${index}`}
//                       value={section.total_question_no}
//                       onChange={(e) => handleSectionChange(index, 'total_question_no', e.target.value)}
//                       readOnly={true}
//                     />
//                     {formErrors[`total_question_no_${index}`] && (
//                       <p className="text-red-500 text-sm mt-1">{formErrors[`total_question_no_${index}`]}</p>
//                     )}
//                   </div>
//                   <div>
//                     <InputField
//                       label="Total Marks"
//                       placeholder="e.g. 100"
//                       name={`total_marks_${index}`}
//                       value={section.total_marks}
//                       onChange={(e) => handleSectionChange(index, 'total_marks', e.target.value)}
//                       readOnly={true}
//                     />
//                     {formErrors[`total_marks_${index}`] && (
//                       <p className="text-red-500 text-sm mt-1">{formErrors[`total_marks_${index}`]}</p>
//                     )}
//                   </div>
//                   <div>
//                     <InputField
//                       label="Duration (In minutes)"
//                       placeholder="e.g. 90 minutes"
//                       name={`duration_${index}`}
//                       value={section.duration}
//                       onChange={(e) => handleSectionChange(index, 'duration', e.target.value)}
//                     />
//                     {formErrors[`duration_${index}`] && (
//                       <p className="text-red-500 text-sm mt-1">{formErrors[`duration_${index}`]}</p>
//                     )}
//                   </div>
//                 </div>

//                 <div className="grid grid-cols-1 gap-x-6 gap-y-3 mb-2">
//                   <div>
//                     <label className="block c-input-label">
//                       Question Selection (Section {index + 1})
//                     </label>
//                     <div className="flex flex-wrap gap-x-6">
//                       {['manual', 'automatic', 'upload'].map((rule) => (
//                         <label key={rule} className="inline-flex items-center space-x-2">
//                           <input
//                             type="radio"
//                             name={`question_selection_rule_${index}`}
//                             value={rule}
//                             checked={section.question_selection_rule === rule}
//                             onChange={(e) => {
//                               handleSectionChange(index, 'question_selection_rule', e.target.value);
//                             }}
//                             className="form-radio"
//                           />
//                           <span>{rule.charAt(0).toUpperCase() + rule.slice(1)}</span>
//                         </label>
//                       ))}
//                     </div>
//                   </div>
//                   <div><Button label="Choose Question" onClick={() => handelChooseQueston(index)} /></div>
//                 </div>
//                 {
//                   showAutoSelectionSection.includes(index) &&
//                   <div className='flex flex-col justify-between gap-3'>
//                     <AutoSelectQuestions data={formData.sections[index]} handleSetData={(data) => handleAutomaticQuestionData(index, data)} />
//                   </div>
//                 }

//                 {/* Remove Section Button */}
//                 <button
//                   type="button"
//                   onClick={() => removeSection(index)}
//                   className="bg-red-500 text-white px-4 py-2 rounded mt-4"
//                 >
//                   Remove Section
//                 </button>
//               </div>
//             ))}

//             <button
//               type="button"
//               onClick={addNewSection}
//               className="bg-blue-500 text-white px-4 py-2 rounded"
//             >
//               Add New Section
//             </button>
//           </>
//         )}

//         {activeTab === 'instruction' && (
//           <div className="grid grid-cols-1 gap-x-6 gap-y-3 mb-2">
//             <TextEditor
//               label="Assessment Instruction"
//               value={formData.assessment_information}
//               onChange={(value) => setFormData({ ...formData, assessment_information: value })}
//               required={false}
//               readOnly={false}
//             />

//             <div className="text-left">
//               <Button
//                 type="submit"
//                 label={isLoading ? 'Creating...' : 'Create Assessment'}
//                 disabled={isLoading}
//                 variant="primary"
//                 className="w-[220px]"
//               />
//             </div>
//           </div>
//         )}
//       </form>
//       <QuestionPopup
//         isOpen={showPopup}
//         onClose={(result) => handelClose(result)}  // Call handelClose with the result
//         popupData={popupData}
//       />

//     </RootLayout>
//   );
// }

// export default CreateTest;

import React, { useState, useEffect } from 'react';
import RootLayout from '../../../components/RootLayout';
import InputField from '../../../components/InputField';
import MultiSelectDropdown from '../../../components/MultiSelectDropdown';
import { fetchInstitutes } from '../../../api/institute/instituteApi';
import { createAssessmentQuestionsBank, createAssessment } from '../../../api/assessment/assessmentApi'
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { VITE_BASE_URL } from '../../../config/configuration';
import Button from '../../../components/Button';
import QuestionPopup from '../../../components/QuestionPopup';
import { useNavigate } from 'react-router-dom';
import TextEditor from '../../../components/TextEditor';
import AutoSelectQuestions from '../../../components/AutoSelectQuestions';
import CustomSelect from '../../../components/Select';
import CodingChallengesPopup from '../../../components/CodingChallengesPopup';
import { FaTrash } from 'react-icons/fa';
import Spinner from "../../../components/Spinner";

function CreateTest() {
  const navigate = useNavigate();
  const { userData } = useSelector((state) => state.auth);
  const [isLoading, setIsLoading] = useState(false);
  const [showPopup, setShowPopup] = useState(false);
  const [showAutoSelectionSection, setShowAutoSelectionSection] = useState([]);
  const [popupData, setPopupData] = useState({
    institute_id: null,
    levels: [],
    totalQuestions: 0,
    totalMarks: 0,
  });
  const [levelLoading, setLevelLoading] = useState({
    level1: false,
    level2: false,
    level3: false,
    level4: false
  })

  const [activeTab, setActiveTab] = useState('basic');
  const [formErrors, setFormErrors] = useState({});
  const [institutes, setInstitutes] = useState([]);
  const [lavel1, setLavel1] = useState([]);
  const [lavel2, setLavel2] = useState([]);
  const [lavel3, setLavel3] = useState([]);
  const [lavel4, setLavel4] = useState([]);
  const [formData, setFormData] = useState({
    assessmentType: '',
    question_selection_rule: 'manual',
    sections: [
      {
        section_name: '',
        section_type: "",
        level1: '',
        level2: '',
        level3: '',
        level4: '',
        total_question_no: '',
        total_marks: '',
        duration: '',
        question_selection_rule: 'manual',
        selectedTypes: [],
        total_marks_auto: '',
      },
    ],
    institute_id: [userData.selectedInstituteId] || 0,
    test_name: '',
    test_creater_id: userData.user_id,
    start_date: '',
    end_date: '',
    question_bank_id: '',
    result_display_type: 'No result',
    questions: [],
    assessment_information: '',
  });

  const [challengeQuestionsShow, setChalllengeQuestionsShow] = useState(false);
  const [challengePopupSectionIndex, setChallengePopupSectionIndex] = useState(null);
  const [pageLoading, setPageLoading] = useState(true);


  const fetchInstitutesData = async () => {
    try {
      const { data } = await fetchInstitutes();
      const formattedData = data?.rows?.map(institute => ({
        id: institute.child_institute_id,
        name: institute.name
      })) || [];
      // Add "Global" option at the beginning
      const globalOption = { id: 0, name: 'Global' };
      const finalData = [globalOption, ...formattedData];
      setInstitutes(finalData);
    } catch (error) {
      console.error("Error fetching institutes:", error);
      toast.error("Failed to fetch institutes.");
    }
  };

  const fetchLevels = async () => {
    const token = localStorage.getItem('access_token');
    try {
      const response = await fetch(`${VITE_BASE_URL}/child-institutes/all-levels`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.message || 'Failed to fetch levels');
      }

      if (Array.isArray(data.data.tree)) {
        const topLevelOnly = data.data.tree.map(node => ({
          id: node.id || Date.now() + Math.random(),
          name: node.name || '', // Add other relevant properties if needed
        }));
        setLavel1(topLevelOnly);
      } else {
        throw new Error('Invalid data format: Expected an array of levels');
      }
    } catch (error) {
      toast.error(`Error fetching levels: ${error.message}`);
    }
  };

  const fetchAllData = async () => {
    try {
      await fetchInstitutesData();
      await fetchLevels();
    }
    catch (err) {
      setError(err.message);
      toast.error(err.message);
    }
    finally {
      setPageLoading(false);
    }
  }

  useEffect(() => {
    fetchAllData();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handelLavel1 = async (levelId) => {
    setLavel2([]);
    setLavel3([]);
    setLavel4([]);
    const token = localStorage.getItem('access_token');
    try {
      setLevelLoading((prev) => ({ ...prev, level2: true }));
      const response = await fetch(`${VITE_BASE_URL}/child-institutes/get-level?level_id=${levelId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || 'Failed to fetch level details');
      }

      // Do something with data (e.g., set state)
      const formattedData = data?.data[0]?.sublevels?.map(lavel => ({
        id: lavel.id,
        name: lavel.name
      })) || [];
      if (formattedData.length > 0) {
        setLavel2(formattedData);
      } else {
        // toast.error('No sublevels found!');
        setLavel2(formattedData);
      }
    } catch (error) {
      console.error('Error fetching level details:', error.message);
      toast.error('Failed to fetch level details');
    }
    finally {
      setLevelLoading((prev) => ({ ...prev, level2: false }));
    }
  };

  const handelLavel2 = async (levelId) => {
    setLavel3([]);
    setLavel4([]);
    const token = localStorage.getItem('access_token');
    try {
      setLevelLoading((prev) => ({ ...prev, level3: true }));
      const response = await fetch(`${VITE_BASE_URL}/child-institutes/get-level?level_id=${levelId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || 'Failed to fetch level details');
      }

      // Do something with data (e.g., set state)
      const formattedData = data?.data[0]?.sublevels?.map(lavel => ({
        id: lavel.id,
        name: lavel.name
      })) || [];
      if (formattedData.length > 0) {
        setLavel3(formattedData);
      } else {
        // toast.error('No sublevels found!');
        setLavel3(formattedData);
      }
    } catch (error) {
      console.error('Error fetching level details:', error.message);
      toast.error('Failed to fetch level details');
    }
    finally {
      setLevelLoading((prev) => ({ ...prev, level3: false }));
    }
  };

  const handelLavel3 = async (levelId) => {
    setLavel4([]);
    const token = localStorage.getItem('access_token');
    try {
      setLevelLoading((prev) => ({ ...prev, level4: true }));
      const response = await fetch(`${VITE_BASE_URL}/child-institutes/get-level?level_id=${levelId}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data?.message || 'Failed to fetch level details');
      }

      // Do something with data (e.g., set state)
      const formattedData = data?.data[0]?.sublevels?.map(lavel => ({
        id: lavel.id,
        name: lavel.name
      })) || [];
      if (formattedData.length > 0) {
        setLavel4(formattedData);
      } else {
        // toast.error('No sublevels found!');
        setLavel4(formattedData);
      }
    } catch (error) {
      console.error('Error fetching level details:', error.message);
      toast.error('Failed to fetch level details');
    }
    finally {
      setLevelLoading((prev) => ({ ...prev, level4: false }));
    }
  };

  const addNewSection = () => {
    setFormData((prevState) => ({
      ...prevState,
      sections: [
        ...prevState.sections,
        {
          level1: '',
          level2: '',
          level3: '',
          level4: '',
          total_question_no: '',
          total_marks: '',
          duration: '',
          question_selection_rule: 'manual', // default
          selectedTypes: [],
          total_marks_auto: ''
        },
      ],
    }));
  };

  const removeSection = (index) => {
    if (formData.sections.length <= 1) {
      toast.error("At least one section is required.");
      return;
    }
    const updatedSections = formData.sections.filter((_, i) => i !== index);
    setFormData((prevData) => ({ ...prevData, sections: updatedSections }));
  };

  const handleSectionChange = (index, level, value) => {

    const updatedSections = [...formData.sections];
    updatedSections[index] = {
      ...updatedSections[index],
      [level]: value,
    };
    // console.log("updated sections is ", updatedSections);
    setFormData({
      ...formData,
      sections: updatedSections,
    });
  };

  // Generate payload based on form data
  const generatePayload = () => {
    let payload = {
      institute_id: formData.institute_id || "",
      assessmentType: formData.sections.length > 1 ? "multiple" : "single",
      test_name: formData.test_name || "",
      question_bank_id: formData.question_bank_id || "",
      question_selection_rule: formData.question_selection_rule || "",
      result_display_type: formData.result_display_type || "",
      start_date: formData.start_date || "",
      end_date: formData.end_date || "",
      test_creater_id: formData.test_creater_id || "",
      assessment_information: formData.assessment_information || "",
      questions: formData.questions || [],
      sections: formData.sections || "",
    };
    return payload;
  };

  const handleAutomaticQuestionData = (index, data) => {
    const updatedFormData = { ...formData };
    const sectionToUpdate = { ...updatedFormData.sections[index], ...data };
    updatedFormData.sections[index] = sectionToUpdate;

    setFormData(updatedFormData);
  };


  const handleChooseQueston = (index) => {
    const payload = generatePayload();
    const section = payload.sections[index];
    // const errors = {};
    // if (!payload.institute_id) errors.institute_id = 'Institute is required';
    // if (!payload.test_name) errors.test_name = 'Assessment/Test name is required';
    // if (!payload.start_date) errors.start_date = 'Start date is required';
    // if (!payload.end_date) errors.end_date = 'End date is required';
    // if (!section.section_name) errors[`section_name_${index}`] = 'Section name is required';
    // if (!section.level1) errors[`level1_${index}`] = 'Course is required';
    // if (!section.level2) errors[`level2_${index}`] = 'Category is required';
    // if (!section.duration) errors[`duration_${index}`] = 'Duration is required';
    // if (Object.keys(errors).length > 0) {
    //   setFormErrors(errors);
    //   toast.error("Please fill in all required fields before selecting questions.");
    //   return;
    // }
    // setFormErrors({});
    setPopupData({
      ...payload,
      sectionIndex: index,
      questions: payload.sections?.[index]?.questions || []
    });

    if (payload.sections[index].question_selection_rule == "manual") {
      setShowAutoSelectionSection(prev => {
        return prev.filter(item => item != index)
      });
      setShowPopup(true);
    }
    else {
      setShowAutoSelectionSection(prev => {
        prev.push(index);
        return prev
      });
      setShowPopup(false);
    }
  };

  const handelClose = (result, type) => {
    console.log("closing popup", result, type);
    setShowPopup(false);
    setChalllengeQuestionsShow(false);
    const updatedSections = [...formData.sections];
    const sectionIndex = type == "coding" ? result.sectionIndex : popupData.sectionIndex;

    updatedSections[sectionIndex] = {
      ...updatedSections[sectionIndex],
      questions: result.questions,
      total_marks: result.marks,
      total_question_no: result.total_questions,
    };

    setFormData({
      ...formData,
      sections: updatedSections
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = generatePayload();
    console.log("handle submit payload is ", payload);
    let formData = {
      institute_id: payload.institute_id,
      section: payload.sections.map((section, index) => ({
        level1: section.level1,
        level2: section.level2,
        level3: section.level3 || null,
        level4: section.level4 || null,
        section_name: section.section_name,
        marks: section.question_selection_rule == "automatic" ? parseInt(section.total_marks_auto) : parseInt(section.total_marks),
        duration: section.duration,
        questions: section.questions,
        selection_type: section.question_selection_rule,
        question_type: section.question_selection_rule == "automatic" ? section.question_type : null,
        easy_question_no: section.question_selection_rule == "automatic" ? section.easy_question_no : null,
        hard_question_no: section.question_selection_rule == "automatic" ? section.hard_question_no : null,
        question_no: section.question_selection_rule == "automatic" ? section.easy_question_no + section.medium_question_no + section.hard_question_no : section.total_question_no,
        medium_question_no: section.question_selection_rule == "automatic" ? section.medium_question_no : null,
        complexity: section.question_selection_rule == "automatic" ? section.complexity : null,
        section_type: section.section_type
      }))
    };
    try {
      setIsLoading(true);
      const response = await createAssessmentQuestionsBank(formData);
      if (response.success) {
        testCreateApiCall(response.data.question_bank_id);
      } else {
        const warningMessages = response.warnings?.length
          ? response.warnings.join(' | ')
          : 'Something went wrong, but no further details were provided.';
        toast.error(`Warning(s): ${warningMessages}`);
      }
    } catch (error) {
      console.error('Error occurred during question bank creation:', error);
      if (error.response) {
        const errorMessage = error.response?.data?.message || 'Server error. Please try again later.';
        toast.error(errorMessage);
      } else if (error.request) {
        toast.error('Network error. Please check your connection and try again.');
      } else {
        toast.error(error?.message || 'Something went wrong');
      }
    }
    finally {
      setIsLoading(false);
    }
  };

  const testCreateApiCall = async (questionBankId) => {
    try {
      const payload = generatePayload();
      console.log("Payload for test creation:", payload);
      const formData = {
        institute_id: parseInt(payload.institute_id),
        test_name: payload.test_name,
        test_creater_id: userData.user_id,
        start_date: payload.start_date,
        end_date: payload.end_date,
        result_rule: payload.result_display_type,
        shuffle_rule: "Shuffle when students will attempt the exam",
        question_bank_id: questionBankId,
        assessment_information: payload.assessment_information,
        assessmentType: payload.assessmentType
      };
      const response = await createAssessment(formData);
      if (response.success) {
        toast.success('Assessment created successfully!');
        navigate(-1); // Navigate back to the previous page
      } else {
        toast.error(response.message || 'Something went wrong while creating the assessment.');
      }
    } catch (error) {
      console.error('Error during test creation API call:', error);
      toast.error(error.message || 'An error occurred while creating the assessment. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const sectionTypes = [
    {
      id: 1, label: "Coding", value: "coding"
    },
    {
      id: 2, label: "Non-Coding", value: "non-coding"
    }
  ]

  function handleChallengeQuestinsShow(index) {
    setChallengePopupSectionIndex(index);
    setChalllengeQuestionsShow(true);
  }

  function getDefaultSectionType(value) {
    if (value) {
      const typeFound = sectionTypes.find(item => item.value == value);
      return ({ key: typeFound.value, label: typeFound.label })
    }
    return null
  }

  return (
    <RootLayout title="Create Assessment">
      {
        pageLoading ? <div className='w-full min-h-[30vh] flex justify-center items-center'>
          <Spinner />
        </div>
          :
          <>
            {
              challengeQuestionsShow &&
              <CodingChallengesPopup onClose={handelClose} sectionIndex={challengePopupSectionIndex} popUpData={popupData} selectedQuestionsList={formData.sections[challengePopupSectionIndex].questions} />
            }
            <Button
              label="Back"
              variant="secondary"
              onClick={() => navigate(-1)}
              className="mb-4"
            />

            <div className="flex space-x-4  mb-6">
              <button
                onClick={() => setActiveTab('basic')}
                className={`py-2 px-4 cursor-pointer rounded-md hover:bg-slate-100 transition-all ${activeTab === 'basic' ? 'border-2 border-blue-600 text-blue-600 font-semibold  bg-slate-200' : 'text-gray-500 border-2 border-white'}`}
              >
                Basic Information
              </button>
              <button
                onClick={() => setActiveTab('questions')}
                className={`py-2 px-4 cursor-pointer rounded-md hover:bg-slate-100 transition-all ${activeTab === 'questions' ? 'border-2 border-blue-600 text-blue-600 font-semibold bg-slate-200' : 'text-gray-500 border-2 border-white'}`}
              >
                Select Questions
              </button>
              <button
                onClick={() => setActiveTab('instruction')}
                className={`py-2 px-4 cursor-pointer rounded-md hover:bg-slate-100 transition-all ${activeTab === 'instruction' ? 'border-2 border-blue-600 text-blue-600 font-semibold bg-slate-200' : 'text-gray-500 border-2 border-white'}`}
              >
                Instruction
              </button>
            </div>
            <form
              onSubmit={handleSubmit}
              className="w-full mx-auto bg-white p-6 rounded-lg shadow mt-6 space-y-6"
            >
              {activeTab === 'basic' && (
                <>
                  <div className="grid grid-cols-2 gap-x-6 gap-y-3 border border-gray-300 p-4 rounded shadow-sm">
                    <div>
                      <MultiSelectDropdown
                        label="Select Institute"
                        readonly={true}
                        options={institutes}
                        value={formData.institute_id}
                        onChange={(value) => {
                          const selectedId = value[0]?.toString(); // Convert to string
                          setFormData({ ...formData, institute_id: selectedId });
                        }}
                        multiple={false}
                      />
                      {formErrors.institute_id && <p className="text-red-500 text-sm mt-1">{formErrors.institute_id}</p>}
                    </div>
                    <div>
                      <InputField
                        label="Assessment Name"
                        name="test_name"
                        placeholder="Enter Assessment name"
                        value={formData.test_name}
                        onChange={handleChange}
                      />
                      {formErrors.test_name && <p className="text-red-500 text-sm mt-1">{formErrors.test_name}</p>}
                    </div>
                    <div>
                      <InputField
                        label="Start Date & Time"
                        name="start_date"
                        type="datetime-local"
                        value={formData.start_date}
                        onChange={handleChange}
                      />
                      {formErrors.start_date && <p className="text-red-500 text-sm mt-1">{formErrors.start_date}</p>}
                    </div>
                    <div>
                      <InputField
                        label="End Date & Time"
                        name="end_date"
                        type="datetime-local"
                        value={formData.end_date}
                        onChange={handleChange}
                      />
                      {formErrors.end_date && <p className="text-red-500 text-sm mt-1">{formErrors.end_date}</p>}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-x-6 gap-y-3">
                    <div>
                      <label className="block font-medium text-gray-700 mb-2">Result Display Option</label>
                      <div className="flex flex-wrap gap-x-6">
                        <label className="inline-flex items-center space-x-2">
                          <input
                            type="radio"
                            name="result_display_type"
                            value="No result"
                            checked={formData.result_display_type === 'No result'}
                            onChange={handleChange}
                            className="form-radio"
                          />
                          <span>No result</span>
                        </label>

                        <label className="inline-flex items-center space-x-2">
                          <input
                            type="radio"
                            name="result_display_type"
                            value="Result immediately after exam submission"
                            checked={formData.result_display_type === 'Result immediately after exam submission'}
                            onChange={handleChange}
                            className="form-radio"
                          />
                          <span>Automatic</span>
                        </label>

                        <label className="inline-flex items-center space-x-2">
                          <input
                            type="radio"
                            name="result_display_type"
                            value="Result immediately after exam completion"
                            checked={formData.result_display_type === 'Result immediately after exam completion'}
                            onChange={handleChange}
                            className="form-radio"
                          />
                          <span>Manual</span>
                        </label>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {activeTab === 'questions' && (
                <>
                  {formData.sections.map((section, index) => (
                    <div key={index} className="section-wrapper mb-6 border-1 border-gray-300 px-4 py-8 rounded shadow-sm">
                      <h3 className="font-bold mb-2">Section {index + 1}</h3>
                      <div>
                        {/* Section Name */}
                        <InputField
                          label="Section Name"
                          name={`section_name_${index}`}
                          value={section.section_name || ''}
                          onChange={(e) => handleSectionChange(index, 'section_name', e.target.value)}
                        />
                        <CustomSelect label={"Please select the section type"} data={sectionTypes} config={{ key: "value", label: "label" }} onSelect={val => handleSectionChange(index, "section_type", val?.value)} defaultValue={getDefaultSectionType(section.section_type)} />
                        {formErrors[`section_name_${index}`] && (
                          <p className="text-red-500 text-sm mt-1">{formErrors[`section_name_${index}`]}</p>
                        )}
                      </div>
                      {
                        section.section_type ?
                          <>
                            {
                              section.section_type != "coding" && <div className="grid grid-cols-2 gap-x-6 gap-y-3 mb-2">
                                <div>
                                  {/* Level 1 */}
                                  <MultiSelectDropdown
                                    label="Level 1"
                                    options={lavel1}
                                    value={section.level1}
                                    onChange={(value) => {
                                      handleSectionChange(index, 'level1', value[0]?.toString());
                                      handelLavel1(value[0]?.toString()); // Fetch level 2 based on level 1 selection
                                      setLavel2([]); // Reset level 2, 3, and 4 when level 1 changes
                                      setLavel3([]);
                                      setLavel4([]);
                                      setFormData((prev) => ({
                                        ...prev,
                                        sections: prev.sections.map((section, i) =>
                                          i === index
                                            ? {
                                              ...section,
                                              level1: value[0]?.toString(),
                                              level2: '',
                                              level3: '',
                                              level4: '',
                                            }
                                            : section
                                        ),
                                      }));
                                    }}
                                    multiple={false}
                                  />
                                  {formErrors[`level1_${index}`] && (
                                    <p className="text-red-500 text-sm mt-1">{formErrors[`level1_${index}`]}</p>
                                  )}
                                </div>
                                {/* Level 2 */}

                                <div className='my-auto'>
                                  {
                                    levelLoading.level2 ? <Spinner />
                                      :
                                      <>
                                        {lavel2.length > 0 && section.level1 && (
                                          <>
                                            <MultiSelectDropdown
                                              label="Level 2"
                                              options={lavel2}
                                              value={section.level2}
                                              onChange={(value) => {
                                                handleSectionChange(index, 'level2', value[0]?.toString());
                                                handelLavel2(value[0]?.toString()); // Fetch level 3 based on level 2 selection
                                              }}
                                              multiple={false}
                                            />
                                            {formErrors[`level2_${index}`] && (
                                              <p className="text-red-500 text-sm mt-1">{formErrors[`level2_${index}`]}</p>
                                            )}
                                          </>
                                        )}
                                      </>
                                  }
                                </div>



                                {/* Level 3 */}
                                {/* <div className='my-auto'>
                                  {
                                    levelLoading.level3 ? <Spinner />
                                      :
                                      <> {lavel3.length > 0 && section.level2 && (
                                        <MultiSelectDropdown
                                          label="Level 3"
                                          options={lavel3}
                                          value={section.level3}
                                          onChange={(value) => {
                                            handleSectionChange(index, 'level3', value[0]?.toString());
                                            handelLavel3(value[0]?.toString()); // Fetch level 4 based on level 3 selection
                                          }}
                                          multiple={false}
                                        />
                                      )}</>
                                  }
                                </div> */}


                                {/* Level 4 */}
                                {/* <div className='my-auto'>
                                  {
                                    levelLoading.level4 ? <Spinner />
                                      :
                                      <>
                                        {lavel4.length > 0 && section.level3 && (
                                          <MultiSelectDropdown
                                            label="Level 4"
                                            options={lavel4}
                                            value={section.level4}
                                            onChange={(value) => {
                                              handleSectionChange(index, 'level4', value[0]?.toString());
                                            }}
                                            multiple={false}
                                          />
                                        )}</>}
                                        </div> */}

                              </div>
                            }


                            <div className="grid grid-cols-3 gap-x-6 gap-y-3 mb-2">
                              <div>
                                <InputField
                                  label="Total Questions"
                                  placeholder="e.g. 40"
                                  name={`total_question_no_${index}`}
                                  value={section.total_question_no}
                                  onChange={(e) => handleSectionChange(index, 'total_question_no', e.target.value)}
                                  readOnly={true}
                                />
                                {formErrors[`total_question_no_${index}`] && (
                                  <p className="text-red-500 text-sm mt-1">{formErrors[`total_question_no_${index}`]}</p>
                                )}
                              </div>
                              <div>
                                <InputField
                                  label="Total Marks"
                                  placeholder="e.g. 100"
                                  name={`total_marks_${index}`}
                                  value={section.total_marks}
                                  onChange={(e) => handleSectionChange(index, 'total_marks', e.target.value)}
                                  readOnly={true}
                                />
                                {formErrors[`total_marks_${index}`] && (
                                  <p className="text-red-500 text-sm mt-1">{formErrors[`total_marks_${index}`]}</p>
                                )}
                              </div>
                              <div>
                                <InputField
                                  label="Duration (In minutes)"
                                  placeholder="e.g. 90 minutes"
                                  name={`duration_${index}`}
                                  value={section.duration}
                                  onChange={(e) => handleSectionChange(index, 'duration', e.target.value)}
                                  type='number'
                                />
                                {formErrors[`duration_${index}`] && (
                                  <p className="text-red-500 text-sm mt-1">{formErrors[`duration_${index}`]}</p>
                                )}
                              </div>
                            </div>

                            <div className="grid grid-cols-1 gap-x-6 gap-y-3 mb-2">
                              {
                                section.section_type != "coding" &&
                                <div>
                                  <label className="block c-input-label">
                                    Question Selection (Section {index + 1})
                                  </label>
                                  <div className="flex flex-wrap gap-x-6">
                                    {['manual', 'automatic', 'upload'].map((rule) => (
                                      <label key={rule} className="inline-flex items-center space-x-2">
                                        <input
                                          type="radio"
                                          name={`question_selection_rule_${index}`}
                                          value={rule}
                                          checked={section.question_selection_rule === rule}
                                          onChange={(e) => {
                                            handleSectionChange(index, 'question_selection_rule', e.target.value);
                                          }}
                                          className="form-radio"
                                        />
                                        <span>{rule.charAt(0).toUpperCase() + rule.slice(1)}</span>
                                      </label>
                                    ))}
                                  </div>
                                </div>
                              }
                              <div>{
                                section.section_type !== "coding" ?
                                  <>
                                    {
                                      (formData.sections[index].level1 && formData.sections[index].level2) ? <Button label="Choose Questions" onClick={() => handleChooseQueston(index)} />
                                        :
                                        <p className="inline-block bg-slate-200 text-lg text-slate-800 px-3 py-2 rounded-md my-4">
                                          Please select at least two levels
                                        </p>
                                    }
                                  </>
                                  :
                                  <Button label="Choose Coding Challenges" onClick={() => handleChallengeQuestinsShow(index)} />
                              }</div>
                              {
                                showAutoSelectionSection.includes(index) &&
                                <div className='flex flex-col justify-between gap-3'>
                                  <AutoSelectQuestions data={formData.sections[index]} handleSetData={(data) => handleAutomaticQuestionData(index, data)} />
                                </div>
                              }
                            </div></>
                          :
                          <p className='inline-block mt-6 text-lg bg-slate-300 rounded-md p-4'>Please select the section type to see more options</p>
                      }
                      <button
                        type="button"
                        onClick={() => removeSection(index)}
                        className="bg-red-500 hover:bg-red-700 transition-all duration-300 text-white px-4 py-2 rounded mt-4 flex gap-2 justify-between items-center cursor-pointer"
                      >
                        <FaTrash />
                        <span>Remove Section</span>
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={addNewSection}
                    className="bg-blue-500 text-white px-4 py-2 rounded cursor-pointer"
                  >
                    Add New Section
                  </button>
                </>
              )}

              {activeTab === 'instruction' && (
                <div className="grid grid-cols-1 gap-x-6 gap-y-3 mb-2">
                  <TextEditor
                    label="Assessment Instruction"
                    value={formData.assessment_information}
                    onChange={(value) => setFormData({ ...formData, assessment_information: value })}
                    required={false}
                    readOnly={false}
                  />

                  <div className="text-left">
                    <Button
                      type="submit"
                      label={isLoading ? 'Creating...' : 'Create Assessment'}
                      disabled={isLoading}
                      variant="primary"
                      className="w-[220px]"
                    />
                  </div>
                </div>
              )}
            </form>
            <QuestionPopup
              isOpen={showPopup}
              onClose={(result) => handelClose(result)}  // Call handelClose with the result
              popupData={popupData}
            // sectionType={selecetdSectionType?.value}
            /></>
      }
    </RootLayout>
  );
}

export default CreateTest;

