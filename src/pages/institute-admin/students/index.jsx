// import { useCallback, useEffect, useMemo, useState } from "react";
// import RootLayout from "../../../components/RootLayout";
// import Spinner from "../../../components/Spinner";
// import { toast } from "react-toastify";
// import { useNavigate, useSearchParams } from "react-router-dom";
// import { useSelector } from "react-redux";
// import {
//     getInstituteStudentsByInstituteAdmin,
//     verifyStudentsByInstituteAdmin,
// } from "../../../api/admin-institute/adminInstituteApi";

// const InstituteAdminStudents = () => {
//     const navigate = useNavigate();
//     const [searchParams, setSearchParams] = useSearchParams();

//     const reduxUserData = useSelector((state) => state?.user?.userData);

//     const storedUserData = useMemo(() => {
//         try {
//             const raw = localStorage.getItem("userData");
//             return raw ? JSON.parse(raw) : null;
//         } catch {
//             return null;
//         }
//     }, []);

//     const userData = reduxUserData || storedUserData || {};

//     const instituteId =
//         userData?.selectedInstituteId ||
//         userData?.selected_institute_id ||
//         userData?.institutes?.[0]?.child_institute_id ||
//         userData?.institute_id;

//     const pageFromUrl = Number(searchParams.get("page")) || 1;
//     const limitFromUrl = Number(searchParams.get("limit")) || 10;
//     const searchFromUrl = searchParams.get("search") || "";
//     const statusFromUrl = searchParams.get("verification_status") || "";

//     const [students, setStudents] = useState([]);
//     const [pagination, setPagination] = useState({
//         total: 0,
//         page: pageFromUrl,
//         limit: limitFromUrl,
//         total_pages: 1,
//     });

//     const [search, setSearch] = useState(searchFromUrl);
//     const [verificationStatus, setVerificationStatus] = useState(statusFromUrl);

//     const [loading, setLoading] = useState(false);
//     const [verifying, setVerifying] = useState(false);
//     const [selectedStudentIds, setSelectedStudentIds] = useState([]);

//     const updateUrlParams = useCallback(
//         ({
//             page = pageFromUrl,
//             limit = limitFromUrl,
//             searchValue = search,
//             statusValue = verificationStatus,
//         }) => {
//             const params = new URLSearchParams();

//             params.set("page", String(page));
//             params.set("limit", String(limit));

//             if (searchValue) params.set("search", searchValue);
//             if (statusValue) params.set("verification_status", statusValue);

//             setSearchParams(params);
//         },
//         [
//             pageFromUrl,
//             limitFromUrl,
//             search,
//             verificationStatus,
//             setSearchParams,
//         ]
//     );

//     const fetchStudents = useCallback(async () => {
//         if (!instituteId) {
//             toast.error("Institute ID not found. Please login again.");
//             return;
//         }

//         try {
//             setLoading(true);

//             const res = await getInstituteStudentsByInstituteAdmin({
//                 institute_id: instituteId,
//                 page: pageFromUrl,
//                 limit: limitFromUrl,
//                 search: searchFromUrl,
//                 verification_status: statusFromUrl,
//             });

//             if (res?.success) {
//                 setStudents(res?.data || []);
//                 setPagination(
//                     res?.pagination || {
//                         total: 0,
//                         page: pageFromUrl,
//                         limit: limitFromUrl,
//                         total_pages: 1,
//                     }
//                 );
//                 setSelectedStudentIds([]);
//             } else {
//                 toast.error(res?.message || "Failed to fetch students.");
//             }
//         } catch (error) {
//             toast.error(error?.message || "Failed to fetch students.");
//         } finally {
//             setLoading(false);
//         }
//     }, [
//         instituteId,
//         pageFromUrl,
//         limitFromUrl,
//         searchFromUrl,
//         statusFromUrl,
//     ]);

//     useEffect(() => {
//         fetchStudents();
//     }, [fetchStudents]);

//     const handleSearchSubmit = (e) => {
//         e.preventDefault();

//         updateUrlParams({
//             page: 1,
//             limit: limitFromUrl,
//             searchValue: search.trim(),
//             statusValue: verificationStatus,
//         });
//     };

//     const handleStatusChange = (e) => {
//         const value = e.target.value;
//         setVerificationStatus(value);

//         updateUrlParams({
//             page: 1,
//             limit: limitFromUrl,
//             searchValue: search.trim(),
//             statusValue: value,
//         });
//     };

