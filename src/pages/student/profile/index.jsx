import RootLayout from "../../../components/RootLayout";
import { getProfile, resetPassword, updateProfileImage, updateProfile } from "../../../api/profile/profileApi";
import { useEffect, useState } from "react";
import Spinner from "../../../components/Spinner";
import ErrorComponent from "../../../components/ErrorComponent";
import InputField from "../../../components/InputField";
import Button from "../../../components/Button";
import { toast } from "react-toastify";

import ProfileSidebar from "./ProfileSidebar";
import TabPanel from "./TabPanel";
import {
  studentAdditionalInfoOtpSend,
  studentAdditionalInfoOtpVerify,
  updateStudentAdditionalInfo,
} from "../../../api/retail-user/retailUserApi";
import OTPInput from "../../../components/OtpInput";
import CustomSelect from "../../../components/Select";
import { useProfileImage } from "../../../context/ProfileImageContext";

const GENDER_OPTIONS = [
  { value: "Male", label: "Male" },
  { value: "Female", label: "Female" },
  { value: "Unisex", label: "Other" },
];

const StudentProfilePage = () => {
  const { setProfileImage } = useProfileImage();

  const [profileInfo, setProfileInfo] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [retypePassword, setRetypePassword] = useState("");
  const [passwordChangeLoading, setPasswordChangeLoading] = useState(false);

  const [additionalInfoMail, setAdditinalInfoMail] = useState("");
  const [additionalMailOtpSendLoading, setAdditionalMailOtpSendLoading] = useState(false);
  const [additionalMailOtpSent, setAdditionalMailOtpSent] = useState(false);
  const [otpValue, setOtpValue] = useState("");
  const [otpVerifyLoading, setOtpVerifyLoading] = useState(false);
  const [additionalMailVerified, setAdditionalMailVerified] = useState(false);

  const [enrollmentNumber, setEnrollmentNumber] = useState("");
  const [passingOutYear, setPassingOutYear] = useState(null);

  // ── Profile edit state ─────────────────────────────────────────────────────
  const [selectedGender, setSelectedGender] = useState(null);
  const [profileUpdateLoading, setProfileUpdateLoading] = useState(false);

  const getProfileData = async () => {
    try {
      setLoading(true);
      const response = await getProfile();
      if (response.success) {
        const data = response.data;
        setProfileInfo(data);

        // Seed gender dropdown from profile
        if (data.gender) {
          const matched = GENDER_OPTIONS.find(
            (o) => o.value.toLowerCase() === data.gender.toLowerCase()
          );
          setSelectedGender(matched || null);
        }

        if (data.institute_user_type === 1 && data.additional_info) {
          const addInfo = data.additional_info;
          setAdditinalInfoMail(addInfo.alternate_email || "");
          setEnrollmentNumber(addInfo.enrollment_number || "");
          setPassingOutYear(addInfo.passing_out_year || null);
          setAdditionalMailVerified(addInfo.otp_verified || false);
        }

        const userDataStr = localStorage.getItem("userData");
        if (userDataStr) {
          const userData = JSON.parse(userDataStr);
          const updatedUserData = {
            ...userData,
            profile_picture: data.profile_pic || userData.profile_picture,
          };
          localStorage.setItem("userData", JSON.stringify(updatedUserData));
        }

        setError(null);
      } else {
        setError(response.message || "Failed to fetch profile data.");
      }
    } catch (err) {
      setError(err.message || "An error occurred while fetching profile data.");
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateProfileImage = async (file) => {
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await updateProfileImage(formData);

      if (response.success) {
        const newProfilePic = response.data?.profile_pic;

        if (newProfilePic) {
          setProfileImage(newProfilePic);
        }

        const userDataStr = localStorage.getItem("userData");
        if (userDataStr) {
          const userData = JSON.parse(userDataStr);
          const updatedUserData = {
            ...userData,
            profile_picture: newProfilePic,
          };
          localStorage.setItem("userData", JSON.stringify(updatedUserData));
        }

        toast.success("Profile image updated!");
        getProfileData();
      } else {
        toast.error(response.message || "Failed to update profile picture");
      }
    } catch (err) {
      toast.error("Error uploading image");
    }
  };

  const handlePasswordReset = async () => {
    setPasswordChangeLoading(true);
    if (newPassword !== retypePassword) {
      toast.error("New passwords do not match");
      setPasswordChangeLoading(false);
      return;
    }
    try {
      const response = await resetPassword({ oldPassword, newPassword });
      if (response.success) {
        toast.success("Password reset successfully!");
        setOldPassword("");
        setNewPassword("");
        setRetypePassword("");
      } else {
        toast.error(response.message || "Password reset failed");
      }
    } catch (err) {
      toast.error(err.message || "Error resetting password");
    } finally {
      setPasswordChangeLoading(false);
    }
  };

  // ── Overall profile update ─────────────────────────────────────────────────
  const handleUpdateProfile = async () => {
    if (!selectedGender) {
      toast.error("Please select a gender.");
      return;
    }
    setProfileUpdateLoading(true);
    try {
      const response = await updateProfile({ gender: selectedGender.value });
      if (response.success) {
        toast.success("Profile updated successfully!");
        getProfileData();
      } else {
        toast.error(response.message || "Failed to update profile.");
      }
    } catch (err) {
      toast.error(err.message || "Something went wrong while updating profile.");
    } finally {
      setProfileUpdateLoading(false);
    }
  };

  const handleAdditionalInfoOtpSend = async () => {
    if (!additionalInfoMail) {
      toast.error("Email is required.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(additionalInfoMail)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    const storedUserData = localStorage.getItem("userData");
    let user_id = null;
    if (storedUserData) {
      const parsedUser = JSON.parse(storedUserData);
      user_id = parsedUser?.user_id || parsedUser?.id || null;
    }
    if (!user_id) {
      toast.error("User not found. Please log in again.");
      return;
    }

    setAdditionalMailOtpSendLoading(true);
    try {
      const response = await studentAdditionalInfoOtpSend({ email: additionalInfoMail, user_id });
      if (response.success) {
        toast.success("OTP sent successfully.");
        setAdditionalMailOtpSent(true);
      } else {
        throw new Error(response.message || "Failed to send OTP.");
      }
    } catch (err) {
      toast.error(err.message || "Something went wrong while sending OTP.");
    } finally {
      setAdditionalMailOtpSendLoading(false);
    }
  };

  const handleVerifyAdditionalInfoOtp = async () => {
    if (!otpValue || otpValue.length !== 6) {
      toast.error("Please enter the 6-digit OTP.");
      return;
    }

    const storedUserData = localStorage.getItem("userData");
    let user_id = null;
    if (storedUserData) {
      const parsedUser = JSON.parse(storedUserData);
      user_id = parsedUser?.user_id || parsedUser?.id || null;
    }
    if (!user_id) {
      toast.error("User not found. Please log in again.");
      return;
    }

    setOtpVerifyLoading(true);
    try {
      const response = await studentAdditionalInfoOtpVerify({
        email: additionalInfoMail,
        user_id,
        otp: otpValue,
      });
      if (response.success) {
        toast.success("Additional email verified successfully!");
        setAdditionalMailOtpSent(false);
        setOtpValue("");
        setAdditionalMailVerified(true);
      } else {
        throw new Error(response.message || "OTP verification failed");
      }
    } catch (err) {
      toast.error(err.message || "Something went wrong while verifying OTP.");
    } finally {
      setOtpVerifyLoading(false);
    }
  };

  const handleUpdateAdditionalInfo = async () => {
    const storedUserData = localStorage.getItem("userData");
    let user_id = null;
    if (storedUserData) {
      const parsedUser = JSON.parse(storedUserData);
      user_id = parsedUser?.user_id || parsedUser?.id || null;
    }
    if (!user_id) {
      toast.error("User not found. Please log in again.");
      return;
    }

    const payload = {
      user_id,
      alternate_email: additionalInfoMail,
      enrollment_number: enrollmentNumber,
      passing_out_year: passingOutYear,
    };

    try {
      const response = await updateStudentAdditionalInfo(payload);
      if (response.success) {
        toast.success("Additional info updated successfully!");
        getProfileData();
      } else {
        toast.error(response.message || "Failed to update additional info.");
      }
    } catch (err) {
      toast.error(err.message || "Something went wrong while updating info.");
    }
  };

  const getStudentYear = (year) => {
    switch (year) {
      case 1: return "1st Year";
      case 2: return "2nd Year";
      case 3: return "3rd Year";
      case 4: return "4th Year";
      default: return "1st Year";
    }
  };

  const generatePassingYears = () => [
    { year: 2023 },
    { year: 2024 },
    { year: 2025 },
    { year: 2026 },
    { year: 2027 },
    { year: 2028 },
  ];

  useEffect(() => {
    getProfileData();
  }, []);

  return (
    <RootLayout title="Profile">
      {loading ? (
        <div className="h-[40vh] flex justify-center items-center">
          <Spinner />
        </div>
      ) : error ? (
        <ErrorComponent message={error} />
      ) : (
        <div className="flex gap-6">
          <ProfileSidebar
            profilePic={profileInfo?.profile_pic}
            onImageChange={handleUpdateProfileImage}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
          />
          <div className="flex-1 bg-white rounded-2xl shadow p-6">

            {/* ── Profile Tab ─────────────────────────────────────────────── */}
            {activeTab === "profile" && (
              <TabPanel title="Profile Details">
                <div className="flex flex-col gap-6">
                  <div className="grid grid-cols-2 gap-4">
                    <InputField
                      label="First Name"
                      value={profileInfo?.first_name || ""}
                      readOnly
                    />
                    <InputField
                      label="Last Name"
                      value={profileInfo?.last_name || ""}
                      readOnly
                    />
                    <CustomSelect
                      label="Gender"
                      data={GENDER_OPTIONS}
                      config={{ key: "value", label: "label" }}
                      value={selectedGender}
                      onSelect={(val) => setSelectedGender(val)}
                    />
                    <InputField
                      label="Email"
                      value={profileInfo?.email || ""}
                      readOnly
                    />
                    <InputField
                      label="Phone Number"
                      value={profileInfo?.phone_number || ""}
                      readOnly
                    />
                    <InputField
                      label="Course"
                      value={profileInfo?.department || ""}
                      readOnly
                    />
                    <InputField
                      label="Institute"
                      value={
                        profileInfo?.institute?.is_personal_subscription
                          ? profileInfo.additional_info.secondary_institute_name
                          : profileInfo?.institute?.name || ""
                      }
                      readOnly
                    />
                  </div>

                  {/* Update button — bottom right */}
                  <div className="flex justify-end pt-2 border-t border-slate-100">
                    <Button
                      label={profileUpdateLoading ? "Saving…" : "Update Profile"}
                      onClick={handleUpdateProfile}
                      isLoading={profileUpdateLoading}
                      disabled={profileUpdateLoading}
                    />
                  </div>
                </div>
              </TabPanel>
            )}

            {/* ── Password Tab ─────────────────────────────────────────────── */}
            {activeTab === "password" && (
              <TabPanel title="Reset Password">
                <div className="space-y-4 max-w-md">
                  <InputField
                    type="password"
                    label="Old Password"
                    value={oldPassword}
                    onChange={(e) => setOldPassword(e.target.value)}
                  />
                  <InputField
                    type="password"
                    label="New Password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                  <InputField
                    type="password"
                    label="Retype New Password"
                    value={retypePassword}
                    onChange={(e) => setRetypePassword(e.target.value)}
                  />
                  <Button
                    label="Reset Password"
                    onClick={handlePasswordReset}
                    isLoading={passwordChangeLoading}
                    disabled={!oldPassword || !newPassword || passwordChangeLoading}
                  />
                </div>
              </TabPanel>
            )}

            {/* ── Additional Info Tab ──────────────────────────────────────── */}
            {activeTab === "additionalInfo" && (
              <TabPanel title="Additional Info">
                <div className="space-y-4 max-w-md">
                  {!additionalMailVerified ? (
                    !additionalMailOtpSent ? (
                      <div className="my-4 p-4 border border-slate-300 rounded bg-slate-50 flex flex-col items-center gap-3">
                        <p className="font-semibold">
                          Please verify your additional mail
                        </p>
                        <InputField
                          type="email"
                          label="Additional Mail"
                          value={additionalInfoMail}
                          onChange={(e) => setAdditinalInfoMail(e.target.value)}
                        />
                        <Button
                          label="Send OTP"
                          onClick={handleAdditionalInfoOtpSend}
                          isLoading={additionalMailOtpSendLoading}
                          disabled={additionalMailOtpSendLoading || !additionalInfoMail}
                        />
                      </div>
                    ) : (
                      <div className="my-4 p-4 border border-slate-300 rounded bg-slate-50 flex flex-col items-center gap-3">
                        <p className="font-semibold">
                          Enter OTP sent to {additionalInfoMail}
                        </p>
                        <OTPInput
                          number={6}
                          value={otpValue}
                          onChange={setOtpValue}
                          autoFocus
                        />
                        <Button
                          label="Verify OTP"
                          onClick={handleVerifyAdditionalInfoOtp}
                          isLoading={otpVerifyLoading}
                          disabled={otpVerifyLoading || otpValue.length !== 6}
                        />
                      </div>
                    )
                  ) : (
                    <div className="space-y-3">
                      <InputField
                        label="Additional Email"
                        value={additionalInfoMail}
                        readOnly
                        onChange={(e) => setAdditinalInfoMail(e.target.value)}
                      />
                      <InputField
                        label="Enrollment Number"
                        value={enrollmentNumber}
                        onChange={(e) => setEnrollmentNumber(e.target.value)}
                      />
                      <CustomSelect
                        label="Passing Out Year"
                        data={generatePassingYears()}
                        config={{ key: "year", label: "year" }}
                        defaultValue={
                          passingOutYear
                            ? { value: passingOutYear, label: passingOutYear }
                            : null
                        }
                        onSelect={(val) => setPassingOutYear(val?.value)}
                      />
                      <Button label="Save" onClick={handleUpdateAdditionalInfo} />
                    </div>
                  )}
                </div>
              </TabPanel>
            )}

          </div>
        </div>
      )}
    </RootLayout>
  );
};

export default StudentProfilePage;