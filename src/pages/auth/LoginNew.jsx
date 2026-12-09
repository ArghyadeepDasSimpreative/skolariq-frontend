import { useState } from "react";
import personImage from "../../assets/login-page-person.png";
import optinnovoLogo from "../../assets/optinovo-logo.svg";
import { IoMdMail } from "react-icons/io";
import { FaLock } from "react-icons/fa6";
import { AiOutlineEye, AiOutlineEyeInvisible } from "react-icons/ai";
import { ClipLoader } from "react-spinners";
import { toast } from "react-toastify";
import { VITE_BASE_URL } from "../../config/configuration";
import ChangeInstituteModal from "../../components/ChangeInstituteModal";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { setToken } from '../../redux/reducer/userReducer';

export default function LoginPageNew() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [loginData, setLoginData] = useState(null);
    const [showInstituteModal, setShowInstituteModal] = useState(false);
    const [instituteOptions, setInstituteOptions] = useState([]);
    const [selectedInstitute, setSelectedInstitute] = useState('');

    const redirectToDashboard = (role) => {
        if (role === "0") {
            navigate("/admin/dashboard");
        } else if (role === "1") {
            navigate("/student/dassessments-center");
        } else if (role === "2") {
            navigate("/teacher/dashboard");
        }
    };

    const handleSubmit = async () => {

        setIsLoading(true);

        if (!email || !password) {
            toast.error('Both email and password are required.');
            setIsLoading(false);
            return;
        }

        try {
            const response = await fetch(`${VITE_BASE_URL}/auth/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data?.message || 'Login failed');
            }

            if (Array.isArray(data?.data?.institutes) && data.data.institutes.length > 0) {
                setLoginData(data);

                /* If the user has multiple institutes, show the modal to select one */
                if (data.data.institutes.length > 1) {
                    setShowInstituteModal(true);
                    toast.warning('Please select an institute to continue.');
                    setInstituteOptions(data.data.institutes.map((inst) => ({
                        label: inst.name,
                        value: inst.child_institute_id
                    })));
                    /* If the user has only one institute, set it as selected and proceed with login */
                } else {
                    setShowInstituteModal(false);
                    setInstituteOptions([]);
                    const updatedUserData = {
                        ...data?.data,
                        selectedInstituteId: Number(data.data.institutes[0].child_institute_id), // Attach selected institute
                    };

                    dispatch(
                        setToken({
                            accessToken: data.token,
                            userRole: data?.data?.role != null ? data.data.role.toString() : null,
                            userData: updatedUserData
                        })
                    );

                    toast.success('Login successful!');
                    setShowInstituteModal(false);

                    const role = (data?.data?.role).toString();
                    redirectToDashboard(role);
                }
            } else {
                dispatch(
                    setToken({
                        accessToken: data.token,
                        userRole: (data?.data?.role).toString() || null,
                        userData: data?.data || null
                    })
                );
                toast.success('Login successful!');
                const role = (data?.data?.role).toString();
                redirectToDashboard(role);
            }

        } catch (err) {
            console.error(err);
            toast.error(err.message || 'An error occurred during login');
        } finally {
            setIsLoading(false);
        }
    };

    const handleInstituteConfirm = () => {
        if (!selectedInstitute) {
            toast.error("Please select an institute to continue.");
            return;
        }

        if (!loginData) {
            toast.error("Login data missing.");
            return;
        }

        const updatedUserData = {
            ...loginData.data,
            selectedInstituteId: Number(selectedInstitute), // Attach selected institute
        };

        dispatch(
            setToken({
                accessToken: loginData.token,
                userRole: (loginData?.data?.role).toString() || null,
                userData: updatedUserData
            })
        );

        toast.success('Login successful!');
        setShowInstituteModal(false);

        const role = (loginData?.data?.role).toString();
        redirectToDashboard(role);
    };



    return (
        <div className="flex w-full min-h-screen justify-center items-center">
            <div
                className="shadow-xl rounded-[40px] w-[90vw] sm:w-[55vw] h-[65vh] bg-white p-6 flex justify-between items-center"
                style={{ boxShadow: "rgba(0, 0, 0, 0.24) 0px 3px 8px" }}
            >
                <div className="h-full w-[45%] md:w-0 lg:w-[40%] rounded-[30px] bg-[#E5F1FD] p-6">
                    <img
                        src={personImage}
                        alt="Login Illustration"
                        className="h-full w-full object-cover rounded-[40px]"
                    />
                </div>
                {
                    !showInstituteModal && <div className="flex-1 flex flex-col justify-start items-center h-full py-8 px-10">
                        <img src={optinnovoLogo} alt="Optinnovo Logo" className="h-14 mb-6" />

                        {/* Email Field with Label */}
                        <div className="w-full mb-4">
                            <label className="block text-left text-[#8A8989] mb-2 text-md">Email</label>
                            <div className="flex items-center bg-[#E5F1FD] border-2 border-[#8A8989] rounded-[20px] px-4 py-3">
                                <IoMdMail className="text-[#8A8989] mr-4 text-xl" />
                                <input
                                    type="email"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    placeholder="Email"
                                    className="bg-transparent outline-none w-full text-lg placeholder-[#8A8989]"
                                />
                            </div>
                        </div>

                        {/* Password Field with Label */}
                        <div className="w-full mb-6">
                            <label className="block text-left text-[#8A8989] mb-2 text-md">Password</label>
                            <div className="flex items-center bg-[#E5F1FD] border-2 border-[#8A8989] rounded-[20px] px-4 py-3">
                                <FaLock className="text-[#8A8989] mr-4 text-xl" />
                                <input
                                    type={showPassword ? "text" : "password"}
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    placeholder="Password"
                                    className="bg-transparent outline-none w-full text-lg placeholder-[#8A8989]"
                                />
                                <div
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="cursor-pointer text-[#8A8989] ml-2"
                                >
                                    {showPassword ? (
                                        <AiOutlineEyeInvisible className="text-lg" />
                                    ) : (
                                        <AiOutlineEye className="text-lg" />
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Login Button */}
                        <button
                            className={`${isLoading ? "bg-[#8FA3B0] text-white cursor-not-allowed" : "bg-[#1678FF] text-white cursor-pointer hover:bg-blue-600"} rounded-xl p-2 text-lg  transition-all duration-300 px-6
                            flex justify-center items-center
                            mt-1`}
                            disabled={isLoading}
                            onClick={handleSubmit}
                        >
                            {isLoading ? "...Please wait" : "Login"}
                        </button>

                        {/* Forgot Password */}
                        <p className="mt-4 text-[#0E529F85] text-lg cursor-pointer">
                            Forgot password?
                        </p>
                    </div>
                }

            </div>
        </div>
    );
}
