import React, { useEffect, useState } from 'react';
import logo from '../../assets/optinovo-logo.svg';
import { FaEnvelope, FaLock } from 'react-icons/fa';
import InputField from '../../components/InputField';
import Button from '../../components/Button';
import { Link, useNavigate } from 'react-router-dom';
import { VITE_BASE_URL } from '../../config/configuration';
import { useSelector, useDispatch } from 'react-redux';
import { setToken } from '../../redux/reducer/userReducer';
import { toast } from 'react-toastify';
import ChangeInstituteModal from '../../components/ChangeInstituteModal';

function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [showInstituteModal, setShowInstituteModal] = useState(false);
  const [instituteOptions, setInstituteOptions] = useState([]);
  const [selectedInstitute, setSelectedInstitute] = useState('');
  const [loginData, setLoginData] = useState(null);

  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });

  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value.trimStart()
    }));
  };

  const redirectToDashboard = (role) => {
    if (role === "0") {
      navigate("/admin/dashboard");
    } else if (role === "1") {
      navigate("/student/assessments-center");
    } else if (role === "2") {
      navigate("/teacher/dashboard");
    }
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    const { email, password } = formData;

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
    <>
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="c-login-form-area">
          <img src={logo} alt="logo" className="mx-auto mb-6 h-12" />

          <form onSubmit={handleSubmit}>
            <InputField
              name="email"
              type="email"
              label="Email Address"
              placeholder="Enter your email"
              icon={<FaEnvelope color="#757575" />}
              value={formData.email}
              onChange={handleChange}
              required
            />

            <InputField
              name="password"
              type="password"
              label="Password"
              placeholder="Enter your password"
              icon={<FaLock color="#757575" />}
              value={formData.password}
              onChange={handleChange}
              required
            />

            <Button
              type="submit"
              label={isLoading ? 'Logging in...' : 'Login'}
              disabled={isLoading}
            />

            <div className="mt-4 text-center">
              <Link to="/forgot-password" className="text-blue-600 text-sm hover:underline">
                Forgot Password?
              </Link>
            </div>
          </form>
        </div>
      </div>
      <ChangeInstituteModal
        isOpen={showInstituteModal}
        title="You are associated with multiple institutes."
        message="Choose the institute you want to log into."
        onCancel={() => setShowInstituteModal(false)}
        onConfirm={handleInstituteConfirm}
        options={instituteOptions}
        selected={selectedInstitute}
        setSelected={setSelectedInstitute}
      />

    </>
  );
}

export default Login;
