import { useState } from "react";
import { toast } from "react-toastify";
import { MdPhone, MdEmail, MdLocationOn } from "react-icons/md";
import RootLayout from "../../../components/RootLayout.jsx";
import Button from "../../../components/Button.jsx";
import InputField from "../../../components/InputField.jsx";
import { postComplainByStudent } from "../../../api/contact-us/index.js";
import logo from "../../../assets/skolar-logo.png";

const ContactUsPage = () => {
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone_number: "",
    content: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [submitSuccess, setSubmitSuccess] = useState(false);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.first_name.trim())
      newErrors.first_name = "First name is required";
    if (!formData.last_name.trim())
      newErrors.last_name = "Last name is required";
    if (!formData.email.trim()) newErrors.email = "Email is required";
    else if (!/^\S+@\S+\.\S+$/.test(formData.email.trim()))
      newErrors.email = "Please enter valid email";

    if (!formData.phone_number.trim())
      newErrors.phone_number = "Phone number is required";
    else {
      const cleanPhone = formData.phone_number.replace(/[^0-9]/g, "");
      if (cleanPhone.length !== 10)
        newErrors.phone_number = "Phone must be exactly 10 digits";
    }

    if (!formData.content.trim()) newErrors.content = "Query is required";
    else if (formData.content.trim().length < 10)
      newErrors.content = "Query must be at least 10 characters";

    return newErrors;
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateForm();

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setLoading(true);
    setErrors({});

    try {
      const response = await postComplainByStudent(formData);
      if (response.success) {
        toast.success("Your query has been submitted successfully!");
        setFormData({
          first_name: "",
          last_name: "",
          email: "",
          phone_number: "",
          content: "",
        });
        setSubmitSuccess(true);
      } else {
        toast.error(response.message || "Submission failed. Please try again.");
      }
    } catch (error) {
      console.error("Submit error:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <RootLayout title="Contact Us">
      <div className="min-h-screen py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            {/* Left Side - Company Info */}
            <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
              <div className="text-center mb-8">
                <img
                  src={logo}
                  alt="Skolar Logo"
                  className="w-40 h-12 mx-auto mb-6 object-contain"
                />
                <h2 className="text-2xl font-semibold text-gray-900 mb-2">
                  Contact Information
                </h2>
                <p className="text-sm text-gray-600">
                  Reach out to us through any of the channels below.
                </p>
              </div>

              <div className="space-y-5">
                {/* Office */}
                <div className="flex items-start space-x-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <div className="flex-none w-10 h-10 bg-white border border-gray-200 rounded-xl flex items-center justify-center">
                    <MdLocationOn className="w-5 h-5 text-gray-700" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">
                      Office Address
                    </p>
                    <p className="text-sm text-gray-600 mt-1">
                      {/* Add address here when ready */}
                      Bengal Eco Intelligent Park, Module - 26B, 14th Floor, Plot No. 3, EM Block, Sector V, Bidhannagar, Kolkata, West Bengal 700091
                    </p>
                  </div>
                </div>

                {/* Phone */}
                <div className="flex items-start space-x-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <div className="flex-none w-10 h-10 bg-white border border-gray-200 rounded-xl flex items-center justify-center">
                    <MdPhone className="w-5 h-5 text-gray-700" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">Phone</p>
                    <a
                      href="tel:+919876543210"
                      className="text-sm text-gray-700 hover:text-gray-900 font-medium mt-1 inline-block"
                    >
                      {/* +91 091021 38712 */}
                      +91 98307 19578
                    </a>
                  </div>
                </div>

                {/* Email */}
                <div className="flex items-start space-x-4 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                  <div className="flex-none w-10 h-10 bg-white border border-gray-200 rounded-xl flex items-center justify-center">
                    <MdEmail className="w-5 h-5 text-gray-700" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 text-sm">Email</p>
                    <a
                      href="mailto:contact@optinovo.com"
                      className="text-sm text-gray-700 hover:text-gray-900 font-medium mt-1 inline-block"
                    >
                      contact@optinovo.com
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side - Query Form */}
            <div className="bg-white rounded-3xl shadow-xl p-8 border border-gray-100">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-semibold text-gray-900 mb-2">
                  Query form
                </h3>
                <p className="text-gray-600 text-sm max-w-md mx-auto">
                  Fill out the form below and we'll get back to you soon.
                </p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InputField
                    name="first_name"
                    label="First Name *"
                    placeholder="Enter your first name"
                    value={formData.first_name}
                    onChange={handleInputChange}
                    error={errors.first_name}
                  />
                  <InputField
                    name="last_name"
                    label="Last Name *"
                    placeholder="Enter your last name"
                    value={formData.last_name}
                    onChange={handleInputChange}
                    error={errors.last_name}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <InputField
                    name="email"
                    label="Email Address *"
                    type="email"
                    placeholder="your@email.com"
                    value={formData.email}
                    onChange={handleInputChange}
                    error={errors.email}
                  />
                  <InputField
                    name="phone_number"
                    label="Phone Number *"
                    placeholder="9876543210"
                    value={formData.phone_number}
                    onChange={handleInputChange}
                    error={errors.phone_number}
                  />
                </div>

                <InputField
                  name="content"
                  label="Your Query *"
                  placeholder="Describe your query in detail..."
                  value={formData.content}
                  onChange={handleInputChange}
                  isTextarea={true}
                  error={errors.content}
                />

                <Button
                  type="submit"
                  label={loading ? "Submitting..." : "Submit"}
                  variant="primary"
                  isLoading={loading}
                  className="w-full py-3 text-base font-semibold"
                />
              </form>

              {submitSuccess && (
                <div className="mt-8 p-6 bg-green-50 border border-green-200 rounded-2xl text-center">
                  <h4 className="text-lg font-semibold text-green-800 mb-2">
                    Thank You!
                  </h4>
                  <p className="text-sm text-green-700">
                    Your query has been submitted successfully. Our team will
                    review it and respond as soon as possible.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </RootLayout>
  );
};

export default ContactUsPage;
