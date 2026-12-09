import React, { useState, useEffect, use } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import RootLayout from '../../../components/RootLayout';
import InputField from '../../../components/InputField';
import MultiSelectDropdown from '../../../components/MultiSelectDropdown';
import Button from '../../../components/Button';
import { fetchInstitutes } from '../../../api/institute/instituteApi';
import { getAssessmentById } from '../../../api/assessment/assessmentApi';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import QuestionPopup from '../../../components/QuestionPopup';
import { VITE_BASE_URL } from '../../../config/configuration';
import { createAssessmentQuestionsBank, updateAssessment } from '../../../api/assessment/assessmentApi';
import TextEditor from '../../../components/TextEditor'

function EditTest() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { userData } = useSelector((state) => state.auth);
    const [pageLoading, setPageLoading] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [showPopup, setShowPopup] = useState(false);
    const [popupData, setPopupData] = useState({});
    const [activeTab, setActiveTab] = useState('basic');
    const [institutes, setInstitutes] = useState([]);
    const [lavel1, setLavel1] = useState([]);
    const [lavel2, setLavel2] = useState([]);
    const [lavel3, setLavel3] = useState([]);
    const [lavel4, setLavel4] = useState([]);
    const [formData, setFormData] = useState({
        test_id: id,
        assessmentType: 'single',
        end_date: '',
        start_date: '',
        institute_id: [userData.selectedInstituteId] || 0,
        isActive: true,
        name: '',
        result_rule: '',
        shuffle_rule: '',
        status: 1,
        assessment_information: '',
        sections: [
            {
                section_name: '',
                selection_type: 'manual',
                level1: '',
                level2: '',
                level3: '',
                level4: '',
                lavel2Options: [],
                lavel3Options: [],
                lavel4Options: [],
                question_no: 0,
                marks: 0,
                duration: 0,
                questions: []
            }
        ],
    });

    useEffect(() => {
        fetchInstitutesData();
        fetchAssessment();
        fetchLevels();
    }, [id]);

    const fetchInstitutesData = async () => {
        try {
            const { data } = await fetchInstitutes();
            const options = data?.rows?.map((i) => ({ id: i.child_institute_id, name: i.name })) || [];
            setInstitutes([{ id: 0, name: 'Global' }, ...options]);
        } catch (err) {
            toast.error('Failed to fetch institutes');
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({
            ...prev,
            [name]: value,
        }));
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

    const handelLavel1 = async (levelId) => {
        const token = localStorage.getItem('access_token');
        try {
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

            const formattedData = data?.data[0]?.sublevels?.map(lavel => ({
                id: lavel.id,
                name: lavel.name
            })) || [];

            if (formattedData.length === 0) {
                // toast.error('No sublevels found!');
            }

            return formattedData;  // 🔥 IMPORTANT: return formatted options array

        } catch (error) {
            console.error('Error fetching level details:', error.message);
            //toast.error('Failed to fetch level details');
            return []; // In case of error, return empty array
        }
    };

    const handelLavel2 = async (levelId) => {
        const token = localStorage.getItem('access_token');
        try {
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

            const formattedData = data?.data[0]?.sublevels?.map(lavel => ({
                id: lavel.id,
                name: lavel.name
            })) || [];

            if (formattedData.length === 0) {
                // toast.error('No sublevels found!');
            }

            return formattedData;  // 🔥 Return data instead of setLavel3
        } catch (error) {
            console.error('Error fetching level details:', error.message);
            return [];
        }
    };

    const handelLavel3 = async (levelId) => {
        const token = localStorage.getItem('access_token');
        try {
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
            if (formattedData.length === 0) {
                // toast.error('No sublevels found!');
            }
            return formattedData;  // 🔥 Return data instead of setLavel4
        } catch (error) {
            console.error('Error fetching level details:', error.message);
            //toast.error('Failed to fetch level details');
        }
    };

    const fetchAssessment = async () => {
        setPageLoading(true);
        try {
            const { data } = await getAssessmentById(id);

            const assessmentData = data[0];
            if (!assessmentData) {
                toast.error('No assessment data found');
                return;
            }

            handleApiResponse(assessmentData);

            const updatedSections = [];

            for (const questionBank of assessmentData.test_question_bank) {
                for (const testQuestion of questionBank.test_questions) {
                    if (assessmentData.assessmentType === 'single') {
                        // For SINGLE selection
                        const level1Options = testQuestion.level1 ? await handelLavel1(testQuestion.level1) : [];
                        const level2Options = testQuestion.level2 ? await handelLavel2(testQuestion.level2) : [];
                        const level3Options = testQuestion.level3 ? await handelLavel3(testQuestion.level3) : [];

                        updatedSections.push({
                            level1: testQuestion.level1 || '',
                            level2: testQuestion.level2 || '',
                            level3: testQuestion.level3 || '',
                            level4: testQuestion.level4 || '',
                            lavel2Options: level1Options || [],
                            lavel3Options: level2Options || [],
                            lavel4Options: level3Options || [],
                            marks: testQuestion.marks || 0,
                            question_no: testQuestion.question_no || 0,
                            duration: testQuestion.duration || 0,
                            questions: testQuestion.questions || [],
                            selection_type: testQuestion.selection_type || 'manual',
                            section_name: testQuestion.section_name || 'Section 1',
                        });
                    } else {
                        // For MULTIPLE selection
                        const level1Options = testQuestion.level1 && testQuestion.level1.length
                            ? await handelLavel1(testQuestion.level1)
                            : [];
                        const level2Options = testQuestion.level2 && testQuestion.level2.length
                            ? await handelLavel2(testQuestion.level2)
                            : [];
                        const level3Options = testQuestion.level3 && testQuestion.level3.length
                            ? await handelLavel3(testQuestion.level3)
                            : [];

                        updatedSections.push({
                            level1: testQuestion.level1 || [], // <-- Array
                            level2: testQuestion.level2 || [],
                            level3: testQuestion.level3 || [],
                            level4: testQuestion.level4 || [],
                            lavel2Options: level1Options || [],
                            lavel3Options: level2Options || [],
                            lavel4Options: level3Options || [],
                            marks: testQuestion.marks || 0,
                            question_no: testQuestion.question_no || 0,
                            duration: testQuestion.duration || 0,
                            questions: testQuestion.questions || [],
                            selection_type: testQuestion.selection_type || 'manual',
                            section_name: testQuestion.section_name || 'Section 1',
                        });
                    }
                }
            }

            // Update formData
            setFormData((prev) => ({
                ...prev,
                sections: updatedSections,
            }));

        } catch (err) {
            console.error('Error occurred:', err);
            toast.error('Failed to fetch test details');
        } finally {
            setPageLoading(false);
        }
    };

    const handleApiResponse = (data) => {
        setFormData({
            test_id: data.test_id,
            assessmentType: data.assessmentType || 'single',
            end_date: new Date(data.end_date).toISOString().slice(0, 16),
            start_date: new Date(data.start_date).toISOString().slice(0, 16),
            institute_id: data.institute_id,
            isActive: data.isActive,
            name: data.name,
            result_rule: data.result_rule,
            shuffle_rule: data.shuffle_rule,
            status: data.status,
            //students: data.test_users.map(user => Number(user.id)) || [],
            assessment_information: data.assessment_information || '',
            sections: data.test_question_bank?.map((bank) =>
                bank.test_questions.map((question) => ({
                    section_name: question.section_name || 'Section 1',
                    selection_type: question.selection_type || 'manual',
                    level1: question.level1 || '',
                    level2: question.level2 || '',
                    level3: question.level3 || '',
                    level4: question.level4 || '',
                    question_no: question.question_no || 0,
                    marks: question.marks || 0,
                    duration: question.duration || 0,
                    questions: question.questions || []
                }))
            ).flat() || [], // flatten because test_question_bank can have multiple test_questions
        });
    };

    const handleSectionChange = (index, level, value) => {
        const updatedSections = [...formData.sections];
        updatedSections[index] = {
            ...updatedSections[index],
            [level]: value,
        };
        setFormData({
            ...formData,
            sections: updatedSections,
        });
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
                    selection_type: 'manual', // default
                },
            ],
        }));
    };

    const removeSection = (index) => {
        const updatedSections = formData.sections.filter((_, i) => i !== index);
        setFormData((prevData) => ({ ...prevData, sections: updatedSections }));
    };

    const handelChooseQueston = (index) => {
        setPopupData({
            ...formData,
            question_selection_rule: formData.sections[index].selection_type,
            questions: formData.sections?.[index]?.questions || [],
            assessmentType: formData.assessmentType,
            institute_id: formData.institute_id,
            sectionIndex: index,
        });
        setShowPopup(true);
    }

    const handleClose = (result) => {
        setShowPopup(false);

        if (!result) return;

        setFormData((prev) => ({
            ...prev,
            sections: prev.sections.map((section, index) =>
                (index === popupData.sectionIndex)
                    ? {
                        ...section,
                        questions: result.questions,
                        marks: result.total_marks,
                        question_no: result.total_questions,
                    }
                    : section
            )
        }))
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            const res = await createAssessmentQuestionsBank({
                institute_id: formData.institute_id,
                section: formData.sections
            }); // Use await to resolve the promise
            if (res.success === true) {
                handleUpdate(res.data.question_bank_id);
            } else {
                toast.error('Failed to update assessment!');
            }
        } catch (error) {
            toast.error(error.message || 'Failed to update assessment!');
        } finally {
            setIsLoading(false);
        }
    };

    const handleUpdate = async (questionBankId) => {
        const updatedFormData = {
            test_id: formData.test_id,
            institute_id: formData.institute_id,
            test_name: formData.name,
            test_creater_id: userData.user_id,
            start_date: formData.start_date,
            end_date: formData.end_date,
            result_rule: formData.result_rule,
            shuffle_rule: "Shuffle when students will attempt the exam",
            question_bank_id: questionBankId,
            //students: formData.students,
            assessmentType: formData.assessmentType,
            assessment_information: formData.assessment_information,
        }
        try {
            const res = await updateAssessment(updatedFormData);
            if (res.success === true) {
                toast.success('Assessment updated successfully!');
                navigate('/teacher/all-tests');
            } else {
                toast.error('Failed to update assessment!');
            }
        } catch (error) {
            toast.error(error.message || 'Failed to update assessment!');
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <RootLayout title="Edit Assessment">
            <Button
                label="Back"
                variant="secondary"
                onClick={() => navigate(-1)}
                className="mb-4"
            />
            {pageLoading ? (
                <div role="status" className="flex items-center col-span-full">
                    <svg aria-hidden="true" className="w-8 h-8 text-gray-200 animate-spin dark:text-gray-600 fill-blue-600" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
                        <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
                    </svg>
                    <span className="sr-only">Loading...</span>
                </div>
            ) : (
                <div>
                    <div className="flex space-x-4 border-b mb-6">
                        {['basic', 'questions', 'instruction'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`pb-2 px-4 ${activeTab === tab
                                    ? 'border-b-2 border-blue-600 text-blue-600 font-semibold'
                                    : 'text-gray-500'
                                    }`}
                            >
                                {tab === 'basic'
                                    ? 'Basic Information'
                                    : tab === 'questions'
                                        ? 'Select Questions'
                                        : 'instruction'}
                            </button>
                        ))}
                    </div>

                    <form
                        onSubmit={handleSubmit}
                        className="w-full mx-auto bg-white p-6 rounded-lg shadow mt-6 space-y-6"
                    >
                        {activeTab === 'basic' && (
                            <>
                                <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                                    {/* Select Institute */}
                                    <div>
                                        <MultiSelectDropdown
                                            label="Select Institute"
                                            readonly={true}
                                            options={institutes}
                                            value={formData.institute_id ? JSON.stringify([formData.institute_id]) : JSON.stringify([])}
                                            onChange={(value) => {
                                                const selectedId = value[0] || '';
                                                setFormData({ ...formData, institute_id: selectedId });
                                            }}
                                            multiple={false}
                                        />
                                    </div>

                                    {/* Assessment Name */}
                                    <div>
                                        <InputField
                                            label="Assessment Name"
                                            name="name"
                                            placeholder="Enter Assessment Name"
                                            value={formData.name || ''}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    {/* Start Date */}
                                    <div>
                                        <InputField
                                            label="Start Date & Time"
                                            name="start_date"
                                            type="datetime-local"
                                            value={formData.start_date}
                                            onChange={handleChange}
                                        />
                                    </div>

                                    {/* End Date */}
                                    <div>
                                        <InputField
                                            label="End Date & Time"
                                            name="end_date"
                                            type="datetime-local"
                                            value={formData.end_date}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>

                                {/* Result Display Options */}
                                <div className="grid grid-cols-1 gap-x-6 gap-y-3">
                                    <div>
                                        <label className="block font-medium text-gray-700 mb-2">
                                            Result Display Option
                                        </label>
                                        <div className="flex flex-wrap gap-x-6">
                                            {[
                                                'No result',
                                                'Result immediately after exam submission',
                                                'Result immediately after exam completion',
                                            ].map((option) => (
                                                <label key={option} className="inline-flex items-center space-x-2">
                                                    <input
                                                        type="radio"
                                                        name="result_rule"
                                                        value={option}
                                                        checked={formData.result_rule === option}
                                                        onChange={handleChange}
                                                        className="form-radio"
                                                    />
                                                    <span>{option}</span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}

                        {activeTab === 'questions' && (
                            <>
                                <div className="mb-10" style={{ display: 'none' }}>
                                    <label className="block c-input-label">Assessment Type</label>
                                    <div className="flex gap-x-6">
                                        {['single', 'multiple'].map((type) => (
                                            <label key={type} className="inline-flex items-center space-x-2">
                                                <input
                                                    type="radio"
                                                    name="assessmentType"
                                                    value={type}
                                                    checked={formData.assessmentType === type}
                                                    onChange={() => setFormData((prev) => ({
                                                        ...prev,
                                                        assessmentType: type,
                                                    }))}
                                                    className="form-radio"
                                                />
                                                <span>{type === 'single' ? 'Single Section' : 'Multiple Sections'}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                                {formData.sections.map((section, index) => (
                                    <div key={index} className="section-wrapper mb-6 border-1 border-gray-300 px-4 py-8 rounded shadow-sm">
                                        <h3 className="font-bold mb-2">Section {index + 1}</h3>

                                        {/* Section Name */}
                                        <div>
                                            <InputField
                                                label="Section Name"
                                                name={`section_name_${index}`}
                                                value={section.section_name || ''}
                                                onChange={(e) => handleSectionChange(index, 'section_name', e.target.value)}
                                            />
                                        </div>


                                        <div className="grid grid-cols-2 gap-x-6 gap-y-3 mb-2">
                                            {/* Level 1 */}
                                            <div>
                                                <MultiSelectDropdown
                                                    label="Level 1"
                                                    options={lavel1}
                                                    value={section.level1}
                                                    onChange={async (value) => {
                                                        const selectedLevel1 = Array.isArray(value) ? value[0]?.toString() : value?.toString() || '';

                                                        const level2Options = await handelLavel1(selectedLevel1); // 🔥 get back level2Options

                                                        setFormData((prev) => ({
                                                            ...prev,
                                                            sections: prev.sections.map((sec, i) =>
                                                                i === index
                                                                    ? {
                                                                        ...sec,
                                                                        level1: selectedLevel1,
                                                                        level2: '',
                                                                        level3: '',
                                                                        level4: '',
                                                                        lavel2Options: level2Options, // 🔥 set options inside that section
                                                                        lavel3Options: [],
                                                                        lavel4Options: [],
                                                                    }
                                                                    : sec
                                                            ),
                                                        }));
                                                    }}
                                                    multiple={false}
                                                />
                                            </div>

                                            {/* Level 2 */}
                                            {section.level1 && section.lavel2Options?.length > 0 && (
                                                <div>
                                                    <MultiSelectDropdown
                                                        label="Level 2"
                                                        options={section.lavel2Options}
                                                        value={section.level2}
                                                        onChange={async (value) => {
                                                            const selectedLevel2 = Array.isArray(value) ? value[0]?.toString() : value?.toString() || '';

                                                            const level3Options = await handelLavel2(selectedLevel2); // 🔥 get level 3 options

                                                            setFormData((prev) => ({
                                                                ...prev,
                                                                sections: prev.sections.map((sec, i) =>
                                                                    i === index
                                                                        ? {
                                                                            ...sec,
                                                                            level2: selectedLevel2,
                                                                            level3: '',
                                                                            level4: '',
                                                                            lavel3Options: level3Options, // 🔥 Set inside that section
                                                                            lavel4Options: [],
                                                                        }
                                                                        : sec
                                                                ),
                                                            }));
                                                        }}
                                                        multiple={false}
                                                    />
                                                </div>
                                            )}

                                            {/* Level 3 */}
                                            {section.level2 && section.lavel3Options?.length > 0 && (
                                                <div>
                                                    <MultiSelectDropdown
                                                        label="Level 3"
                                                        options={section.lavel3Options}
                                                        value={section.level3}
                                                        onChange={async (value) => {
                                                            const selectedLevel3 = Array.isArray(value) ? value[0]?.toString() : value?.toString() || '';

                                                            const level4Options = await handelLavel3(selectedLevel3); // 🔥 fetch level 4 options
                                                            setFormData((prev) => ({
                                                                ...prev,
                                                                sections: prev.sections.map((sec, i) =>
                                                                    i === index
                                                                        ? {
                                                                            ...sec,
                                                                            level3: selectedLevel3,
                                                                            level4: '',
                                                                            lavel4Options: level4Options, // 🔥 Store inside section
                                                                        }
                                                                        : sec
                                                                ),
                                                            }));
                                                        }}
                                                        multiple={false}
                                                    />
                                                </div>
                                            )}

                                            {/* Level 4 */}
                                            {section.level3 && section.lavel4Options?.length > 0 && (
                                                <div>
                                                    <MultiSelectDropdown
                                                        label="Level 4"
                                                        options={section.lavel4Options}
                                                        value={section.level4}
                                                        onChange={(value) => {
                                                            const selectedLevel4 = Array.isArray(value) ? value[0]?.toString() : value?.toString() || '';
                                                            setFormData((prev) => ({
                                                                ...prev,
                                                                sections: prev.sections.map((sec, i) =>
                                                                    i === index
                                                                        ? { ...sec, level4: selectedLevel4 }
                                                                        : sec
                                                                ),
                                                            }));
                                                        }}
                                                        multiple={false}
                                                    />
                                                </div>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-3 gap-x-6 gap-y-3 mb-2">
                                            <div>
                                                <InputField
                                                    label="Total Questions"
                                                    placeholder="e.g. 40"
                                                    name={`question_no_${index}`}
                                                    value={section.question_no}
                                                    onChange={(e) => handleSectionChange(index, 'question_no', e.target.value)}
                                                    readOnly
                                                />
                                            </div>
                                            <div>
                                                <InputField
                                                    label="Total Marks"
                                                    placeholder="e.g. 100"
                                                    name={`marks_${index}`}
                                                    value={section.marks}
                                                    onChange={(e) => handleSectionChange(index, 'marks', e.target.value)}
                                                    readOnly
                                                />
                                            </div>
                                            <div>
                                                <InputField
                                                    label="Duration (In minutes)"
                                                    placeholder="e.g. 90 minutes"
                                                    name={`duration_${index}`}
                                                    value={section.duration}
                                                    onChange={(e) => handleSectionChange(index, 'duration', e.target.value)}
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 gap-x-6 gap-y-3 mb-2">
                                            <div>
                                                <label className="block c-input-label">
                                                    Question Selection (Section {index + 1})
                                                </label>
                                                <div className="flex flex-wrap gap-x-6">
                                                    {['manual', 'automatic', 'upload'].map((rule) => (
                                                        <label key={rule} className="inline-flex items-center space-x-2">
                                                            <input
                                                                type="radio"
                                                                name={`selection_type_${index}`}
                                                                value={rule}
                                                                checked={section.selection_type === rule}
                                                                onChange={(e) => handleSectionChange(index, 'selection_type', e.target.value)}
                                                                className="form-radio"
                                                            />
                                                            <span>{rule.charAt(0).toUpperCase() + rule.slice(1)}</span>
                                                        </label>
                                                    ))}
                                                </div>
                                            </div>
                                            <div>
                                                <Button label="Choose Question" onClick={() => handelChooseQueston(index)} />
                                            </div>
                                        </div>

                                        {/* Remove Section Button */}
                                        <button
                                            type="button"
                                            onClick={() => removeSection(index)}
                                            className="bg-red-500 text-white px-4 py-2 rounded mt-4"
                                        >
                                            Remove Section
                                        </button>
                                    </div>
                                ))}

                                {/* Add New Section */}
                                <button
                                    type="button"
                                    onClick={addNewSection}
                                    className="bg-blue-500 text-white px-4 py-2 rounded mt-4"
                                >
                                    Add New Section
                                </button>
                            </>
                        )}

                        {activeTab === 'instruction' && (
                            <div className="grid grid-cols-1 gap-x-6 gap-y-3 mb-2">
                                <TextEditor
                                    label="Assessment Instruction"
                                    name="assessment_information"
                                    value={formData.assessment_information}
                                    onChange={(value) => setFormData({ ...formData, assessment_information: value })}
                                    required={false}
                                    readOnly={false}
                                    className="h-[300px]"
                                />

                                <div className="text-left">
                                    <Button
                                        type="submit"
                                        label={isLoading ? 'Updating...' : 'Update Assessment'}
                                        disabled={isLoading}
                                        variant="primary"
                                        className="w-[220px]"
                                    />
                                </div>
                            </div>
                        )}

                    </form>
                </div>
            )}

            <QuestionPopup
                isOpen={showPopup}
                onClose={handleClose}
                popupData={popupData}
            />
        </RootLayout>
    );
}

export default EditTest;
