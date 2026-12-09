import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import Button from '../../../components/Button';
import InputField from '../../../components/InputField';
import ImageUploader from '../../../components/ImageUploader';
import { createTeacher, getTeacherById, updateTeacher } from '../../../api/teacher/teacherApi';
import { fetchInstitutes } from '../../../api/institute/instituteApi';
import { VITE_IMG_BASE_URL } from "../../../config/configuration";
import MultiSelectDropdown from '../../../components/MultiSelectDropdown';
import RootLayout from '../../../components/RootLayout';
import { getAllExpertise } from '../../../api/expertise/expertiseApi';
import MultiLevelSubjectSelect from '../../../components/MultiLevelSubjectSelect';
import CustomSelect from '../../../components/Select';

const AddOrEditTeacher = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditMode = Boolean(id);
    const [isLoading, setIsLoading] = useState(false);
    const [dataFatching, setDataFatching] = useState(false);
    const [institutes, setInstitutes] = useState([]);
    const [selectedInstituteIds, setSelectedInstituteIds] = useState([]);
    const [selectedGender, setSelectedGender] = useState('');
    const [formData, setFormData] = useState({
        first_name: '',
        last_name: '',
        email: '',
        password: '',
        phone_number: '',
        address: '',
        profile_pic: null,
        department: '',
        profile_summary: '',
        expertise: '',
        qualification: '',
        experience: ''
    });
    const [treeData, setTreeData] = useState([]);

    const qualificationData = [
        {
            id: 1, name: "Higher Secondary", value: "HS"
        },
        { id: 2, name: "Graduation", value: "graduation" },
        {
            id: 3, name: "Post Graduation", value: "post_graduation"
        },
        {
            id: 4, name: "PhD", value: "phd"
        },
        {
            id: 5, name: "Other", value: "other"
        }
    ]

    const qualificatoinConfig = {
        label: 'name',
        key: 'value'
    };

    const genders = [
        { id: 'Male', name: 'Male' },
        { id: 'Female', name: 'Female' },
        { id: 'Unisex', name: 'Unisex' },
    ];

    const generateRandomPassword = (length = 10) => {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789@#$';
        return Array.from({ length }, () => chars.charAt(Math.floor(Math.random() * chars.length))).join('');
    };

    useEffect(() => {
        fetchAllData();
        if (isEditMode) {
            fetchTeacherData();
        } else {
            const defaultGender = ['Male'];
            setSelectedGender(defaultGender);
            setFormData(prev => ({ ...prev, gender: defaultGender, password: generateRandomPassword() }));
        }
    }, [id]);

    const fetchTeacherData = async () => {
        try {
            setDataFatching(true);
            const { data } = await getTeacherById(id);

            setFormData({
                first_name: data.first_name || '',
                last_name: data.last_name || '',
                email: data.email || '',
                phone_number: data.phone_number || '',
                address: data.address || '',
                department: data.department || '',
                profile_summary: data.profile_summary || '',
                // expertise: data.expertise || '',
                qualification: data.qualification || '',
                experience: data.experience || '',
                password: '',
                profile_pic: data.profile_pic || null,
                expertise: data.expertise ? JSON.parse(data.expertise) : {
                    expertise1: data.expertise.expertise1,
                    expertise2: data.expertise.expertise2,
                    expertise3: data.expertise.expertise3,
                    expertise4: data.expertise.expertise4
                }
            });
            const instituteIds = data.institute_id
                ? data.institute_id.split(',').map(id => parseInt(id.trim()))
                : [];

            const teacherGender = data.gender
                ? [data.gender]  // Convert the gender string into an array
                : [];
            setSelectedGender(teacherGender);
            setSelectedInstituteIds(instituteIds);
        } catch (error) {
            console.log(error);
            toast.error(error?.message || "Failed to fetch teacher data.");
        } finally {
            setDataFatching(false);
        }
    };

    const fetchInstitutesData = async () => {
        try {
            const { data } = await fetchInstitutes();
            const formattedData = data?.rows?.map(institute => ({
                id: institute.child_institute_id,
                name: institute.name
            })) || [];
            setInstitutes(formattedData);
        } catch (error) {
            console.error("Error fetching institutes:", error);
            toast.error("Failed to fetch institutes.");
        }
    };

    const fetchExpertises = async () => {
        const token = localStorage.getItem('access_token');

        try {
            const response = await getAllExpertise();

            const data = response;
            if (!response.success) {
                throw new Error(data?.message || 'Failed to fetch levels');
            }

            if (Array.isArray(data.data.tree)) {
                const addIds = (nodes) =>
                    nodes.map(node => ({
                        ...node,
                        id: node.id || Date.now() + Math.random(),
                        subexpertises: node.subexpertises ? addIds(node.subexpertises) : []
                    }));

                const treeWithIds = addIds(data.data.tree);
                setTreeData(treeWithIds);
            } else {
                throw new Error('Invalid data format: Expected an array of levels');
            }
        } catch (error) {
            toast.error(`Error fetching levels: ${error.message}`);
        } finally {

        }
    };

    const fetchAllData = async () => {
        setDataFatching(true);
        await Promise.all([
            fetchInstitutesData(),
            fetchExpertises()
        ]);
        setDataFatching(false);
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleExpertises = (expertise) => {
        setFormData(prev => ({ ...prev, expertise }));
    };

    const handleImageUploadSuccess = (imageUrl) => {
        setFormData(prev => ({ ...prev, profile_pic: imageUrl }));
    };

    const validateForm = () => {
        const { first_name, last_name, email, password, phone_number, address, department, profile_summary, expertise } = formData;

        if (!first_name.trim() || !last_name.trim()) return toast.error('Name is required.') && false;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return toast.error('Valid email is required.') && false;
        if (!isEditMode && !password.trim()) {
            toast.error('Password is required.');
            return false;
        }
        if (!selectedInstituteIds.length) return toast.error('Institute is required.') && false;
        if (!/^\d{10}$/.test(phone_number)) return toast.error('Valid 10-digit phone number is required.') && false;
        if (!address.trim()) return toast.error('Address is required.') && false;
        if (!department.trim()) return toast.error('Department is required.') && false;
        if (!profile_summary.trim()) return toast.error('Profile summary is required.') && false;
        if (expertise.length < 2) return toast.error('At least two levels of expertise is required.') && false;

        return true;
    };

    const getSelectedQualification = () => {
        let selectedQualiiaction = qualificationData.find(q => q.value === formData.qualification) || 
        { name: 'Select Qualification', value: '' };
        return {label: selectedQualiiaction.name, value: selectedQualiiaction.value}
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setIsLoading(true);

        // Prepare the payload
        const payload = {
            ...formData,
            institute_id: selectedInstituteIds.join(','),
            gender: selectedGender.join(','),
            profile_pic: formData.profile_pic || null,
            expertise: JSON.stringify(formData.expertise)
        };

        if (isEditMode) {
            payload.user_id = parseInt(id);

            if (formData.password.trim()) {
                payload.password = formData.password;
            } else {

                delete payload.password;
            }
        } else {
            if (!formData.password.trim()) {
                toast.error('Password is required.');
                setIsLoading(false);
                return;
            }
            payload.password = formData.password;
        }

        try {
            console.log("Payload:", payload);
            if (isEditMode) {
                await updateTeacher(payload);
                toast.success("Teacher updated successfully!");
            } else {
                await createTeacher(payload);
                toast.success("Teacher created successfully!");
            }
            navigate(-1);
        } catch (error) {
            toast.error(error?.message || 'Something went wrong');
        } finally {
            setIsLoading(false);
        }
    };
    return (
        <RootLayout title={isEditMode ? "Edit Teacher" : "Add Teacher"}>
            <div className="flex items-center justify-between c-filter-sec">
                <Button
                    type="button"
                    label="Go Back"
                    variant="secondary"
                    className="c-add-teacher-btn"
                    onClick={() => navigate(-1)}
                />
            </div>

            {dataFatching && (
                <div role="status" className="flex items-center justify-center col-span-full py-10">
                    <svg aria-hidden="true" className="w-8 h-8 text-gray-200 animate-spin dark:text-gray-600 fill-blue-600" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
                        <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
                    </svg>
                    <span className="sr-only">Loading...</span>
                </div>
            )}
            {!dataFatching && (
                <form onSubmit={handleSubmit} className="w-full mx-auto bg-white p-6 rounded-lg shadow mt-6 space-y-6">
                    <div className="grid grid-cols-2 gap-6">
                        <InputField label="First Name" name="first_name" value={formData.first_name} onChange={handleChange} />
                        <InputField label="Last Name" name="last_name" value={formData.last_name} onChange={handleChange} />
                        <div>
                            <InputField label="Email" name="email" type="email" value={formData.email} onChange={handleChange}
                                readOnly={isEditMode} />
                            {isEditMode && (
                                <p className="text-xs text-gray-500 ml-1 mt-[15px]">Email is not editable.</p>
                            )}
                        </div>
                        <div>
                            <InputField
                                label="Password"
                                name="password"
                                type="text"
                                value={formData.password}
                                onChange={handleChange}
                                readOnly={!isEditMode}
                            />
                            {isEditMode && (
                                <p className="text-xs text-gray-500 ml-1 mt-[15px]">Leave blank to keep existing password.</p>
                            )}
                        </div>
                        <MultiSelectDropdown
                            label="Select Institute"
                            options={institutes}
                            value={selectedInstituteIds}
                            onChange={(value) => setSelectedInstituteIds(value)}
                        />
                        <InputField label="Phone Number" name="phone_number" value={formData.phone_number} onChange={handleChange} />
                        <MultiSelectDropdown
                            label="Select Gender"
                            options={genders}
                            value={selectedGender}
                            onChange={(value) => setSelectedGender(value)}
                            multiple={false}
                        />
                        <InputField label="Address" name="address" value={formData.address} onChange={handleChange} />
                        <InputField label="Department" name="department" value={formData.department} onChange={handleChange} />
                        <div></div>
                        <MultiLevelSubjectSelect levelTree={treeData} onChange={handleExpertises} type='expertise' defaultLevels={formData.expertise} />
                        {/* <InputField label="Qualification" name="qualification" value={formData.qualification} onChange={handleChange} /> */}
                        <CustomSelect data={qualificationData} config={qualificatoinConfig} label={"Qualification"} defaultValue={getSelectedQualification()} onSelect={(value) => setFormData(prev => ({ ...prev, qualification: value.value }))} />
                        <InputField label="Years of Experience" name="experience" value={formData.experience} type='number' onChange={handleChange} />
                    </div>

                    <InputField
                        label="Profile Summary"
                        name="profile_summary"
                        value={formData.profile_summary}
                        onChange={handleChange}
                        isTextarea
                    />

                    <ImageUploader
                        initialImageUrl={formData.profile_pic ? `${VITE_IMG_BASE_URL}${formData.profile_pic}` : undefined}
                        onUploadSuccess={handleImageUploadSuccess}
                    />

                    <div className="text-right">
                        <Button
                            type="submit"
                            label={isLoading ? (isEditMode ? 'Updating...' : 'Saving...') : (isEditMode ? 'Update Teacher' : 'Save Teacher')}
                            variant="primary"
                            className="w-[200px]"
                        />
                    </div>
                </form>
            )}
        </RootLayout>
    );
};

export default AddOrEditTeacher;