//     const handleLimitChange = (e) => {
//         updateUrlParams({
//             page: 1,
//             limit: Number(e.target.value),
//             searchValue: search.trim(),
//             statusValue: verificationStatus,
//         });
//     };

//     const handlePageChange = (nextPage) => {
//         if (nextPage < 1 || nextPage > pagination.total_pages) return;

//         updateUrlParams({
//             page: nextPage,
//             limit: limitFromUrl,
//             searchValue: searchFromUrl,
//             statusValue: statusFromUrl,
//         });
//     };

//     const isSelected = (studentId) =>
//         selectedStudentIds.includes(Number(studentId));

//     const toggleStudent = (studentId) => {
//         const id = Number(studentId);

//         setSelectedStudentIds((prev) =>
//             prev.includes(id)
//                 ? prev.filter((item) => item !== id)
//                 : [...prev, id]
//         );
//     };

//     const selectableStudents = students.filter(
//         (student) => student?.verification?.verification_status !== "verified"
//     );

//     const allSelectableChecked =
//         selectableStudents.length > 0 &&
//         selectableStudents.every((student) => isSelected(student.id));

//     const toggleSelectAll = () => {
//         if (allSelectableChecked) {
//             setSelectedStudentIds([]);
//             return;
//         }

//         setSelectedStudentIds(selectableStudents.map((student) => Number(student.id)));
//     };

//     const handleVerifySelected = async () => {
//         if (!selectedStudentIds.length) {
//             toast.error("Please select at least one student.");
//             return;
//         }

//         try {
//             setVerifying(true);

//             const res = await verifyStudentsByInstituteAdmin({
//                 institute_id: instituteId,
//                 student_ids: selectedStudentIds,
//                 verification_status: "verified",
//                 remarks: "Verified by institute admin",
//             });

//             if (res?.success) {
//                 toast.success(res?.message || "Students verified successfully.");
//                 await fetchStudents();
//             } else {
//                 toast.error(res?.message || "Failed to verify students.");
//             }
//         } catch (error) {
//             toast.error(error?.message || "Failed to verify students.");
//         } finally {
//             setVerifying(false);
//         }
//     };

//     const getStatusBadge = (status) => {
//         const normalized = status || "not_required";

//         const classes = {
//             verified: "bg-green-100 text-green-700 border-green-200",
//             pending: "bg-yellow-100 text-yellow-700 border-yellow-200",
//             rejected: "bg-red-100 text-red-700 border-red-200",
//             not_required: "bg-gray-100 text-gray-700 border-gray-200",
//         };

//         return (
//             <span
//                 className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${classes[normalized] || classes.not_required
//                     }`}
//             >
//                 {normalized.replace("_", " ")}
//             </span>
//         );
//     };

//     return (
//         <RootLayout title="Students">
//             <div className="p-4">
//                 <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between mb-5">
//                     <div>
//                         <h1 className="text-2xl font-bold text-gray-900">Students</h1>
//                         <p className="text-sm text-gray-500 mt-1">
//                             View and verify students registered under your institute.
//                         </p>
//                     </div>

//                     <button
//                         type="button"
//                         onClick={handleVerifySelected}
//                         disabled={verifying || selectedStudentIds.length === 0}
//                         className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-semibold hover:bg-blue-700 disabled:opacity-60 disabled:cursor-not-allowed"
//                     >
//                         {verifying
//                             ? "Verifying..."
//                             : `Verify Selected (${selectedStudentIds.length})`}
//                     </button>
//                 </div>

//                 <div className="bg-white border border-gray-200 rounded-xl p-4 mb-5 shadow-sm">
//                     <form
//                         onSubmit={handleSearchSubmit}
//                         className="grid grid-cols-1 md:grid-cols-4 gap-3"
//                     >
//                         <input
//                             type="text"
//                             value={search}
//                             onChange={(e) => setSearch(e.target.value)}
//                             placeholder="Search name, email, phone..."
//                             className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none md:col-span-2"
//                         />

//                         <select
//                             value={verificationStatus}
//                             onChange={handleStatusChange}
//                             className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none"
//                         >
//                             <option value="">All Status</option>
//                             <option value="pending">Pending</option>
//                             <option value="verified">Verified</option>
//                             <option value="rejected">Rejected</option>
//                             <option value="not_required">Not Required</option>
//                         </select>

