import { useEffect, useState } from "react";
import RootLayout from "../../../components/RootLayout";
import { getAllSubscriptions, upgradeSubscription } from "../../../api/subscriptions/subscriptionApi";
import Button from "../../../components/Button";
import { FaCrown, FaGift, FaCheckCircle } from "react-icons/fa";
import Swal from "sweetalert2";
import { format } from "date-fns";

const StudentSubscriptions = () => {
    const [subscriptions, setSubscriptions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [currentSubId, setCurrentSubId] = useState(null);
    const [currentDates, setCurrentDates] = useState({ start: null, end: null });

    useEffect(() => {
        // get user subscription details
        const userData = JSON.parse(localStorage.getItem("userData"));
        if (userData?.subscription_id) {
            setCurrentSubId(userData.subscription_id);
            setCurrentDates({
                start: userData.start_date,
                end: userData.end_date,
            });
        }

        const fetchSubscriptions = async () => {
            try {
                const res = await getAllSubscriptions();
                if (res.success) {
                    setSubscriptions(res.data);
                }
            } catch (err) {
                console.error("Error fetching subscriptions:", err);
            } finally {
                setLoading(false);
            }
        };
        fetchSubscriptions();
    }, []);

    const handlePurchase = async (subId, subName) => {
        Swal.fire({
            title: `${currentSubId ? "Upgrade to" : "Purchase"} ${subName}?`,
            text: "Your current subscription will lapse automatically.",
            icon: "question",
            showCancelButton: true,
            confirmButtonText: currentSubId ? "Yes, Upgrade" : "Yes, Purchase",
            cancelButtonText: "Cancel",
            confirmButtonColor: "#2563eb",
            cancelButtonColor: "#9ca3af",
        }).then(async (result) => {
            if (result.isConfirmed) {
                try {
                    const res = await upgradeSubscription({ subscription_id: subId, student_id: JSON.parse(localStorage.getItem("userData")).user_id });

                    if (res.success) {
                        // Update localStorage with the full response structure
                        let userData = JSON.parse(localStorage.getItem("userData")) || {};

                        userData.subscription_id = res.transaction.subscription_id;
                        userData.start_date = res.transaction.start_date;
                        userData.end_date = res.transaction.end_date;

                        // Update institutes from response
                        if (res.institutes) {
                            userData.institutes = res.institutes;
                            // Optionally set selectedInstituteId to first or any logic:
                            userData.selectedInstituteId = res.institutes[0]?.child_institute_id || null;
                        }

                        localStorage.setItem("userData", JSON.stringify(userData));

                        // Update state
                        setCurrentSubId(res.transaction.subscription_id);
                        setCurrentDates({
                            start: res.transaction.start_date,
                            end: res.transaction.end_date,
                        });

                        Swal.fire(
                            "Success!",
                            `${subName} subscription ${currentSubId ? "upgraded" : "purchased"}.`,
                            "success"
                        ).then(() => {
                            window.location.reload(); // Reload whole page to refresh everything
                        });
                    } else {
                        Swal.fire("Error", res.message || "Something went wrong.", "error");
                    }

                } catch (error) {
                    console.error("Subscription purchase error:", error);
                    Swal.fire("Error", "Failed to process subscription.", "error");
                }
            }
        });
    };

    if (loading) {
        return (
            <RootLayout title="Subscriptions">
                <div className="flex justify-center items-center h-64 text-gray-600 text-sm">
                    Loading subscriptions...
                </div>
            </RootLayout>
        );
    }

    return (
        <RootLayout title="Subscriptions">
            <h1 className="text-xl font-bold mb-6 text-gray-800">
                Subscriptions
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 text-sm">
                {subscriptions.map((sub) => {
                    const isCurrent = currentSubId === sub.id;
                    return (
                        <div
                            key={sub.id}
                            className={`relative rounded-2xl shadow-lg border p-6 flex flex-col justify-between transition-transform transform hover:scale-105 h-[330px] ${isCurrent
                                ? "ring-2 ring-blue-500 bg-blue-50"
                                : sub.is_free
                                    ? "bg-gradient-to-r from-green-100 to-green-200 border-green-400"
                                    : "bg-white border-gray-200"
                                }`}
                        >
                            {/* Active Badge */}
                            {isCurrent && (
                                <span className="absolute top-[-10px] right-[-10px] bg-blue-600 text-white text-sm font-bold px-3 py-1 rounded-full shadow-md">
                                    Active
                                </span>
                            )}

                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <h2 className="text-lg font-bold text-gray-800">
                                        {sub.name}
                                    </h2>
                                    {sub.is_free ? (
                                        <FaGift className="text-green-600 text-xl" />
                                    ) : (
                                        <FaCrown className="text-yellow-500 text-xl" />
                                    )}
                                </div>

                                <p className="text-2xl font-extrabold text-gray-900 mb-2">
                                    {sub.is_free ? "₹ 0" : `₹${sub.price}`}
                                </p>

                                <p className="text-gray-600 mb-2">
                                    Duration:{" "}
                                    <span className="font-semibold">{sub.duration} days</span>
                                </p>

                                {/* <div className="flex items-center gap-2 text-gray-700 mb-2">
                                    <FaCheckCircle className="text-green-600" />
                                    <span>{sub.examCount} exams included</span>
                                </div> */}

                                {/* Show dates only for the current subscription */}
                                {isCurrent && currentDates.start && currentDates.end && (
                                    <div className="mt-4 p-3 bg-blue-100 border border-blue-400 rounded-lg text-center">
                                        <p className="text-md font-bold text-blue-900">
                                            {format(new Date(currentDates.start), "dd MMM yyyy, hh:mm a")}
                                            {"  "}–{"  "}
                                            {format(new Date(currentDates.end), "dd MMM yyyy, hh:mm a")}
                                        </p>
                                    </div>
                                )}
                            </div>

                            <div className="mt-6">
                                {isCurrent ? (
                                    <Button
                                        label="Current Subscription"
                                        disabled
                                        className="w-full bg-gray-400 text-white py-2 px-4 rounded-lg shadow-md cursor-not-allowed"
                                    />
                                ) : (
                                    <Button
                                        label={currentSubId ? "Upgrade" : "Subscribe"}
                                        onClick={() => handlePurchase(sub.id, sub.name)}
                                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg shadow-md"
                                    />
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Instruction Box */}
            <div className="mt-10 bg-yellow-100 border-l-4 border-yellow-500 p-5 rounded-md shadow-sm text-sm">
                <h3 className="text-md font-semibold text-yellow-800 mb-1">
                    Important Information
                </h3>
                <p className="text-yellow-700">
                    If you purchase a new subscription, your current subscription will
                    lapse automatically. The new subscription's start and end dates will
                    be set accordingly.
                </p>
            </div>
        </RootLayout>
    );
};

export default StudentSubscriptions;
