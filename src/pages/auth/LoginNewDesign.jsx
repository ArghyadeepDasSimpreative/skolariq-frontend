import { useState, useCallback, useRef } from "react";
import backgroundImage from "../../assets/login-background.jpg";
import skolarLogo from "../../assets/skolar-logo.png";
import { BeatLoader } from "react-spinners";
import ChangeInstituteModal from "../../components/ChangeInstituteModal";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { IoEye, IoEyeOff } from "react-icons/io5";
import { VITE_BASE_URL } from "../../config/configuration";
import { setToken } from "../../redux/reducer/userReducer";
import { toast } from "react-toastify";
import { FiUser } from "react-icons/fi";
import { MdLockOutline } from "react-icons/md";
import ForgotPassword from "./ForgotPassword";

export default function LoginNewDesign() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const redirectedReason = searchParams.get("redirected");
  const showUnauthBanner = redirectedReason === "unauth";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [loginData, setLoginData] = useState(null);
  const [showInstituteModal, setShowInstituteModal] = useState(false);
  const [instituteOptions, setInstituteOptions] = useState([]);
  const [selectedInstitute, setSelectedInstitute] = useState("");

  const [forgotPassword, setForgotPassword] = useState(false);
  const [passwordNotUpdated, setPasswordNotUpdated] = useState(false);

  const [pendingVerificationInstitutes, setPendingVerificationInstitutes] =
    useState([]);

  // true = Case 2: ALL institutes blocked, no token — pending screen replaces login card
  const [allInstitutesPending, setAllInstitutesPending] = useState(false);

  // Ref-based guard so rapid clicks never fire two concurrent requests
  const isSubmittingRef = useRef(false);

  // ─────────────────────────────────────────────
  // Helpers
  // ─────────────────────────────────────────────

  const normalizePendingInstitutes = (list) => {
    if (!Array.isArray(list)) return [];
    return list
      .map((item) => ({
        institute_id:
          item?.institute_id || item?.child_institute_id || item?.id,
        institute_name:
          item?.institute_name || item?.name || "Unnamed Institute",
        verification_status: item?.verification_status || "pending",
        message:
          item?.message ||
          "You can log in to this institute after your institute verifies your account.",
      }))
      .filter((item) => item.institute_id || item.institute_name);
  };

  const clearInstituteSelectionState = () => {
    setShowInstituteModal(false);
    setInstituteOptions([]);
    setSelectedInstitute("");
    setLoginData(null);
    setPendingVerificationInstitutes([]);
    setAllInstitutesPending(false);
  };

  const redirectToDashboard = (role) => {
    console.log("role in redirectToDashboard:", role);
    if (role === "0") navigate("/admin/dashboard");
    else if (role === "1") navigate("/student/assessments-center");
    else if (role === "2") navigate("/teacher/dashboard");
    else if (role === "3") navigate("/institute-admin/dashboard");
  };

  // ─────────────────────────────────────────────
  // Submit
  // ─────────────────────────────────────────────

  const handleSubmit = useCallback(async () => {
    if (isSubmittingRef.current || isLoading) return;

    isSubmittingRef.current = true;
    setIsLoading(true);
    setPendingVerificationInstitutes([]);
    setAllInstitutesPending(false);

    if (!email || !password) {
      toast.error("Both email and password are required.");
      setIsLoading(false);
      isSubmittingRef.current = false;
      return;
    }

    try {
      const response = await fetch(`${VITE_BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      const pendingList = normalizePendingInstitutes(
        data?.pending_verification_institutes
      );

      // ── Case 2: 403 + all institutes blocked — no token, no data.institutes ──
      if (
        !response.ok &&
        data?.verification_required &&
        pendingList.length > 0
      ) {
        toast.warning(
          data?.message ||
          "Your institute verification is pending. Please wait until your institute verifies your account."
        );
        setPendingVerificationInstitutes(pendingList);
        setAllInstitutesPending(true);
        setIsLoading(false);
        isSubmittingRef.current = false;
        return;
      }

      if (
        response.status === 403 &&
        data?.message === "Password update required"
      ) {
        toast.info("You need to update your password before logging in.");
        setPasswordNotUpdated(true);
        setIsLoading(false);
        isSubmittingRef.current = false;
        return;
      }

      if (!response.ok) {
        throw new Error(data?.message || "Login failed");
      }

      // ── Case 1: login success + some pending institutes ──
      // Store pending list — it gets passed into ChangeInstituteModal as a prop
      if (pendingList.length > 0) {
        setPendingVerificationInstitutes(pendingList);
      }

      if (
        Array.isArray(data?.data?.institutes) &&
        data.data.institutes.length > 0
      ) {
        setLoginData(data);

        if (data.data.institutes.length > 1) {
          // Multiple accessible institutes → show modal (pending list rides along as prop)
          setShowInstituteModal(true);
          toast.warning("Please select an institute to continue.");
          setInstituteOptions(
            data.data.institutes.map((inst) => ({
              label: inst.name,
              value: inst.child_institute_id,
            }))
          );
        } else {
          // Single accessible institute → auto-select and proceed
          setShowInstituteModal(false);
          setInstituteOptions([]);
          setSelectedInstitute("");

          const updatedUserData = {
            ...data?.data,
            selectedInstituteId: Number(
              data.data.institutes[0].child_institute_id
            ),
          };

          dispatch(
            setToken({
              accessToken: data.token,
              userRole:
                data?.data?.role != null ? data.data.role.toString() : null,
              userData: updatedUserData,
            })
          );

          toast.success("Login successful!");
          redirectToDashboard(data?.data?.role?.toString());
        }
      } else {
        dispatch(
          setToken({
            accessToken: data.token,
            userRole: data?.data?.role?.toString() || null,
            userData: data?.data || null,
          })
        );
        toast.success("Login successful!");
        redirectToDashboard(data?.data?.role?.toString());
      }
    } catch (err) {
      console.error(err);
      toast.error(err.message || "An error occurred during login");
    } finally {
      setIsLoading(false);
      isSubmittingRef.current = false;
    }
  }, [email, password, isLoading, dispatch, navigate]);

  // ─────────────────────────────────────────────
  // Institute modal handlers
  // ─────────────────────────────────────────────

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
      selectedInstituteId: Number(selectedInstitute),
    };

    dispatch(
      setToken({
        accessToken: loginData.token,
        userRole: loginData?.data?.role?.toString() || null,
        userData: updatedUserData,
      })
    );

    toast.success("Login successful!");
    clearInstituteSelectionState();
    redirectToDashboard(loginData?.data?.role?.toString());
  };

  const handleInstituteCancel = () => {
    // Clears modal + pending list together so nothing lingers
    clearInstituteSelectionState();
  };

  // ─────────────────────────────────────────────
  // Case 2: full-screen pending screen
  // Replaces the login card entirely — same card shape/position
  // ─────────────────────────────────────────────

  const AllPendingVerificationScreen = () => (
    <div
      className="
        bg-white
        flex flex-col justify-start gap-3 sm:gap-4 items-center
        min-h-[65vh]
        w-[92%] sm:w-[90%] max-w-[500px]
        px-3 sm:px-6 py-8 sm:py-10
        md:px-[60px] md:py-[60px]
        md:mr-[70px]
        rounded-[30px] md:rounded-[100px_30px_30px_30px]
        md:scale-[0.85]
      "
    >
      <img
        src={skolarLogo}
        className="h-[40px] sm:h-[50px] md:h-[63px] w-[75%] sm:w-[70%] md:w-[80%] object-contain"
        alt="Skolar logo"
      />

      <div className="flex flex-col gap-1 items-center mt-4 sm:mt-6 w-full">
        <p className="text-black text-base sm:text-lg md:text-xl font-bold leading-tight sm:leading-normal text-center">
          Verification Pending
        </p>
        <p className="text-[#525252] text-[11px] sm:text-xs md:text-sm leading-tight sm:leading-normal text-center px-1 mt-1">
          You can log in to the following institute
          {pendingVerificationInstitutes.length > 1 ? "s" : ""} only after your
          account is verified by the respective institution.
        </p>
      </div>

      <div className="w-full space-y-2 mt-2 max-h-[240px] overflow-y-auto pr-1">
        {pendingVerificationInstitutes.map((inst, index) => (
          <div
            key={`${inst.institute_id || inst.institute_name}-${index}`}
            className="border border-amber-200 bg-amber-50 rounded-xl px-4 py-3 w-full"
          >
            <p className="text-sm font-semibold text-gray-900">
              {inst.institute_name}
            </p>
            <p className="text-xs text-amber-700 capitalize mt-0.5">
              Status: {inst.verification_status}
            </p>
          </div>
        ))}
      </div>

      <button
        onClick={clearInstituteSelectionState}
        className="rounded-xl text-xs sm:text-base font-bold text-white cursor-pointer mt-4 sm:mt-5 flex items-center justify-center w-[65%] sm:w-[60%] mx-auto"
        style={{
          background: "linear-gradient(to right, #6282E7, #244ED3)",
          height: "55px",
          minHeight: "42px",
        }}
      >
        Back to Login
      </button>
    </div>
  );

  // ─────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────

  return (
    <div
      className="min-h-screen w-full bg-cover bg-center bg-no-repeat flex items-center justify-center md:justify-end"
      style={{ backgroundImage: `url(${backgroundImage})` }}
    >
      {/* ── Case 2: all institutes pending — swap login card for pending screen ── */}
      {allInstitutesPending && pendingVerificationInstitutes.length > 0 ? (
        <AllPendingVerificationScreen />
      ) : (
        <>
          {/* ── Normal login card (hidden while institute modal is open) ── */}
          {!showInstituteModal && (
            <div
              className="
                bg-white
                flex flex-col justify-start gap-3 sm:gap-4 items-center
                min-h-[65vh]
                w-[92%] sm:w-[90%] max-w-[500px]
                px-3 sm:px-6 py-8 sm:py-10
                md:px-[60px] md:py-[60px]
                md:mr-[70px]
                rounded-[30px] md:rounded-[100px_30px_30px_30px]
                md:scale-[0.85]
              "
            >
              {forgotPassword || passwordNotUpdated ? (
                <ForgotPassword backToLogin={() => setForgotPassword(false)} />
              ) : (
                <>
                  <img
                    src={skolarLogo}
                    className="h-[40px] sm:h-[50px] md:h-[63px] w-[75%] sm:w-[70%] md:w-[80%] object-contain"
                    alt="Skolar logo"
                  />

                  {showUnauthBanner && (
                    <p className="mt-2 sm:mt-3 text-[10px] sm:text-xs md:text-sm text-amber-700 bg-amber-100 border border-amber-200 rounded-lg px-2 sm:px-3 py-1.5 sm:py-2 text-center leading-tight sm:leading-normal">
                      You have been signed out for security reasons. Most
                      probably your session has expired. Please log in again to
                      continue.
                    </p>
                  )}

                  <div className="flex flex-col gap-1 items-center mt-4 sm:mt-6">
                    <p className="text-black text-base sm:text-lg md:text-xl font-bold leading-tight sm:leading-normal">
                      LOGIN
                    </p>
                    <p className="text-[#525252] text-[11px] sm:text-xs md:text-sm lg:text-base leading-tight sm:leading-normal text-center px-1">
                      Hey! It is great to see you again!
                    </p>
                  </div>

                  {/* Email */}
                  <div className="flex items-center w-full bg-[#E9EDFBCC] rounded-xl px-2.5 sm:px-3 mt-4 sm:mt-5">
                    <FiUser className="text-gray-600 sm:text-gray-700 mr-1.5 sm:mr-2 h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Email"
                      className="flex-1 bg-transparent outline-none placeholder-gray-700 text-black py-2.5 sm:py-3 text-xs sm:text-sm md:text-base min-w-0"
                    />
                  </div>

                  {/* Password */}
                  <div className="flex items-center w-full bg-[#E9EDFBCC] rounded-xl px-2.5 sm:px-3 mt-2 sm:mt-3">
                    <MdLockOutline className="text-gray-600 sm:text-gray-700 mr-1.5 sm:mr-2 h-4 w-4 sm:h-5 sm:w-5 flex-shrink-0" />
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Password"
                      onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
                      className="flex-1 bg-transparent outline-none placeholder-gray-700 text-black py-2.5 sm:py-3 text-xs sm:text-sm md:text-base min-w-0"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="focus:outline-none ml-1 sm:ml-2 p-1 flex-shrink-0"
                    >
                      {showPassword ? (
                        <IoEyeOff className="text-gray-600 sm:text-gray-700 h-4 w-4 sm:h-5 sm:w-5" />
                      ) : (
                        <IoEye className="text-gray-600 sm:text-gray-700 h-4 w-4 sm:h-5 sm:w-5" />
                      )}
                    </button>
                  </div>

                  {/* Submit */}
                  <button
                    className="rounded-xl text-xs sm:text-base md:text-base lg:text-lg font-bold text-white cursor-pointer mt-4 sm:mt-5 flex items-center justify-center w-[65%] sm:w-[60%] mx-auto disabled:opacity-70 disabled:cursor-not-allowed"
                    style={{
                      background: "linear-gradient(to right, #6282E7, #244ED3)",
                      height: "55px",
                      minHeight: "42px",
                    }}
                    onClick={handleSubmit}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <BeatLoader size={8} color="#fff" />
                    ) : (
                      "Login Now"
                    )}
                  </button>

                  {/* Forgot password */}
                  <button
                    onClick={() => navigate("/forgot-password")}
                    className="bg-white text-blue-900 cursor-pointer mt-2 text-[11px] sm:text-xs md:text-sm leading-tight sm:leading-normal"
                  >
                    Forgot Password?
                  </button>

                  <div className="flex items-center w-full gap-2 mt-3 sm:mt-4">
                    <div className="flex-grow h-px bg-gray-200" />
                    <div className="flex-grow h-px bg-gray-200" />
                  </div>

                  {/* Social logins (kept for backward compatibility, still commented) */}
                  {/* <div className="flex justify-center items-center gap-3 border border-[#F0EDFF] rounded-lg px-4 py-2 w-full cursor-pointer mt-3">
                    <img src={googleLogo} alt="Google" />
                    <span className="text-sm text-[#525252]">
                      Login with <strong className="font-bold text-black">Google</strong>
                    </span>
                  </div>

                  <div className="flex justify-center items-center gap-3 border border-[#F0EDFF] rounded-lg px-4 py-2 w-full cursor-pointer mt-2">
                    <img src={facebookLogo} alt="Facebook" />
                    <span className="text-sm text-[#525252]">
                      Login with <strong className="font-bold text-black">Facebook</strong>
                    </span>
                  </div> */}
                </>
              )}
            </div>
          )}

          {/* ── Case 1: institute modal with pending list passed as prop ── */}
          <ChangeInstituteModal
            isOpen={showInstituteModal}
            title="You are associated with multiple institutes."
            message="Choose the institute you want to log into."
            onCancel={handleInstituteCancel}
            onConfirm={handleInstituteConfirm}
            options={instituteOptions}
            selected={selectedInstitute}
            setSelected={setSelectedInstitute}
            pendingInstitutes={pendingVerificationInstitutes}
          />
        </>
      )}
    </div>
  );
}