//                         <button
//                             type="submit"
//                             className="px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-semibold hover:bg-black"
//                         >
//                             Search
//                         </button>
//                     </form>
//                 </div>

//                 <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
//                     {loading ? (
//                         <div className="h-[300px] flex items-center justify-center">
//                             <Spinner />
//                         </div>
//                     ) : students.length === 0 ? (
//                         <div className="py-12 text-center text-gray-500">
//                             No students found.
//                         </div>
//                     ) : (
//                         <div className="overflow-x-auto">
//                             <table className="w-full min-w-[1100px] text-sm">
//                                 <thead className="bg-gray-50 border-b border-gray-200">
//                                     <tr>
//                                         <th className="px-4 py-3 text-left">
//                                             <input
//                                                 type="checkbox"
//                                                 checked={allSelectableChecked}
//                                                 onChange={toggleSelectAll}
//                                             />
//                                         </th>
//                                         <th className="px-4 py-3 text-left font-semibold text-gray-700">
//                                             Student
//                                         </th>
//                                         <th className="px-4 py-3 text-left font-semibold text-gray-700">
//                                             Email
//                                         </th>
//                                         <th className="px-4 py-3 text-left font-semibold text-gray-700">
//                                             Phone
//                                         </th>
//                                         <th className="px-4 py-3 text-left font-semibold text-gray-700">
//                                             Course
//                                         </th>
//                                         <th className="px-4 py-3 text-left font-semibold text-gray-700">
//                                             Department
//                                         </th>
//                                         <th className="px-4 py-3 text-left font-semibold text-gray-700">
//                                             Enrollment
//                                         </th>
//                                         <th className="px-4 py-3 text-left font-semibold text-gray-700">
//                                             Status
//                                         </th>
//                                     </tr>
//                                 </thead>

//                                 <tbody>
//                                     {students.map((student) => {
//                                         const status =
//                                             student?.verification?.verification_status || "not_required";

//                                         const disabled = status === "verified";

//                                         return (
//                                             <tr
//                                                 key={student.id}
//                                                 className="border-b border-gray-100 hover:bg-gray-50"
//                                             >
//                                                 <td className="px-4 py-3">
//                                                     <input
//                                                         type="checkbox"
//                                                         checked={isSelected(student.id)}
//                                                         disabled={disabled}
//                                                         onChange={() => toggleStudent(student.id)}
//                                                     />
//                                                 </td>

//                                                 <td className="px-4 py-3">
//                                                     <div className="font-semibold text-gray-900">
//                                                         {student.full_name || "-"}
//                                                     </div>
//                                                     <div className="text-xs text-gray-500">
//                                                         ID: {student.id}
//                                                     </div>
//                                                 </td>

//                                                 <td className="px-4 py-3 text-gray-700">
//                                                     {student.email || "-"}
//                                                 </td>

//                                                 <td className="px-4 py-3 text-gray-700">
//                                                     {student.phone_number || "-"}
//                                                 </td>

//                                                 <td className="px-4 py-3 text-gray-700">
//                                                     {student?.additional_data?.course_name || "-"}
//                                                 </td>

//                                                 <td className="px-4 py-3 text-gray-700">
//                                                     {student?.additional_data?.department_name || "-"}
//                                                 </td>

//                                                 <td className="px-4 py-3 text-gray-700">
//                                                     {student?.additional_data?.enrollment_number || "-"}
//                                                 </td>

//                                                 <td className="px-4 py-3">
//                                                     {getStatusBadge(status)}
//                                                 </td>
//                                             </tr>
//                                         );
//                                     })}
//                                 </tbody>
//                             </table>
//                         </div>
//                     )}

//                     <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 py-3 border-t border-gray-200 bg-gray-50">
//                         <div className="text-sm text-gray-600">
//                             Total: <b>{pagination.total}</b>
//                         </div>

//                         <div className="flex items-center gap-2">
//                             <select
//                                 value={limitFromUrl}
//                                 onChange={handleLimitChange}
//                                 className="border border-gray-300 rounded-lg px-2 py-1.5 text-sm bg-white"
//                             >
//                                 <option value={10}>10 / page</option>
//                                 <option value={20}>20 / page</option>
//                                 <option value={50}>50 / page</option>
//                             </select>

