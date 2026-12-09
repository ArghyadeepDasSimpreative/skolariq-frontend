import { useEffect, useMemo, useState } from 'react';
import RootLayout from '../../../components/RootLayout';
import Spinner from '../../../components/Spinner';
import { toast } from 'react-toastify';
import {
    FaUsers,
    FaUserCheck,
    FaUserClock,
    FaClipboardList,
} from 'react-icons/fa';
import { getInstituteAdminDashboardCounts } from '../../../api/admin-institute/adminInstituteApi';

const InstituteAdminDashboard = () => {
    const [counts, setCounts] = useState({
        total_students: 0,
        verified_students: 0,
        unverified_students: 0,
        total_tests: 0,
    });

    const [loading, setLoading] = useState(true);

    const userData = useMemo(() => {
        try {
            const storedUserData = localStorage.getItem('userData');
            return storedUserData ? JSON.parse(storedUserData) : null;
        } catch {
            return null;
        }
    }, []);

    const fullName = [userData?.first_name, userData?.last_name]
        .filter(Boolean)
        .join(' ')
        .trim();

    const selectedInstitute = userData?.institutes?.find(
        (inst) => Number(inst.child_institute_id) === Number(userData?.selectedInstituteId)
    );

    const selectedInstituteId =
        userData?.selectedInstituteId || selectedInstitute?.child_institute_id;

    const fetchDashboardCounts = async () => {
        if (!selectedInstituteId) {
            setLoading(false);
            return;
        }

        try {
            setLoading(true);

            const res = await getInstituteAdminDashboardCounts(selectedInstituteId);

            if (res?.success) {
                setCounts({
                    total_students: res?.data?.total_students || 0,
                    verified_students: res?.data?.verified_students || 0,
                    unverified_students: res?.data?.unverified_students || 0,
                    total_tests: res?.data?.total_tests || 0,
                });
            } else {
                toast.error(res?.message || 'Failed to fetch dashboard counts.');
            }
        } catch (error) {
            toast.error(error?.message || 'Failed to fetch dashboard counts.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDashboardCounts();
    }, [selectedInstituteId]);

    const cards = [
        {
            title: 'Total Students',
            value: counts.total_students,
            icon: <FaUsers />,
            bg: 'bg-blue-50',
            iconBg: 'bg-blue-600',
            text: 'text-blue-700',
            border: 'border-blue-100',
        },
        {
            title: 'Verified Students',
            value: counts.verified_students,
            icon: <FaUserCheck />,
            bg: 'bg-emerald-50',
            iconBg: 'bg-emerald-600',
            text: 'text-emerald-700',
            border: 'border-emerald-100',
        },
        {
            title: 'Pending Verification',
            value: counts.unverified_students,
            icon: <FaUserClock />,
            bg: 'bg-amber-50',
            iconBg: 'bg-amber-500',
            text: 'text-amber-700',
            border: 'border-amber-100',
        },
        {
            title: 'Total Tests',
            value: counts.total_tests,
            icon: <FaClipboardList />,
            bg: 'bg-violet-50',
            iconBg: 'bg-violet-600',
            text: 'text-violet-700',
            border: 'border-violet-100',
        },
    ];

    return (
        <RootLayout title="Dashboard">
            <div className="p-6">
                <div className="bg-gradient-to-r from-slate-900 to-slate-800 rounded-2xl shadow-sm p-6 mb-6">
                    <p className="text-sm text-slate-300 mb-2">
                        Welcome back,
                    </p>

                    <h1 className="text-2xl font-bold text-white">
                        {fullName || 'Institute Admin'}
                    </h1>

                    <div className="mt-4 inline-flex items-center rounded-full bg-white/10 border border-white/15 px-4 py-2">
                        <span className="text-sm font-semibold text-white">
                            {selectedInstitute?.name || 'No institute selected'}
                        </span>
                    </div>
                </div>

                {loading ? (
                    <div className="h-[260px] flex items-center justify-center bg-white rounded-2xl border border-gray-100">
                        <Spinner />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
                        {cards.map((card) => (
                            <div
                                key={card.title}
                                className={`${card.bg} ${card.border} border rounded-2xl p-5 shadow-sm`}
                            >
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-sm font-medium text-gray-500">
                                            {card.title}
                                        </p>

                                        <h2 className={`text-3xl font-bold mt-2 ${card.text}`}>
                                            {card.value}
                                        </h2>
                                    </div>

                                    <div
                                        className={`h-12 w-12 rounded-xl ${card.iconBg} text-white flex items-center justify-center text-xl shadow-sm`}
                                    >
                                        {card.icon}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </RootLayout>
    );
};

export default InstituteAdminDashboard;