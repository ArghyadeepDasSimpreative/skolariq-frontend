import { useEffect, useMemo, useState } from 'react';
import RootLayout from '../../../components/RootLayout';
import ModalComponent from '../../../components/Modal';
import Spinner from '../../../components/Spinner';
import { toast } from 'react-toastify';
import Swal from 'sweetalert2';
import { FiPlusCircle, FiPower, FiRefreshCw, FiUsers } from 'react-icons/fi';

import {
    createInstituteStream,
    getInstituteStreams,
    toggleInstituteStreamStatus
} from '../../../api/admin-institute/adminInstituteApi';

const InstituteAdminStreams = () => {
    const [streams, setStreams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [togglingId, setTogglingId] = useState(null);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [streamName, setStreamName] = useState('');

    const userData = useMemo(() => {
        try {
            const storedUserData = localStorage.getItem('userData');
            return storedUserData ? JSON.parse(storedUserData) : null;
        } catch {
            return null;
        }
    }, []);

    const selectedInstitute = userData?.institutes?.find(
        (inst) => Number(inst.child_institute_id) === Number(userData?.selectedInstituteId)
    );

    const instituteId =
        userData?.selectedInstituteId ||
        selectedInstitute?.child_institute_id ||
        userData?.institutes?.[0]?.child_institute_id;

    const fetchStreams = async () => {
        if (!instituteId) {
            toast.error('Institute not found. Please login again.');
            setLoading(false);
            return;
        }

        try {
            setLoading(true);

            const res = await getInstituteStreams(instituteId);

            if (res?.success) {
                setStreams(Array.isArray(res?.data) ? res.data : []);
            } else {
                toast.error(res?.message || 'Failed to fetch streams.');
            }
        } catch (error) {
            toast.error(error?.message || 'Failed to fetch streams.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchStreams();
    }, [instituteId]);

    const handleOpenModal = () => {
        setStreamName('');
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        if (saving) return;
        setStreamName('');
        setIsModalOpen(false);
    };

    const handleCreateStream = async () => {
        const cleanName = streamName.trim();

        if (!cleanName) {
            toast.error('Stream name is required.');
            return;
        }

        try {
            setSaving(true);

            const res = await createInstituteStream(instituteId, {
                name: cleanName,
                is_active: false
            });

            if (res?.success) {
                toast.success(res?.message || 'Stream created successfully.');
                setIsModalOpen(false);
                setStreamName('');
                await fetchStreams();
            } else {
                toast.error(res?.message || 'Failed to create stream.');
            }
        } catch (error) {
            toast.error(error?.message || 'Failed to create stream.');
        } finally {
            setSaving(false);
        }
    };

    const handleToggleStatus = async (stream) => {
        const nextAction = stream?.is_active ? 'deactivate' : 'activate';

        const result = await Swal.fire({
            title: `${nextAction === 'activate' ? 'Activate' : 'Deactivate'} Stream?`,
            text: `Are you sure you want to ${nextAction} "${stream.name}"?`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: `Yes, ${nextAction}`,
            cancelButtonText: 'Cancel',
            confirmButtonColor: nextAction === 'activate' ? '#16a34a' : '#dc2626',
            cancelButtonColor: '#6b7280'
        });

        if (!result.isConfirmed) return;

        try {
            setTogglingId(stream.id);

            const res = await toggleInstituteStreamStatus(instituteId, stream.id);

            if (res?.success) {
                toast.success(res?.message || 'Stream status updated successfully.');
                await fetchStreams();
            } else {
                toast.error(res?.message || 'Failed to update stream status.');
            }
        } catch (error) {
            toast.error(error?.message || 'Failed to update stream status.');
        } finally {
            setTogglingId(null);
        }
    };

    return (
        <RootLayout title="Streams">
            <div className="px-3 py-2 inline-block text-sm bg-yellow-200 border border-yellow-600 mb-4 rounded-md">Please Note that only the ACTIVE streams will be shown to students while registering for this institute.</div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
                {/* <div>
                        <h1 className="text-2xl font-bold text-gray-900">
                            Streams
                        </h1>
                        <p className="text-sm text-gray-500 mt-1">
                            Manage streams for {selectedInstitute?.name || 'your institute'}.
                        </p>
                    </div> */}

                <button
                    type="button"
                    onClick={handleOpenModal}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700"
                >
                    <FiPlusCircle size={18} />
                    Add Stream
                </button>
            </div>

            <div className="bg-white border border-gray-200 rounded-2xl shadow-sm overflow-hidden">
                {loading ? (
                    <div className="h-[280px] flex items-center justify-center">
                        <Spinner />
                    </div>
                ) : streams.length === 0 ? (
                    <div className="py-14 text-center">
                        <p className="text-gray-700 font-semibold">
                            No streams found.
                        </p>
                        <p className="text-gray-500 text-sm mt-1">
                            Create your first stream to get started.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[820px] text-sm">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="px-5 py-3 text-left font-semibold text-gray-700">
                                        Stream Name
                                    </th>

                                    <th className="px-5 py-3 text-left font-semibold text-gray-700">
                                        Registered Students
                                    </th>

                                    <th className="px-5 py-3 text-left font-semibold text-gray-700">
                                        Status
                                    </th>

                                    <th className="px-5 py-3 text-left font-semibold text-gray-700">
                                        Created At
                                    </th>

                                    <th className="px-5 py-3 text-center font-semibold text-gray-700">
                                        Action
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {streams.map((stream) => {
                                    const registeredStudentsCount =
                                        Number(stream?.registered_students_count) || 0;

                                    return (
                                        <tr
                                            key={stream.id}
                                            className="border-b border-gray-100 hover:bg-gray-50"
                                        >
                                            <td className="px-5 py-4">
                                                <p className="font-semibold text-gray-900">
                                                    {stream.name}
                                                </p>
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 border border-blue-100 px-3 py-1">
                                                    <FiUsers className="text-blue-600" size={14} />
                                                    <span className="text-xs font-semibold text-blue-700">
                                                        {registeredStudentsCount}
                                                    </span>
                                                </div>
                                            </td>

                                            <td className="px-5 py-4">
                                                <span
                                                    className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold border ${stream.is_active
                                                        ? 'bg-green-50 text-green-700 border-green-200'
                                                        : 'bg-red-50 text-red-700 border-red-200'
                                                        }`}
                                                >
                                                    {stream.is_active ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>

                                            <td className="px-5 py-4 text-gray-600">
                                                {stream.createdAt
                                                    ? new Date(stream.createdAt).toLocaleString()
                                                    : '-'}
                                            </td>

                                            <td className="px-5 py-4">
                                                <div className="flex justify-center">
                                                    <button
                                                        type="button"
                                                        disabled={togglingId === stream.id}
                                                        onClick={() => handleToggleStatus(stream)}
                                                        title={
                                                            stream.is_active
                                                                ? 'Deactivate Stream'
                                                                : 'Activate Stream'
                                                        }
                                                        className={`h-9 w-9 rounded-lg flex items-center justify-center text-white disabled:opacity-60 disabled:cursor-not-allowed ${stream.is_active
                                                            ? 'bg-red-600 hover:bg-red-700'
                                                            : 'bg-green-600 hover:bg-green-700'
                                                            }`}
                                                    >
                                                        {togglingId === stream.id ? (
                                                            <FiRefreshCw className="animate-spin" />
                                                        ) : (
                                                            <FiPower />
                                                        )}
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            <ModalComponent
                isOpen={isModalOpen}
                onClose={handleCloseModal}
            >
                <div className="w-[480px] max-w-[75vw]">
                    <div className="flex items-start justify-between gap-4 mb-5">
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">
                                Add Stream
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                New streams are created as inactive by default.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-semibold text-gray-700 mb-2">
                                Stream Name <span className="text-red-500">*</span>
                            </label>

                            <input
                                type="text"
                                value={streamName}
                                onChange={(e) => setStreamName(e.target.value)}
                                placeholder="Enter stream name"
                                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                            />
                        </div>

                        <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
                            <p className="text-sm font-semibold text-amber-800">
                                Default Status: Inactive
                            </p>
                            <p className="text-xs text-amber-700 mt-1">
                                You can activate this stream later from the stream list.
                            </p>
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-3 border-t border-gray-100 pt-4">
                        <button
                            type="button"
                            onClick={handleCloseModal}
                            disabled={saving}
                            className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            onClick={handleCreateStream}
                            disabled={saving}
                            className="px-5 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {saving ? 'Creating...' : 'Create Stream'}
                        </button>
                    </div>
                </div>
            </ModalComponent>

        </RootLayout>
    );
};

export default InstituteAdminStreams;