//                             <button
//                                 type="button"
//                                 onClick={() => handlePageChange(pageFromUrl - 1)}
//                                 disabled={pageFromUrl <= 1}
//                                 className="px-3 py-1.5 rounded-lg border border-gray-300 text-sm bg-white disabled:opacity-50"
//                             >
//                                 Prev
//                             </button>

//                             <span className="text-sm text-gray-700">
//                                 Page <b>{pagination.page}</b> of{" "}
//                                 <b>{pagination.total_pages || 1}</b>
//                             </span>

//                             <button
//                                 type="button"
//                                 onClick={() => handlePageChange(pageFromUrl + 1)}
//                                 disabled={pageFromUrl >= pagination.total_pages}
//                                 className="px-3 py-1.5 rounded-lg border border-gray-300 text-sm bg-white disabled:opacity-50"
//                             >
//                                 Next
//                             </button>
//                         </div>
//                     </div>
//                 </div>
//             </div>
//         </RootLayout>
//     );
// };

// export default InstituteAdminStudents;

import { useCallback, useEffect, useMemo, useState } from "react";
import RootLayout from "../../../components/RootLayout";
import Spinner from "../../../components/Spinner";
import { toast } from "react-toastify";
import { useSearchParams } from "react-router-dom";
import { useSelector } from "react-redux";
import Swal from "sweetalert2";
import { FiCheckCircle } from "react-icons/fi";

import {
    getInstituteStudentsByInstituteAdmin,
    verifyStudentsByInstituteAdmin,
} from "../../../api/admin-institute/adminInstituteApi";

