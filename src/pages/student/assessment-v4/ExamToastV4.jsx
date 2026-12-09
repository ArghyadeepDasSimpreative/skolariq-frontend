import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";
import {
    MdCheckCircle,
    MdClose,
    MdError,
    MdInfo,
    MdWarning,
} from "react-icons/md";

// ==================================================
// EXAM-NATIVE TOAST SYSTEM (ExamScreenV4)
//
// A self-contained toast stack that lives inside the exam
// screen and does not depend on react-toastify.
//
// Behaviour
//  - Slides in, auto-dismisses, slides out.
//  - Pauses its countdown while hovered or focused.
//  - A toast re-shown with the same `id` refreshes in place
//    (timer + progress restart) instead of stacking duplicates.
//  - Newest toast on top, capped at `maxVisible`.
//  - Click-through everywhere except on the toast cards.
// ==================================================

// Must match the event name dispatched by the proctor socket config.
export const PROCTOR_VIOLATION_NOTICE_EVENT =
    "proctor-violation-notice";

const EXIT_ANIMATION_MS = 240;

const DEFAULT_DURATION_MS = {
    info: 4500,
    success: 4000,
    warning: 6000,
    error: 8000,
};

const TOAST_THEME = {
    info: {
        icon: MdInfo,
        accent: "#10A4DE",
        tint: "#E6F6FD",
        iconColor: "#0B7FAE",
        label: "Notice",
    },
    success: {
        icon: MdCheckCircle,
        accent: "#22863A",
        tint: "#E8F5E9",
        iconColor: "#22863A",
        label: "Success",
    },
    warning: {
        icon: MdWarning,
        accent: "#FF6D00",
        tint: "#FFF3E0",
        iconColor: "#E65100",
        label: "Warning",
    },
    error: {
        icon: MdError,
        accent: "#D32F2F",
        tint: "#FFEBEE",
        iconColor: "#B71C1C",
        label: "Alert",
    },
};

const PROCTOR_TOAST_TITLES = {
    NO_FACE: "Face not visible",
    MULTIPLE_FACES: "Multiple faces detected",
    GAZE_AWAY: "Stay focused on the screen",
    HEAD_AWAY: "Face the screen",
    PHONE_DETECTED: "Unauthorized device detected",
    BOOK_DETECTED: "Study material detected",
    EXTRA_PERSON: "Another person detected",
    BODY_LEAN_LEFT: "Adjust your position",
    BODY_LEAN_RIGHT: "Adjust your position",
    LEFT_ARM_RAISED: "Unusual movement detected",
    RIGHT_ARM_RAISED: "Unusual movement detected",
    UNUSUAL_ARM_MOVEMENT: "Unusual movement detected",
    UPPER_BODY_NOT_VISIBLE: "Upper body not visible",
    CAMERA_OFF: "Camera unavailable",
    MIC_OFF: "Microphone unavailable",
    CAMERA_ERROR: "Camera problem",
    MIC_ERROR: "Microphone problem",
    VOICE_DETECTED: "Speech detected",
    FACE_TOO_FAR: "Move closer to the camera",
    FACE_TOO_CLOSE: "Move back from the camera",
    FACE_NOT_CENTERED: "Center your face",
    FACE_LEFT: "Face the screen",
    FACE_RIGHT: "Face the screen",
    LOOKING_LEFT: "Stay focused on the screen",
    LOOKING_RIGHT: "Stay focused on the screen",
    LOOKING_DOWN: "Stay focused on the screen",
    LOOKING_UP: "Stay focused on the screen",
    PERSON_NOT_VISIBLE: "You are not visible",
    CAMERA_BLOCKED: "Camera view blocked",
    AUDIO_NOT_AVAILABLE: "Audio unavailable",
    SUSPICIOUS_OBJECT: "Suspicious object detected",
};

export function getProctorToastTitle(eventType) {
    return (
        PROCTOR_TOAST_TITLES[eventType] ||
        "Proctoring notice"
    );
}

