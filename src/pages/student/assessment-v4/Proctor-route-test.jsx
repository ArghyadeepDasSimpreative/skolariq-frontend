import { useState } from "react";
import { SignJWT } from "jose";

const PROCTOR_JWT_SECRET =
    "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";

const TEST_ID = 352;
const SCHEDULE_ID = 459;

const ProctorLaunchTest = () => {
    const [status, setStatus] = useState("");

    const findUserDataFromLocalStorage = () => {
        for (let index = 0; index < localStorage.length; index++) {
            const key = localStorage.key(index);

            if (!key) {
                continue;
            }

            const value = localStorage.getItem(key);

            if (!value) {
                continue;
            }

            try {
                const parsed = JSON.parse(value);

                if (
                    parsed &&
                    typeof parsed === "object" &&
                    parsed.user_id
                ) {
                    return parsed;
                }
            } catch {
                continue;
            }
        }

        return null;
    };

    const generateProctorToken = async ({
        userId,
        testId,
        scheduleId,
    }) => {
        const secret = new TextEncoder().encode(
            PROCTOR_JWT_SECRET
        );

        const token = await new SignJWT({
            user_id: Number(userId),
            test_id: Number(testId),
            schedule_id: Number(scheduleId),
            proctor_session_id: crypto.randomUUID(),
        })
            .setProtectedHeader({
                alg: "HS256",
                typ: "JWT",
            })
            .setIssuer("assessment-api")
            .setAudience("proctor-client")
            .setIssuedAt()
            .setExpirationTime("24h")
            .sign(secret);

        return token;
    };

    const handleLaunchProctor = async () => {
        try {
            setStatus(
                "Reading student information..."
            );

            const user = findUserDataFromLocalStorage();

            if (!user) {
                throw new Error(
                    "Student information was not found in localStorage."
                );
            }

            if (!user.user_id) {
                throw new Error(
                    "user_id is missing."
                );
            }

            setStatus(
                "Generating proctor launch token..."
            );

            const token =
                await generateProctorToken({
                    userId: user.user_id,
                    testId: TEST_ID,
                    scheduleId: SCHEDULE_ID,
                });

            const launchUrl =
                `skolariq-proctor://launch?token=${encodeURIComponent(
                    token
                )}`;

            setStatus(
                "Opening native proctoring application..."
            );

            window.location.href =
                launchUrl;
        } catch (error) {
            console.error(
                "Proctor launch error:",
                error
            );

            setStatus(
                `Launch failed: ${error?.message ||
                "Unknown error"
                }`
            );
        }
    };

    return (
        <div
            style={{
                padding: "40px",
                maxWidth: "600px",
                margin: "0 auto",
            }}
        >
            <h2>
                Native Proctoring Test
            </h2>

            <p>
                Test ID: {TEST_ID}
            </p>

            <p>
                Schedule ID: {SCHEDULE_ID}
            </p>

            <button
                type="button"
                onClick={handleLaunchProctor}
                style={{
                    padding: "12px 20px",
                    cursor: "pointer",
                    fontSize: "16px",
                }}
            >
                Launch Proctoring App
            </button>

            {status && (
                <p
                    style={{
                        marginTop: "20px",
                    }}
                >
                    {status}
                </p>
            )}
        </div>
    );
};

export default ProctorLaunchTest;