const InstituteAdminStudents = () => {
    const [searchParams, setSearchParams] = useSearchParams();

    const reduxUserData = useSelector((state) => state?.user?.userData);

    const storedUserData = useMemo(() => {
        try {
            const raw = localStorage.getItem("userData");
            return raw ? JSON.parse(raw) : null;
        } catch {
            return null;
        }
    }, []);

    const userData = reduxUserData || storedUserData || {};

    const instituteId =
        userData?.selectedInstituteId ||
        userData?.selected_institute_id ||
        userData?.institutes?.[0]?.child_institute_id ||
        userData?.institute_id;

    const pageFromUrl = Number(searchParams.get("page")) || 1;
    const limitFromUrl = Number(searchParams.get("limit")) || 50;

    const [students, setStudents] = useState([]);
    const [pagination, setPagination] = useState({
        total: 0,
        page: pageFromUrl,
        limit: limitFromUrl,
        total_pages: 1,
    });

    const [search, setSearch] = useState("");
    const [verificationStatus, setVerificationStatus] = useState("");

    const [loading, setLoading] = useState(false);
    const [verifying, setVerifying] = useState(false);
    const [selectedStudentIds, setSelectedStudentIds] = useState([]);

    const updatePaginationParams = useCallback(
        ({ page = pageFromUrl, limit = limitFromUrl }) => {
            const params = new URLSearchParams();
            params.set("page", String(page));
            params.set("limit", String(limit));
            setSearchParams(params);
        },
        [pageFromUrl, limitFromUrl, setSearchParams]
    );

    const fetchStudents = useCallback(async () => {
        if (!instituteId) {
            toast.error("Institute ID not found. Please login again.");
            return;
        }

        try {
            setLoading(true);

            const res = await getInstituteStudentsByInstituteAdmin({
                institute_id: instituteId,
                page: pageFromUrl,
                limit: limitFromUrl,
                search: search.trim(),
                verification_status: verificationStatus,
            });

            if (res?.success) {
                setStudents(res?.data || []);
                setPagination(
                    res?.pagination || {
                        total: 0,
                        page: pageFromUrl,
                        limit: limitFromUrl,
                        total_pages: 1,
                    }
                );
                setSelectedStudentIds([]);
            } else {
                toast.error(res?.message || "Failed to fetch students.");
            }
        } catch (error) {
            toast.error(error?.message || "Failed to fetch students.");
        } finally {
            setLoading(false);
        }
    }, [
        instituteId,
        pageFromUrl,
        limitFromUrl,
        search,
        verificationStatus,
    ]);

    useEffect(() => {
        if (!searchParams.get("limit")) {
            updatePaginationParams({
                page: pageFromUrl,
                limit: 50,
            });
            return;
        }

        fetchStudents();
    }, [
        fetchStudents,
        searchParams,
        updatePaginationParams,
        pageFromUrl,
    ]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();

        updatePaginationParams({
            page: 1,
            limit: limitFromUrl,
        });

        if (pageFromUrl === 1) {
            fetchStudents();
        }
    };

    const handleStatusChange = (e) => {
        const value = e.target.value;
        setVerificationStatus(value);

        updatePaginationParams({
            page: 1,
            limit: limitFromUrl,
        });
    };

    const handleLimitChange = (e) => {
        updatePaginationParams({
            page: 1,
            limit: Number(e.target.value),
        });
    };

    const handlePageChange = (nextPage) => {
        if (nextPage < 1 || nextPage > pagination.total_pages) return;

        updatePaginationParams({
            page: nextPage,
            limit: limitFromUrl,
        });
    };

    const isSelected = (studentId) =>
        selectedStudentIds.includes(Number(studentId));

    const toggleStudent = (studentId) => {
        const id = Number(studentId);

        setSelectedStudentIds((prev) =>
            prev.includes(id)
                ? prev.filter((item) => item !== id)
                : [...prev, id]
        );
    };

    const selectableStudents = students.filter(
        (student) => student?.verification?.verification_status !== "verified"
    );

    const allSelectableChecked =
        selectableStudents.length > 0 &&
        selectableStudents.every((student) => isSelected(student.id));

    const toggleSelectAll = () => {
        if (allSelectableChecked) {
            setSelectedStudentIds([]);
            return;
        }

        setSelectedStudentIds(
            selectableStudents.map((student) => Number(student.id))
        );
    };

    const handleVerifySelected = async () => {
        if (!selectedStudentIds.length) {
            toast.error("Please select at least one student.");
            return;
        }

        const result = await Swal.fire({
            title: "Verify selected students?",
            text: `${selectedStudentIds.length} student(s) will be marked as verified.`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, verify",
            cancelButtonText: "Cancel",
            confirmButtonColor: "#16a34a",
            cancelButtonColor: "#6b7280",
        });

        if (!result.isConfirmed) return;

        try {
            setVerifying(true);

            const res = await verifyStudentsByInstituteAdmin({
                institute_id: instituteId,
                student_ids: selectedStudentIds,
                verification_status: "verified",
                remarks: "Verified by institute admin",
            });

            if (res?.success) {
                toast.success(res?.message || "Students verified successfully.");
                await fetchStudents();
            } else {
                toast.error(res?.message || "Failed to verify students.");
            }
        } catch (error) {
            toast.error(error?.message || "Failed to verify students.");
        } finally {
            setVerifying(false);
        }
    };

    const getStatusBadge = (status) => {
        const normalized = status || "not_required";

        const classes = {
            verified: "bg-green-100 text-green-700 border-green-200",
            pending: "bg-yellow-100 text-yellow-700 border-yellow-200",
            rejected: "bg-red-100 text-red-700 border-red-200",
            not_required: "bg-gray-100 text-gray-700 border-gray-200",
        };

        return (
            <span
                className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${classes[normalized] || classes.not_required
                    }`}
            >
                {normalized.replace("_", " ")}
            </span>
        );
    };

    return (
        <RootLayout title="Students">



            <div className="bg-white border border-gray-200 rounded-xl p-4 mb-5 shadow-sm">
                <form
                    onSubmit={handleSearchSubmit}
                    className="flex flex-col xl:flex-row xl:items-center gap-3"
                >
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search name, email, phone..."
                        className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none flex-1"
                    />

                    <select
                        value={verificationStatus}
                        onChange={handleStatusChange}
                        className="border border-gray-300 rounded-lg px-3 py-2 text-sm outline-none xl:w-[180px]"
                    >
                        <option value="">All Status</option>
                        <option value="pending">Pending</option>
                        <option value="verified">Verified</option>
                        <option value="rejected">Rejected</option>
                        <option value="not_required">Not Required</option>
                    </select>

                    <button
                        type="submit"
                        className="px-4 py-2 rounded-lg bg-gray-900 text-white text-sm font-semibold hover:bg-black"
                    >
                        Search
                    </button>

                    <button
                        type="button"
                        onClick={handleVerifySelected}
                        disabled={verifying || selectedStudentIds.length === 0}
                        className="xl:ml-auto px-4 py-2 rounded-lg bg-green-600 text-white text-sm font-semibold hover:bg-green-700 disabled:opacity-60 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2"
                    >
                        <FiCheckCircle />
                        {verifying
                            ? "Verifying..."
                            : `Verify Selected (${selectedStudentIds.length})`}
                    </button>
                </form>
            </div>

            <div className="bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden">
                {loading ? (
                    <div className="h-[300px] flex items-center justify-center">
                        <Spinner />
                    </div>
                ) : students.length === 0 ? (
                    <div className="py-12 text-center text-gray-500">
                        No students found.
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[1250px] text-sm">
                            <thead className="bg-gray-50 border-b border-gray-200">
                                <tr>
                                    <th className="px-4 py-3 text-left">
                                        <input
                                            type="checkbox"
                                            checked={allSelectableChecked}
                                            onChange={toggleSelectAll}
                                        />
                                    </th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-700">Student</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-700">Email</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-700">Phone</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-700">Course</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-700">Department</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-700">Stream</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-700">Passing Year</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-700">Admission Year</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-700">Enrollment</th>
                                    <th className="px-4 py-3 text-left font-semibold text-gray-700">Status</th>
                                </tr>
                            </thead>

                            <tbody>
                                {students.map((student) => {
                                    const status =
                                        student?.verification?.verification_status ||
                                        "not_required";

                                    const disabled = status === "verified";
                                    const additionalData = student?.additional_data || {};

                                    return (
                                        <tr
                                            key={student.id}
                                            className="border-b border-gray-100 hover:bg-gray-50"
                                        >
                                            <td className="px-4 py-3">
                                                <input
                                                    type="checkbox"
                                                    checked={isSelected(student.id)}
                                                    disabled={disabled}
                                                    onChange={() => toggleStudent(student.id)}
                                                />
                                            </td>

                                            <td className="px-4 py-3">
                                                <div className="font-semibold text-gray-900">
                                                    {student.full_name || "-"}
                                                </div>
                                                <div className="text-xs text-gray-500">
                                                    ID: {student.id}
                                                </div>
                                            </td>

                                            <td className="px-4 py-3 text-gray-700">
                                                {student.email || "-"}
                                            </td>

                                            <td className="px-4 py-3 text-gray-700">
                                                {student.phone_number || "-"}
                                            </td>

                                            <td className="px-4 py-3 text-gray-700">
                                                {additionalData.course_name || "-"}
                                            </td>

                                            <td className="px-4 py-3 text-gray-700">
                                                {additionalData.department_name || "-"}
                                            </td>

                                            <td className="px-4 py-3 text-gray-700">
                                                {additionalData.stream || "-"}
                                            </td>

                                            <td className="px-4 py-3 text-gray-700">
                                                {additionalData.passing_out_year || "-"}
                                            </td>

                                            <td className="px-4 py-3 text-gray-700">
                                                {additionalData.admission_year || "-"}
                                            </td>

                                            <td className="px-4 py-3 text-gray-700">
                                                {additionalData.enrollment_number || "-"}
                                            </td>

                                            <td className="px-4 py-3">
                                                {getStatusBadge(status)}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-4 py-3 border-t border-gray-200 bg-gray-50">
                    <div className="text-sm text-gray-600">
                        Total: <b>{pagination.total}</b>
                    </div>

                    <div className="flex items-center gap-2">
                        <select
                            value={limitFromUrl}
                            onChange={handleLimitChange}
                            className="border border-gray-300 rounded-lg px-2 py-1.5 text-sm bg-white"
                        >
                            <option value={50}>50 / page</option>
                            <option value={100}>100 / page</option>
                            <option value={20}>20 / page</option>
                            <option value={10}>10 / page</option>
                        </select>

                        <button
                            type="button"
                            onClick={() => handlePageChange(pageFromUrl - 1)}
                            disabled={pageFromUrl <= 1}
                            className="px-3 py-1.5 rounded-lg border border-gray-300 text-sm bg-white disabled:opacity-50"
                        >
                            Prev
                        </button>

                        <span className="text-sm text-gray-700">
                            Page <b>{pagination.page}</b> of{" "}
                            <b>{pagination.total_pages || 1}</b>
                        </span>

                        <button
                            type="button"
                            onClick={() => handlePageChange(pageFromUrl + 1)}
                            disabled={pageFromUrl >= pagination.total_pages}
                            className="px-3 py-1.5 rounded-lg border border-gray-300 text-sm bg-white disabled:opacity-50"
                        >
                            Next
                        </button>
                    </div>
                </div>
            </div>

        </RootLayout>
    );
};

export default InstituteAdminStudents;