export function mapProctorSeverityToToastType(
    severity
) {
    const normalized = String(severity || "")
        .trim()
        .toLowerCase();

    if (
        normalized === "violation" ||
        normalized === "error"
    ) {
        return "error";
    }

    if (normalized === "info") {
        return "info";
    }

    return "warning";
}

// --------------------------------------------------
// Hook: owns the toast list. All returned callbacks are
// referentially stable.
// --------------------------------------------------
export function useExamToasts({
    maxVisible = 4,
} = {}) {
    const [toasts, setToasts] = useState([]);
    const counterRef = useRef(0);

    const showToast = useCallback(
        (options = {}) => {
            const {
                id,
                type = "info",
                title = "",
                message = "",
                duration,
            } = options;

            const resolvedType = TOAST_THEME[type]
                ? type
                : "info";

            counterRef.current += 1;

            const toastId =
                id ??
                `exam-toast-${counterRef.current}`;

            const resolvedDuration =
                typeof duration === "number"
                    ? duration
                    : DEFAULT_DURATION_MS[
                    resolvedType
                    ];

            setToasts((prev) => {
                const existing = prev.find(
                    (item) => item.id === toastId
                );

                const next = {
                    id: toastId,
                    type: resolvedType,
                    title,
                    message,
                    duration: resolvedDuration,
                    version: existing
                        ? existing.version + 1
                        : 0,
                };

                const list = existing
                    ? prev.map((item) =>
                        item.id === toastId
                            ? next
                            : item
                    )
                    : [next, ...prev];

                return list.slice(0, maxVisible);
            });

            return toastId;
        },
        [maxVisible]
    );

    const dismissToast = useCallback((id) => {
        setToasts((prev) =>
            prev.filter((item) => item.id !== id)
        );
    }, []);

    const clearToasts = useCallback(() => {
        setToasts([]);
    }, []);

    return {
        toasts,
        showToast,
        dismissToast,
        clearToasts,
    };
}

