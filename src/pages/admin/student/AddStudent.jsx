import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import RootLayout from '../../../components/RootLayout';
import Button from '../../../components/Button';
import InputField from '../../../components/InputField';
import ImageUploader from '../../../components/ImageUploader';
import MultiSelectDropdown from '../../../components/MultiSelectDropdown';
import { createStudent, getStudentById, updateStudent } from '../../../api/student/studentApi';
import { fetchInstitutes, fetchRealCourses, fetchRealDepartments } from '../../../api/institute/instituteApi';
import { VITE_IMG_BASE_URL } from "../../../config/configuration";

const AddOrEditStudent = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const isEditMode = Boolean(id);
    const [isLoading, setIsLoading] = useState(false);
    const [dataFatching, setDataFatching] = useState(false);
    const [institutes, setInstitutes] = useState([]);
    const [courses, setCourses] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [admissionYears, setAdmissionYears] = useState([]);
    const [passingYears, setPassingYears] = useState([]);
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
        course_id: '',
        department_id: '',
        stream: '',
        admission_year: '',
        passing_out_year: ''
    });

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
        fetchInstitutesData();
        fetchCourses();
        fetchDepartments();
        generateYears();
        if (isEditMode) fetchStudentData();
        else {
            const defaultGender = ['Male'];
            setSelectedGender(defaultGender);
            setFormData(prev => ({ ...prev, gender: defaultGender, password: generateRandomPassword() }));
        }
    }, [id]);

    // Generate admission and passing years
    const generateYears = () => {
        const currentYear = new Date().getFullYear();
        const admissionOptions = [];
        const passingOptions = [];
        for (let i = currentYear - 4; i <= currentYear; i++) admissionOptions.push(i);
        for (let i = currentYear; i <= currentYear + 4; i++) passingOptions.push(i);
        setAdmissionYears(admissionOptions);
        setPassingYears(passingOptions);
    };

    const fetchStudentData = async () => {
        try {
            setDataFatching(true);
            const { data } = await getStudentById(id);

            setFormData({
                first_name: data.first_name || '',
                last_name: data.last_name || '',
                email: data.email || '',
                phone_number: data.phone_number || '',
                address: data.address || '',
                department: data.department || '',
                profile_summary: data.profile_summary || '',
                password: generateRandomPassword(),
                profile_pic: data.profile_pic || null,
                course_id: [data.student_additional_data.course_id] || '',
                department_id: [data.student_additional_data.department_id] || '',
                stream: data.student_additional_data.stream || '',
                admission_year: data.student_additional_data.admission_year || '',
                passing_out_year: data.student_additional_data.passing_out_year || ''
            });

            const instituteIds = data.institute_id
                ? data.institute_id.split(',').map(id => parseInt(id.trim()))
                : [];

            const studentGender = data.gender ? [data.gender] : [];
            setSelectedGender(studentGender);
            setSelectedInstituteIds(instituteIds);
        } catch (error) {
            console.log(error);
            toast.error(error?.message || "Failed to fetch student data.");
        } finally {
            setDataFatching(false);
        }
    };

    const fetchInstitutesData = async () => {
        try {
            const { data } = await fetchInstitutes();
            const formattedData = data?.rows?.map(inst => ({ id: inst.child_institute_id, name: inst.name })) || [];
            setInstitutes(formattedData);
        } catch (error) {
            console.error(error);
            toast.error("Failed to fetch institutes.");
        }
    };

    const fetchCourses = async () => {
        try {
            const { data } = await fetchRealCourses();
            console.log("courses data is ", data);
            setCourses(data || []);
        } catch (error) {
            console.error(error);
            toast.error("Failed to fetch courses.");
        }
    };

    const fetchDepartments = async () => {
        try {
            const { data } = await fetchRealDepartments();
            setDepartments(data || []);
        } catch (error) {
            console.error(error);
            toast.error("Failed to fetch departments.");
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleImageUploadSuccess = (imageUrl) => {
        setFormData(prev => ({ ...prev, profile_pic: imageUrl }));
    };

    const validateForm = () => {
        console.log("aedt", formData);
        const { first_name, last_name, email, password, phone_number, address, department_id, profile_summary } = formData;
        if (!first_name.trim() || !last_name.trim()) return toast.error('Name is required.') && false;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return toast.error('Valid email is required.') && false;
        if (!isEditMode && !password.trim()) return toast.error('Password is required.') && false;
        if (!selectedInstituteIds.length) return toast.error('Institute is required.') && false;
        if (!/^\d{10}$/.test(phone_number)) return toast.error('Valid 10-digit phone number is required.') && false;
        if (!address.trim()) return toast.error('Address is required.') && false;
        if (!department_id.length > 0) return toast.error('Department is required.') && false;
        if (!profile_summary.trim()) return toast.error('Profile summary is required.') && false;
        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!validateForm()) return;

        setIsLoading(true);

        const payload = {
            ...formData,
            password: isEditMode ? undefined : formData.password,
            department: formData.department_id[0] || '',
            course: formData.course_id[0] || '',
            institute_id: selectedInstituteIds.join(','),
            gender: selectedGender.join(','),
            profile_pic: formData.profile_pic || null
        };

        if (isEditMode) {
            payload.user_id = parseInt(id);
            if (!formData.password.trim()) delete payload.password;
        } else {
            if (!formData.password.trim()) {
                toast.error('Password is required.');
                setIsLoading(false);
                return;
            }
        }

        try {
            let response;
            if (isEditMode)
                response = await updateStudent(payload);
            else
                response = await createStudent(payload);

            if (!isEditMode && response.success && response.added < 1) {
                toast.info("No new student could be added because some of the emails already exist.");
            }
            else {
                toast.success(isEditMode ? "Student updated successfully!" : "Student created successfully!");
            }


             navigate(-1);
        } catch (error) {
            toast.error(error?.message || 'Something went wrong');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        console.log(formData);
    }, [formData]);

    return (
        <RootLayout title={isEditMode ? "Edit Student" : "Add Student"}>
            <div className="flex items-center justify-between c-filter-sec">
                <Button
                    type="button"
                    label="Go Back"
                    variant="secondary"
                    className="c-add-teacher-btn"
                    onClick={() => navigate(-1)}
                />
            </div>

            {dataFatching ? (
                <div role="status" className="flex items-center justify-center col-span-full py-10">
                    <svg aria-hidden="true" className="w-8 h-8 text-gray-200 animate-spin fill-blue-600" viewBox="0 0 100 101">
                        <path d="M100 50.59C100 78.2 77.61 100.59 50 100.59 22.38 100.59 0 78.2 0 50.59 0 22.97 22.38 0 50 0 77.61 0 100 22.97 100 50.59Z" fill="currentColor" />
                        <path d="M93.96 39.04C96.39 38.4 97.86 35.91 97 33.55 95.29 28.82 92.87 24.36 89.81 20.34 85.84 15.11 80.88 10.72 75.21 7.41 69.54 4.1 63.27 1.94 56.77 1.05 51.76 0.36 46.69 0.44 41.73 1.27 39.26 1.69 37.81 4.19 38.45 6.62 39.08 9.04 41.56 10.47 44.05 10.10 47.85 9.54 51.71 9.52 55.54 10.04 60.86 10.77 65.99 12.54 70.63 15.25 75.27 17.96 79.33 21.56 82.58 25.84 84.91 28.91 86.79 32.29 88.18 35.87 89.08 38.21 91.54 39.67 93.96 39.04Z" fill="currentFill" />
                    </svg>
                    <span className="sr-only">Loading...</span>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="w-full mx-auto bg-white p-6 rounded-lg shadow mt-6 space-y-6">
                    <div className="grid grid-cols-2 gap-6">
                        <InputField label="First Name" name="first_name" value={formData.first_name} onChange={handleChange} />
                        <InputField label="Last Name" name="last_name" value={formData.last_name} onChange={handleChange} />
                        <InputField label="Email" name="email" type="email" value={formData.email} onChange={handleChange} readOnly={isEditMode} />
                        {
                            !isEditMode && (<InputField label="Password" name="password" type="copy" value={formData.password} onChange={handleChange} />)
                        }
                        
                        <MultiSelectDropdown label="Select Institute" options={institutes} value={selectedInstituteIds} onChange={setSelectedInstituteIds} />
                        <InputField label="Phone Number" name="phone_number" value={formData.phone_number} onChange={handleChange} />
                        <MultiSelectDropdown label="Select Gender" options={genders} value={selectedGender} onChange={setSelectedGender} multiple={false} />
                        <InputField label="Address" name="address" value={formData.address} onChange={handleChange} />
                        <MultiSelectDropdown label="Department" options={departments} value={formData.department_id} onChange={(val) => setFormData(prev => ({ ...prev, department_id: val }))} multiple={false} />
                        <MultiSelectDropdown label="Course" options={courses} value={formData.course_id} onChange={(val) => setFormData(prev => ({ ...prev, course_id: val }))} multiple={false} />
                        <InputField label="Stream" name="stream" value={formData.stream} onChange={handleChange} />

                        <div>   </div>
                        <select name="admission_year" value={formData.admission_year} onChange={handleChange} className="border rounded">
                            <option value="">Select Admission Year</option>
                            {admissionYears.map(year => <option key={year} value={year}>{year}</option>)}
                        </select>

                        <select name="passing_out_year" value={formData.passing_out_year} onChange={handleChange} className="border rounded p-2">
                            <option value="">Select Passing Out Year</option>
                            {passingYears.map(year => <option key={year} value={year}>{year}</option>)}
                        </select>
                    </div>

                    <InputField label="Profile Summary" name="profile_summary" value={formData.profile_summary} onChange={handleChange} isTextarea />

                    <ImageUploader initialImageUrl={formData.profile_pic ? `${VITE_IMG_BASE_URL}${formData.profile_pic}` : undefined} onUploadSuccess={handleImageUploadSuccess} />

                    <div className="text-right">
                        <Button type="submit" label={isLoading ? (isEditMode ? 'Updating...' : 'Saving...') : (isEditMode ? 'Update Student' : 'Save Student')} variant="primary" className="w-[200px]" />
                    </div>
                </form>
            )}
        </RootLayout>
    );
};

export default AddOrEditStudent;
