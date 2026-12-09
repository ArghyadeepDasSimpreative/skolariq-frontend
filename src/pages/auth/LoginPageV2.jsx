import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useDispatch } from "react-redux";
import { BeatLoader } from "react-spinners";
import { IoEye, IoEyeOff } from "react-icons/io5";
import { FiUser, FiArrowLeft, FiArrowRight, FiAlertCircle } from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";
import { MdLockOutline } from "react-icons/md";
import { toast } from "react-toastify";
import ChangeInstituteModal from "../../components/ChangeInstituteModal";
import ForgotPassword from "./ForgotPassword";
import skolarLogo from "../../assets/skolar-logo.png";
import loginSlide1 from "../../assets/login-slide-1.jpg";
import loginSlide2 from "../../assets/login-slide-2.jpg";
import loginSlide3 from "../../assets/login-slide-3.jpg";
import { VITE_BASE_URL } from "../../config/configuration";
import { setToken } from "../../redux/reducer/userReducer";

const SLIDES = [loginSlide1, loginSlide2, loginSlide3];
const REMEMBER_KEY = "skolariq_login_remember_v2";
const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000;

function readRememberedEmail() {
    try {
        const saved = JSON.parse(localStorage.getItem(REMEMBER_KEY) || "null");
        if (saved?.email && Number(saved.expiresAt) > Date.now()) return saved.email;
        localStorage.removeItem(REMEMBER_KEY);
    } catch {
        try { localStorage.removeItem(REMEMBER_KEY); } catch { /* storage disabled */ }
    }
    return "";
}

function saveRememberedEmail(email, enabled) {
    try {
        if (enabled) {
            localStorage.setItem(REMEMBER_KEY, JSON.stringify({
                email: email.trim(),
                expiresAt: Date.now() + THIRTY_DAYS,
            }));
        } else {
            localStorage.removeItem(REMEMBER_KEY);
        }
    } catch { /* browser storage can be unavailable */ }
}

function normalizePendingInstitutes(list) {
    if (!Array.isArray(list)) return [];
    return list.map((item) => ({
        institute_id: item?.institute_id || item?.child_institute_id || item?.id,
        institute_name: item?.institute_name || item?.name || "Unnamed Institute",
        verification_status: item?.verification_status || "pending",
        message: item?.message || "You can log in after your institute verifies your account.",
    })).filter((item) => item.institute_id || item.institute_name);
}

function LoginCarousel() {
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);
    const pointerStart = useRef(null);
    const move = useCallback((direction) => {
        setActive((index) => (index + direction + SLIDES.length) % SLIDES.length);
    }, []);

    useEffect(() => {
        if (paused) return undefined;
        const timer = window.setInterval(() => move(1), 4800);
        return () => window.clearInterval(timer);
    }, [paused, move]);

    return (
        <section
            aria-label="Skolariq welcome carousel"
            aria-roledescription="carousel"
            className="relative isolate h-full w-full overflow-hidden rounded-[30px] bg-[#f2f3f7] xl:rounded-[42px]"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocusCapture={() => setPaused(true)}
            onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setPaused(false); }}
            onPointerDown={(event) => { pointerStart.current = { x: event.clientX, y: event.clientY }; }}
            onPointerUp={(event) => {
                if (!pointerStart.current) return;
                const dx = event.clientX - pointerStart.current.x;
                const dy = event.clientY - pointerStart.current.y;
                pointerStart.current = null;
                if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) move(dx < 0 ? 1 : -1);
            }}
            onPointerCancel={() => { pointerStart.current = null; }}
            style={{ touchAction: "pan-y" }}
        >
            {SLIDES.map((src, index) => (
                <img
                    key={src}
                    src={src}
                    alt={`Skolariq welcome artwork ${index + 1}`}
                    draggable="false"
                    aria-hidden={active !== index}
                    className={`pointer-events-none absolute inset-0 h-full w-full select-none object-cover object-center transition-[opacity,transform] duration-1000 ease-in-out ${active === index ? "z-10 scale-100 opacity-100" : "z-0 scale-[1.045] opacity-0"}`}
                />
            ))}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-28 bg-gradient-to-t from-black/40 to-transparent" />
            <div className="absolute bottom-6 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2" aria-label="Carousel slides">
                {SLIDES.map((_, index) => (
                    <button
                        key={index}
                        type="button"
                        aria-label={`Go to slide ${index + 1}`}
                        aria-current={active === index ? "true" : undefined}
                        onClick={() => setActive(index)}
                        className={`h-[7px] rounded-full transition-all duration-300 ${active === index ? "w-7 bg-white" : "w-[7px] bg-white/60 hover:bg-white"}`}
                    />
                ))}
            </div>
            <div className="absolute bottom-5 right-5 z-30 flex items-center gap-2">
                <button type="button" onClick={() => move(-1)} aria-label="Previous slide" className="grid h-9 w-9 place-items-center rounded-full border border-white/70 bg-black/10 text-white backdrop-blur-sm transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"><FiArrowLeft size={16} /></button>
                <button type="button" onClick={() => move(1)} aria-label="Next slide" className="grid h-9 w-9 place-items-center rounded-full border border-white/70 bg-black/10 text-white backdrop-blur-sm transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"><FiArrowRight size={16} /></button>
            </div>
        </section>
    );
}