// --------------------------------------------------
// Single toast card
// --------------------------------------------------
function ExamToastItem({ toast, onDismiss }) {
    const theme =
        TOAST_THEME[toast.type] || TOAST_THEME.info;

    const Icon = theme.icon;

    const [leaving, setLeaving] = useState(false);
    const [paused, setPaused] = useState(false);

    const remainingRef = useRef(toast.duration);
    const startedAtRef = useRef(0);

    const isSticky = !(toast.duration > 0);

    // Re-shown with the same id: restart countdown and
    // cancel any exit that was in progress.
    useEffect(() => {
        remainingRef.current = toast.duration;
        setLeaving(false);
    }, [toast.version, toast.duration]);

    // Countdown. Pausing stores the time that is left.
    useEffect(() => {
        if (isSticky || paused || leaving) {
            return undefined;
        }

        startedAtRef.current = Date.now();

        const timerId = setTimeout(() => {
            setLeaving(true);
        }, Math.max(0, remainingRef.current));

        return () => {
            clearTimeout(timerId);

            remainingRef.current = Math.max(
                0,
                remainingRef.current -
                (Date.now() - startedAtRef.current)
            );
        };
    }, [toast.version, paused, leaving, isSticky]);

    // Exit animation, then remove from the list.
    useEffect(() => {
        if (!leaving) {
            return undefined;
        }

        const timerId = setTimeout(() => {
            onDismiss(toast.id);
        }, EXIT_ANIMATION_MS);

        return () => clearTimeout(timerId);
    }, [leaving, toast.id, onDismiss]);

    const isUrgent =
        toast.type === "error" ||
        toast.type === "warning";

    return (
        <div
            role={isUrgent ? "alert" : "status"}
            aria-live={
                isUrgent ? "assertive" : "polite"
            }
            aria-atomic="true"
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)}
            onBlur={() => setPaused(false)}
            style={{
                pointerEvents: "auto",
                position: "relative",
                display: "flex",
                alignItems: "flex-start",
                gap: 12,
                padding: "13px 14px 16px 16px",
                background: "#FFFFFF",
                borderRadius: 14,
                border: "1px solid #E5E7EB",
                boxShadow:
                    "0 14px 34px rgba(15,31,68,0.18), 0 2px 6px rgba(15,31,68,0.08)",
                overflow: "hidden",
                fontFamily:
                    "'Segoe UI',system-ui,sans-serif",
                userSelect: "none",
                animation: leaving
                    ? `examToastOut ${EXIT_ANIMATION_MS}ms ease-in forwards`
                    : "examToastIn 0.32s cubic-bezier(0.21,1.02,0.73,1) both",
            }}
        >
            <div
                aria-hidden="true"
                style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: 4,
                    background: theme.accent,
                }}
            />

            <div
                aria-hidden="true"
                style={{
                    flexShrink: 0,
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    background: theme.tint,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    marginLeft: 4,
                }}
            >
                <Icon
                    size={21}
                    color={theme.iconColor}
                />
            </div>

            <div
                style={{
                    flex: 1,
                    minWidth: 0,
                }}
            >
                <div
                    style={{
                        fontSize: 13.5,
                        fontWeight: 700,
                        color: "#1F2A44",
                        lineHeight: 1.35,
                    }}
                >
                    {toast.title || theme.label}
                </div>

                {toast.message ? (
                    <div
                        style={{
                            marginTop: 3,
                            fontSize: 12.5,
                            color: "#4B5563",
                            lineHeight: 1.5,
                            wordBreak: "break-word",
                        }}
                    >
                        {toast.message}
                    </div>
                ) : null}
            </div>

            <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => setLeaving(true)}
                style={{
                    flexShrink: 0,
                    width: 24,
                    height: 24,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    background: "transparent",
                    border: "none",
                    borderRadius: 6,
                    color: "#9CA3AF",
                    cursor: "pointer",
                    transition:
                        "background 0.15s,color 0.15s",
                }}
                onMouseEnter={(event) => {
                    event.currentTarget.style.background =
                        "#F3F4F6";
                    event.currentTarget.style.color =
                        "#374151";
                }}
                onMouseLeave={(event) => {
                    event.currentTarget.style.background =
                        "transparent";
                    event.currentTarget.style.color =
                        "#9CA3AF";
                }}
            >
                <MdClose size={16} />
            </button>

            {!isSticky && (
                <div
                    aria-hidden="true"
                    style={{
                        position: "absolute",
                        left: 0,
                        right: 0,
                        bottom: 0,
                        height: 3,
                        background: "#F3F4F6",
                    }}
                >
                    <div
                        key={toast.version}
                        style={{
                            height: "100%",
                            background: theme.accent,
                            transformOrigin: "left center",
                            animation: `examToastProgress ${toast.duration}ms linear forwards`,
                            animationPlayState: paused
                                ? "paused"
                                : "running",
                        }}
                    />
                </div>
            )}
        </div>
    );
}

// --------------------------------------------------
// Viewport: fixed stack, top-right, below the header bar.
// The wrapper ignores pointer events so the exam UI
// underneath stays usable between toasts.
// --------------------------------------------------
export default function ExamToastViewport({
    toasts,
    onDismiss,
}) {
    if (!toasts || toasts.length === 0) {
        return null;
    }

    return (
        <div
            aria-label="Notifications"
            style={{
                position: "fixed",
                top: 78,
                right: 16,
                zIndex: 99999,
                display: "flex",
                flexDirection: "column",
                gap: 10,
                width: "min(380px, calc(100vw - 32px))",
                pointerEvents: "none",
            }}
        >
            {toasts.map((toast) => (
                <ExamToastItem
                    key={toast.id}
                    toast={toast}
                    onDismiss={onDismiss}
                />
            ))}

            <style>
                {`@keyframes examToastIn{from{opacity:0;transform:translateX(28px) scale(0.97)}to{opacity:1;transform:translateX(0) scale(1)}}@keyframes examToastOut{from{opacity:1;transform:translateX(0) scale(1)}to{opacity:0;transform:translateX(28px) scale(0.97)}}@keyframes examToastProgress{from{transform:scaleX(1)}to{transform:scaleX(0)}}@media (prefers-reduced-motion: reduce){[role="alert"],[role="status"]{animation-duration:0.01ms !important}}`}
            </style>
        </div>
    );
}