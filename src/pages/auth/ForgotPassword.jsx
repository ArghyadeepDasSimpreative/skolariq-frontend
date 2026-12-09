import React, { useState } from 'react';
import { FaEnvelope } from "react-icons/fa";
import InputField from '../../components/InputField';
import Button from '../../components/Button';
import { Link, useNavigate } from 'react-router-dom';
import { VITE_BASE_URL } from '../../config/configuration';
import { toast } from 'react-toastify';
import logo from "../../assets/skolar-logo.png";

function ForgotPassword({ backToLogin }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await fetch(`${VITE_BASE_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Failed to send link');

      toast.success("We have sent the OTP! Check your email.");

      setTimeout(() => {
        navigate(`/otp?email=${encodeURIComponent(email)}`);
      }, 1500);
    } catch (err) {
      console.error(err);
      toast.error(err.message || 'An error occurred during request');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center h-[80vh] w-full">
      <div className="w-full max-w-md p-8 rounded-2xl bg-white">
        {/* Logo */}
        <div className="flex justify-center mb-10 w-full">
          <img src={logo} alt="logo" className="h-13 w-auto" />
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <InputField
            type="email"
            label="Email Address"
            placeholder="Enter your email"
            icon={<FaEnvelope color="#757575" />}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />

          <Button
            type="submit"
            label={isLoading ? 'Submitting...' : 'Submit'}
            disabled={isLoading}
            className="w-full"
          />

          <div className="flex justify-center">
            <button
              type="button"
              onClick={backToLogin}
              className="text-sm text-blue-600 hover:underline"
            >
              Back to Login
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default ForgotPassword;