export default function LoginPageV2() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [email, setEmail] = useState(readRememberedEmail);
    const [password, setPassword] = useState("");
    const [rememberMe, setRememberMe] = useState(() => Boolean(readRememberedEmail()));
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [loginError, setLoginError] = useState("");
    const [loginData, setLoginData] = useState(null);
    const [showInstituteModal, setShowInstituteModal] = useState(false);
    const [instituteOptions, setInstituteOptions] = useState([]);
    const [selectedInstitute, setSelectedInstitute] = useState("");
    const [forgotPassword, setForgotPassword] = useState(false);
    const [passwordNotUpdated, setPasswordNotUpdated] = useState(false);
    const [pendingVerificationInstitutes, setPendingVerificationInstitutes] = useState([]);
    const [allInstitutesPending, setAllInstitutesPending] = useState(false);
    const isSubmittingRef = useRef(false);
    const showUnauthBanner = searchParams.get("redirected") === "unauth";

    const clearInstituteSelectionState = useCallback(() => {
        setShowInstituteModal(false);
        setInstituteOptions([]);
        setSelectedInstitute("");
        setLoginData(null);
        setPendingVerificationInstitutes([]);
        setAllInstitutesPending(false);
    }, []);

    const redirectToDashboard = useCallback((role) => {
        if (role === "0") navigate("/admin/dashboard");
        else if (role === "1") navigate("/student/assessments-center");
        else if (role === "2") navigate("/teacher/dashboard");
        else if (role === "3") navigate("/institute-admin/dashboard");
    }, [navigate]);

    const commitLogin = useCallback((data, instituteId) => {
        const userData = instituteId == null ? (data?.data || null) : {
            ...data.data,
            selectedInstituteId: Number(instituteId),
        };
        dispatch(setToken({
            accessToken: data.token,
            userRole: data?.data?.role != null ? String(data.data.role) : null,
            userData,
        }));
        saveRememberedEmail(email, rememberMe);
        toast.success("Login successful!");
        redirectToDashboard(data?.data?.role?.toString());
    }, [dispatch, email, rememberMe, redirectToDashboard]);

    const handleSubmit = useCallback(async (event) => {
        event?.preventDefault?.();
        if (isSubmittingRef.current) return;
        setLoginError("");
        if (!email.trim() || !password) {
            setLoginError("Both email and password are required.");
            return;
        }
        isSubmittingRef.current = true;
        setIsLoading(true);
        setPendingVerificationInstitutes([]);
        setAllInstitutesPending(false);
        try {
            const response = await fetch(`${VITE_BASE_URL}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email: email.trim(), password }),
            });
            const data = await response.json();
            const pendingList = normalizePendingInstitutes(data?.pending_verification_institutes);

            if (!response.ok && data?.verification_required && pendingList.length > 0) {
                setPendingVerificationInstitutes(pendingList);
                setAllInstitutesPending(true);
                return;
            }
            if (response.status === 403 && data?.message === "Password update required") {
                setPasswordNotUpdated(true);
                toast.info("You need to update your password before logging in.");
                return;
            }
            if (!response.ok) throw new Error(data?.message || "Login failed. Please try again.");
            if (pendingList.length > 0) setPendingVerificationInstitutes(pendingList);

            const institutes = data?.data?.institutes;
            if (Array.isArray(institutes) && institutes.length > 1) {
                setLoginData(data);
                setInstituteOptions(institutes.map((inst) => ({
                    label: inst.name,
                    value: inst.child_institute_id,
                })));
                setSelectedInstitute("");
                setShowInstituteModal(true);
            } else if (Array.isArray(institutes) && institutes.length === 1) {
                commitLogin(data, institutes[0].child_institute_id);
            } else {
                commitLogin(data);
            }
        } catch (error) {
            console.error("Login error:", error);
            setLoginError(error?.message || "Something went wrong. Please try again.");
        } finally {
            setIsLoading(false);
            isSubmittingRef.current = false;
        }
    }, [email, password, commitLogin]);

    const handleInstituteConfirm = () => {
        if (!selectedInstitute) {
            toast.error("Please select an institute to continue.");
            return;
        }
        if (!loginData) {
            toast.error("Login data missing.");
            return;
        }
        commitLogin(loginData, selectedInstitute);
        clearInstituteSelectionState();
    };

    return (
        <main className="min-h-[100dvh] w-full bg-white text-[#17213a]">
            <div className="grid min-h-[100dvh] w-full grid-cols-1 bg-white lg:grid-cols-[52%_48%] xl:grid-cols-[54%_46%]">
                <div className="hidden min-h-[100dvh] p-3 lg:block xl:p-4">
                    <LoginCarousel />
                </div>
                <div className="flex min-h-[100dvh] items-center justify-center px-5 py-12 sm:px-10 md:px-14 lg:px-8 xl:px-14">
                    <div className="w-full max-w-[400px] lg:max-w-[350px] xl:max-w-[400px]">
                        <div className="mb-7 flex justify-center sm:mb-8 lg:mb-7 xl:mb-9">
                            <img src={skolarLogo} alt="Skolariq" className="h-auto w-[128px] object-contain sm:w-[145px] xl:w-[156px]" />
                        </div>

                        {allInstitutesPending && pendingVerificationInstitutes.length > 0 ? (
                            <section className="text-center">
                                <h1 className="text-[23px] font-semibold tracking-[-0.5px]">Verification Pending</h1>
                                <p className="mt-2 text-[13px] leading-6 text-[#667085]">Your account must be verified by the respective institute before you can log in.</p>
                                <div className="mt-6 max-h-[260px] space-y-2 overflow-y-auto text-left">
                                    {pendingVerificationInstitutes.map((inst, index) => (
                                        <div key={`${inst.institute_id || inst.institute_name}-${index}`} className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3">
                                            <p className="text-sm font-semibold text-gray-900">{inst.institute_name}</p>
                                            <p className="mt-1 text-xs capitalize text-amber-700">Status: {inst.verification_status}</p>
                                        </div>
                                    ))}
                                </div>
                                <button type="button" onClick={clearInstituteSelectionState} className="mt-6 h-11 w-full rounded-lg bg-[#155eef] text-sm font-semibold text-white transition hover:bg-[#094ac3]">Back to Login</button>
                            </section>
                        ) : forgotPassword || passwordNotUpdated ? (
                            <ForgotPassword backToLogin={() => { setForgotPassword(false); setPasswordNotUpdated(false); setLoginError(""); }} />
                        ) : (
                            <>
                                <div className="text-center">
                                    <h1 className="text-[21px] font-semibold tracking-[-0.6px] text-[#14213d] sm:text-[24px] lg:text-[22px] xl:text-[25px]">Welcome Back</h1>
                                    <p className="mt-1.5 text-[12px] text-[#667085] sm:text-[13px] lg:text-[12px] xl:text-[13px]">Hey! It is great to see you again!</p>
                                </div>

                                {showUnauthBanner && (
                                    <div role="alert" className="mt-5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-center text-xs leading-5 text-amber-800">
                                        Your session may have expired. Please log in again to continue.
                                    </div>
                                )}

                                <form className="mt-7 sm:mt-8" onSubmit={handleSubmit} noValidate>
                                    <label htmlFor="login-v2-email" className="mb-2 block text-[12px] font-medium text-[#344054]">Email</label>
                                    <div className="flex h-[46px] items-center gap-2.5 rounded-[7px] border border-[#d9dee8] bg-white px-3 transition focus-within:border-[#155eef] focus-within:ring-[3px] focus-within:ring-[#155eef]/10">
                                        <FiUser size={16} className="shrink-0 text-[#98a2b3]" />
                                        <input id="login-v2-email" type="email" autoComplete="username" value={email} onChange={(e) => { setEmail(e.target.value); setLoginError(""); }} placeholder="Enter Your Email Here" className="h-full min-w-0 flex-1 bg-transparent text-[12px] text-[#202b40] outline-none placeholder:text-[#a3aab8]" />
                                    </div>

                                    <label htmlFor="login-v2-password" className="mb-2 mt-5 block text-[12px] font-medium text-[#344054]">Password</label>
                                    <div className="flex h-[46px] items-center gap-2.5 rounded-[7px] border border-[#d9dee8] bg-white px-3 transition focus-within:border-[#155eef] focus-within:ring-[3px] focus-within:ring-[#155eef]/10">
                                        <MdLockOutline size={17} className="shrink-0 text-[#98a2b3]" />
                                        <input id="login-v2-password" type={showPassword ? "text" : "password"} autoComplete="current-password" value={password} onChange={(e) => { setPassword(e.target.value); setLoginError(""); }} placeholder="Enter Your Password Here" className="h-full min-w-0 flex-1 bg-transparent text-[12px] text-[#202b40] outline-none placeholder:text-[#a3aab8]" />
                                        <button type="button" aria-label={showPassword ? "Hide password" : "Show password"} onClick={() => setShowPassword((prev) => !prev)} className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-[#98a2b3] transition hover:bg-slate-100 hover:text-[#155eef]">
                                            {showPassword ? <IoEyeOff size={17} /> : <IoEye size={17} />}
                                        </button>
                                    </div>

                                    <div className="mt-4 flex items-center justify-between gap-3">
                                        <label className="flex cursor-pointer items-center gap-2 text-[11px] text-[#344054]">
                                            <input type="checkbox" checked={rememberMe} onChange={(e) => { setRememberMe(e.target.checked); if (!e.target.checked) saveRememberedEmail("", false); }} className="h-[14px] w-[14px] cursor-pointer rounded border-[#b8c6da] accent-[#155eef]" />
                                            Remember for 30 Days
                                        </label>
                                        <button type="button" onClick={() => navigate("/forgot-password")} className="text-[11px] font-medium text-[#155eef] transition hover:text-[#003da8] hover:underline">Forgot Password?</button>
                                    </div>

                                    {loginError && (
                                        <div role="alert" aria-live="polite" className="mt-4 flex items-start gap-2 rounded-lg border border-[#fecdca] bg-[#fff4f3] px-3 py-2.5 text-[12px] leading-5 text-[#b42318]">
                                            <FiAlertCircle className="mt-0.5 shrink-0" size={15} />
                                            <span>{loginError}</span>
                                        </div>
                                    )}

                                    <button type="submit" disabled={isLoading} className="mt-6 flex h-[44px] w-full items-center justify-center rounded-[7px] bg-[#155eef] text-[12px] font-semibold text-white transition duration-200 hover:bg-[#0b4bd1] active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-[#b5c9fa]">
                                        {isLoading ? <BeatLoader size={6} color="#ffffff" /> : "Login"}
                                    </button>
                                </form>

                                <div className="my-5 flex items-center gap-3 text-[11px] text-[#98a2b3]">
                                    <span className="h-px flex-1 bg-[#e6e9f0]" />
                                    <span>Or Log In Using</span>
                                    <span className="h-px flex-1 bg-[#e6e9f0]" />
                                </div>

                                <button type="button" disabled aria-disabled="true" title="Google login is not available yet" className="flex h-[43px] w-full cursor-not-allowed items-center justify-center gap-2 rounded-[7px] border border-[#e1e6ef] bg-[#fafafa] text-[12px] font-medium text-[#8b95a5] opacity-70">
                                    <FcGoogle size={18} aria-hidden="true" />
                                    Continue with Google
                                </button>
                            </>
                        )}
                    </div>
                </div>
            </div>
            <ChangeInstituteModal
                isOpen={showInstituteModal}
                title="You are associated with multiple institutes."
                message="Choose the institute you want to log into."
                onCancel={clearInstituteSelectionState}
                onConfirm={handleInstituteConfirm}
                options={instituteOptions}
                selected={selectedInstitute}
                setSelected={setSelectedInstitute}
                pendingInstitutes={pendingVerificationInstitutes}
            />
        </main>
    );
}
