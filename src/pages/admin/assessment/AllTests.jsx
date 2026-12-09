// import { useState, useMemo, useEffect, useCallback } from 'react';
// import TableTeacher from '../../../components/TableTeacherV2';
// import Button from '../../../components/Button';
// import { FiPlusCircle, FiSearch, FiX } from 'react-icons/fi';
// import {
//     fetchAssessments,
//     activeInactiveAssessment,
//     getAssessmentById,
//     getSheduleAssessment,
//     cloneAssessment,
// } from '../../../api/assessment/assessmentApi';
// import { fetchInstitutes } from '../../../api/institute/instituteApi';
// import RootLayout from '../../../components/RootLayout';
// import { useNavigate } from 'react-router-dom';
// import { toast } from 'react-toastify';
// import AssessmentDetailsPopup from '../../../components/AssessmentDetailsPopup';
// import SchedulePopup from '../../../components/SchedulePopup';
// import ErrorComponent from '../../../components/ErrorComponent';
// import ModalComponent from '../../../components/Modal';
// import { getAllSubscriptions } from '../../../api/subscriptions/subscriptionApi';
// import SubscriptionModal from './SubscriptionModal';
// import MultiplierModal from './MultiplierModal';
// import CustomSelect from '../../../components/Select';

// const PAGE_LIMIT = 20;

// function CreatedTests() {
//     const navigate = useNavigate();

//     const [isModalOpen, setModalOpen] = useState(false);
//     const [isSheduleModalOpen, setSheduleModalOpen] = useState(false);
//     const [selectedAssessment, setSelectedAssessment] = useState(null);
//     const [searchTerm, setSearchTerm] = useState('');

//     const [selectedInstitute, setSelectedInstitute] = useState({
//         value: 'All',
//         label: 'All Institutes',
//     });

//     const [testData, setTestData] = useState([]);
//     const [loading, setLoading] = useState(true);
//     const [scheduleData, setScheduleData] = useState({});
//     const [subscriptionExamsShow, setSubscriptionExamsShow] = useState(false);
//     const [error, setError] = useState('');
//     const [subscriptions, setSubscriptions] = useState([]);
//     const [testSubscriptions, setTestSubscriptions] = useState(null);
//     const [multiplierTest, setMultiplierTest] = useState(null);

//     const [page, setPage] = useState(1);
//     const [totalPages, setTotalPages] = useState(1);
//     const [total, setTotal] = useState(0);

//     const statusMap = {
//         0: 'Upcoming',
//         1: 'Ongoing',
//         2: 'Completed',
//         3: 'Expired',
//         4: 'Mock Test',
//     };

//     const getAssessments = useCallback(
//         async (targetPage = page) => {
//             setLoading(true);
//             setError('');

//             try {
//                 const params = {
//                     page: targetPage,
//                     limit: PAGE_LIMIT,
//                 };

//                 if (searchTerm.trim()) {
//                     params.name = searchTerm.trim();
//                 }

//                 if (selectedInstitute?.value && selectedInstitute.value !== 'All') {
//                     params.institute_id = selectedInstitute.value;
//                 }

//                 const [assessmentsResponse, subscriptionsResponse] = await Promise.all([
//                     fetchAssessments(params),
//                     getAllSubscriptions(),
//                 ]);

//                 if (Array.isArray(assessmentsResponse?.data)) {
//                     const updatedData = assessmentsResponse.data.map(test => ({
//                         ...test,
//                         status: statusMap[test.status] || test.statusLabel || 'Unknown',
//                         duration: `${test.duration} minutes`,
//                         subscription_name: test.subscriptions
//                             ? test.subscriptions[0]?.name
//                             : 'Not linked yet',
//                     }));

//                     setTestData(updatedData);
//                     setSubscriptions(subscriptionsResponse?.data || []);

//                     const pagination = assessmentsResponse.pagination || {};

//                     setTotal(
//                         pagination.total ||
//                         assessmentsResponse.total ||
//                         updatedData.length
//                     );

//                     setTotalPages(
//                         pagination.totalPages ||
//                         assessmentsResponse.totalPages ||
//                         1
//                     );
//                 }
//             } catch (err) {
//                 console.error('Error fetching assessments:', err);
//                 setError(err.message);
//             } finally {
//                 setLoading(false);
//             }
//         },
//         [page, searchTerm, selectedInstitute]
//     );

//     useEffect(() => {
//         getAssessments(page);
//     }, [page, searchTerm, selectedInstitute, getAssessments]);

//     const handleSearchChange = e => {
//         setSearchTerm(e.target.value);
//         setPage(1);
//     };

//     const handleClearSearch = () => {
//         setSearchTerm('');
//         setPage(1);
//     };

//     const handleInstituteChange = option => {
//         setSelectedInstitute(option || { value: 'All', label: 'All Institutes' });
//         setPage(1);
//     };

//     const handlePageChange = newPage => {
//         if (newPage < 1 || newPage > totalPages) return;
//         setPage(newPage);
//     };

//     const tableColumns = [
//         { key: 'name', label: 'Name' },
//         { key: 'total_marks', label: 'Total Marks' },
//         { key: 'duration', label: 'Duration' },
//         { key: 'enrolled_students_no', label: 'Enrolled' },
//         { key: 'status', label: 'Status' },
//         { key: 'subscription_name', label: 'Subscription' },
//         {
//             key: 'inactive_question_count', label: 'Inactive Questions'
//         }
//     ];

//     const instituteOptions = useMemo(() => {
//         const institutesMap = new Map();

//         testData.forEach(test => {
//             (test.institutes || []).forEach(inst => {
//                 if (inst?.child_institute_id && inst?.name) {
//                     institutesMap.set(inst.child_institute_id, inst.name);
//                 }
//             });
//         });

//         return [
//             { value: 'All', label: 'All Institutes' },
//             ...Array.from(institutesMap.entries()).map(([id, name]) => ({
//                 value: id,
//                 label: name,
//             })),
//         ];
//     }, [testData]);

//     const isFiltered =
//         searchTerm.trim() !== '' || selectedInstitute?.value !== 'All';

//     const handleReset = () => {
//         setSearchTerm('');
//         setSelectedInstitute({ value: 'All', label: 'All Institutes' });
//         setPage(1);
//     };

//     const handleEdit = test => navigate(`/admin/edit-test/${test.test_id}`);

//     const handleView = async test => {
//         try {
//             const response = await getAssessmentById(test.test_id);

//             if (response?.success) {
//                 setSelectedAssessment(response.data[0]);
//                 setModalOpen(true);
//             } else {
//                 toast.error('Failed to fetch assessment details!');
//             }
//         } catch (err) {
//             console.error('Error fetching assessment details:', err);
//             toast.error('Error fetching assessment details!');
//         }
//     };

//     // Basic Details (name + closing date/time) is fully owned by TableTeacher now —
//     // it fetches, renders the modal with the timezone-safe date-time picker, and
//     // saves internally. No onBasicDetails prop is passed below, so TableTeacher's
//     // own handler runs instead of short-circuiting out to this component.

//     const handleSchedule = async test => {
//         try {
//             const response = await getSheduleAssessment(test.test_id);

//             if (response?.success) {
//                 setScheduleData(response.data);
//                 setSelectedAssessment(test.test_id);
//                 setSheduleModalOpen(true);
//             } else {
//                 toast.error('Failed to fetch schedule details!!!');
//             }
//         } catch (err) {
//             console.error('Error fetching schedule details:', err);
//             toast.error(err.message || 'Error fetching schedule details!');
//         }
//     };

//     const handelDuplicate = async test => {
//         const toastId = toast.loading('Duplicating Assessment...');

//         try {
//             const response = await cloneAssessment(test.test_id);

//             if (response?.success) {
//                 toast.update(toastId, {
//                     render: 'Assessment duplicated successfully!',
//                     type: 'success',
//                     isLoading: false,
//                     autoClose: 3000,
//                     closeOnClick: true,
//                     draggable: true,
//                 });

//                 await getAssessments(page);

//                 navigate(
//                     `/admin/edit-test/${response.data?.test_id ? response.data.test_id : ''}`
//                 );
//             } else {
//                 console.log(response)
//                 toast.update(toastId, {
//                     render: response || 'Failed to duplicate Assessment!',
//                     type: 'error',
//                     isLoading: false,
//                     autoClose: 3000,
//                     closeOnClick: true,
//                     draggable: true,
//                 });
//             }
//         } catch (err) {
//             console.error('Error duplicating Assessment:', err);

//             toast.update(toastId, {
//                 render: err.message || 'Failed to duplicate Assessment!',
//                 type: 'error',
//                 isLoading: false,
//                 autoClose: 3000,
//                 closeOnClick: true,
//                 draggable: true,
//             });
//         }
//     };

//     const handleSubscriptionModal = test => {
//         const includedInPersonalSubscription = test.institutes?.some(
//             i => i.is_personal_subscription
//         );

//         if (!includedInPersonalSubscription) {
//             toast.error('This exam is not included in personal subscription');
//             return;
//         }

//         setSubscriptionExamsShow(true);
//         setTestSubscriptions(test);
//     };

//     const handleMultiplierOpen = test => setMultiplierTest(test);
//     const handleMultiplierClose = () => setMultiplierTest(null);

//     function handleSubscriptionModalClose(refetch = false) {
//         setSubscriptionExamsShow(false);
//         if (refetch) getAssessments(page);
//     }

//     function handleMultiplierModalClose(refetch = false) {
//         setMultiplierTest(null);
//         if (refetch) getAssessments(page);
//     }

//     function handleScheduleClose(refetch = false) {
//         setSheduleModalOpen(false);
//         if (refetch) getAssessments(page);
//     }

//     const handleToggleStatus = async (item, isActive) => {
//         const toastId = toast.loading(
//             `${isActive ? 'Activating' : 'Deactivating'} test...`
//         );

//         try {
//             const response = await activeInactiveAssessment({
//                 test_id: item.test_id,
//                 isActive: isActive ? 1 : 0,
//             });

//             if (response?.success) {
//                 toast.update(toastId, {
//                     render: `Test ${isActive ? 'activated' : 'deactivated'} successfully!`,
//                     type: 'success',
//                     isLoading: false,
//                     autoClose: 3000,
//                     closeOnClick: true,
//                     draggable: true,
//                 });

//                 getAssessments(page);
//             } else {
//                 toast.update(toastId, {
//                     render: `Failed to ${isActive ? 'activate' : 'deactivate'} Assessment!`,
//                     type: 'error',
//                     isLoading: false,
//                     autoClose: 3000,
//                     closeOnClick: true,
//                     draggable: true,
//                 });
//             }
//         } catch (err) {
//             toast.update(toastId, {
//                 render: `Failed to ${isActive ? 'activate' : 'deactivate'} Assessment!`,
//                 type: 'error',
//                 isLoading: false,
//                 autoClose: 3000,
//                 closeOnClick: true,
//                 draggable: true,
//             });
//         }
//     };

//     return (
//         <RootLayout title="All Assessment">
//             {error ? (
//                 <ErrorComponent message={error} />
//             ) : (
//                 <>
//                     <ModalComponent
//                         isOpen={subscriptionExamsShow}
//                         onClose={() => setSubscriptionExamsShow(false)}
//                     >
//                         <SubscriptionModal
//                             test={testSubscriptions}
//                             subscriptions={subscriptions}
//                             onClose={handleSubscriptionModalClose}
//                         />
//                     </ModalComponent>

//                     <ModalComponent isOpen={!!multiplierTest} onClose={handleMultiplierClose}>
//                         {multiplierTest && (
//                             <MultiplierModal
//                                 test={multiplierTest}
//                                 onClose={handleMultiplierModalClose}
//                             />
//                         )}
//                     </ModalComponent>

//                     <div className="flex flex-col gap-3 mb-5">
//                         <div className="flex items-center justify-between">
//                             <Button
//                                 type="button"
//                                 label="Add Assessment"
//                                 variant="secondary"
//                                 icon={<FiPlusCircle size={20} />}
//                                 className="c-add-teacher-btn"
//                                 onClick={() => navigate('/admin/create-test')}
//                             />

//                             {!loading && (
//                                 <span className="text-sm text-gray-500">
//                                     Showing{' '}
//                                     <span className="font-semibold text-gray-700">
//                                         {testData.length}
//                                     </span>{' '}
//                                     of{' '}
//                                     <span className="font-semibold text-gray-700">{total}</span>{' '}
//                                     assessments
//                                 </span>
//                             )}
//                         </div>

//                         <div className="flex flex-wrap items-center gap-3">
//                             <div className="relative w-full max-w-[280px]">
//                                 <FiSearch
//                                     size={16}
//                                     className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
//                                 />

//                                 <input
//                                     type="text"
//                                     placeholder="Search assessment name..."
//                                     value={searchTerm}
//                                     onChange={handleSearchChange}
//                                     className="
//                     w-full h-[40px] rounded-md border border-[#D5D7DA] bg-white
//                     pl-9 pr-9 text-sm text-gray-900 placeholder:text-gray-400
//                     outline-none transition-all duration-150
//                     focus:border-blue-500 focus:ring-2 focus:ring-blue-100
//                     hover:border-gray-400
//                   "
//                                     style={{ backgroundImage: 'none' }}
//                                 />

//                                 {searchTerm && (
//                                     <button
//                                         type="button"
//                                         onClick={handleClearSearch}
//                                         className="
//                       absolute right-2.5 top-1/2 -translate-y-1/2
//                       text-gray-400 hover:text-gray-700 transition-colors
//                     "
//                                     >
//                                         <FiX size={16} />
//                                     </button>
//                                 )}
//                             </div>

//                             <div className="w-[190px]">
//                                 <CustomSelect
//                                     data={instituteOptions}
//                                     config={{ key: 'value', label: 'label' }}
//                                     value={selectedInstitute}
//                                     onSelect={handleInstituteChange}
//                                     size="small"
//                                 />
//                             </div>

//                             {isFiltered && (
//                                 <button
//                                     type="button"
//                                     onClick={handleReset}
//                                     className="
//                     flex items-center gap-1.5 h-[40px] px-3 rounded-md
//                     border border-gray-300 bg-white text-sm text-gray-600
//                     hover:bg-gray-50 hover:text-gray-800 transition-colors duration-150
//                   "
//                                 >
//                                     Reset
//                                 </button>
//                             )}
//                         </div>
//                     </div>

//                     <TableTeacher
//                         columns={tableColumns}
//                         data={testData}
//                         loading={loading}
//                         page={page}
//                         totalPages={totalPages}
//                         total={total}
//                         onPageChange={handlePageChange}
//                         onEdit={handleEdit}
//                         onView={handleView}
//                         onSchedule={handleSchedule}
//                         onDuplicate={handelDuplicate}
//                         onSetMultiplier={handleMultiplierOpen}
//                         onToggleStatus={handleToggleStatus}
//                         onClickSubscribe={handleSubscriptionModal}
//                         onBasicDetailsUpdated={() => getAssessments(page)}
//                     />

//                     <AssessmentDetailsPopup
//                         open={isModalOpen}
//                         onClose={() => setModalOpen(false)}
//                         data={selectedAssessment}
//                     />

//                     <SchedulePopup
//                         isOpen={isSheduleModalOpen}
//                         data={scheduleData}
//                         onClose={handleScheduleClose}
//                         examId={selectedAssessment}
//                     />
//                 </>
//             )}
//         </RootLayout>
//     );
// }

// export default CreatedTests;

import {
    useState,
    useMemo,
    useEffect,
    useCallback,
} from 'react';

import TableTeacher from '../../../components/TableTeacherV2';

import Button from '../../../components/Button';

import {
    FiPlusCircle,
    FiSearch,
    FiX,
} from 'react-icons/fi';

import {
    fetchAssessments,
    activeInactiveAssessment,
    getAssessmentById,
    getSheduleAssessment,
    cloneAssessment,
} from '../../../api/assessment/assessmentApi';

import {
    fetchInstitutes,
} from '../../../api/institute/instituteApi';

import RootLayout from '../../../components/RootLayout';

import {
    useNavigate,
} from 'react-router-dom';

import {
    toast,
} from 'react-toastify';

import AssessmentDetailsPopup from '../../../components/AssessmentDetailsPopup';

import SchedulePopup from '../../../components/SchedulePopup';

import ErrorComponent from '../../../components/ErrorComponent';

import ModalComponent from '../../../components/Modal';

import {
    getAllSubscriptions,
} from '../../../api/subscriptions/subscriptionApi';

import SubscriptionModal from './SubscriptionModal';

import MultiplierModal from './MultiplierModal';

import CustomSelect from '../../../components/Select';


const PAGE_LIMIT = 20;


function CreatedTests() {
    const navigate = useNavigate();

    const [
        isModalOpen,
        setModalOpen,
    ] = useState(false);

    const [
        isSheduleModalOpen,
        setSheduleModalOpen,
    ] = useState(false);

    const [
        selectedAssessment,
        setSelectedAssessment,
    ] = useState(null);

    const [
        searchTerm,
        setSearchTerm,
    ] = useState('');

    const [
        selectedInstitute,
        setSelectedInstitute,
    ] = useState({
        value: 'All',
        label: 'All Institutes',
    });

    /*
     * Full institute list.
     *
     * This is intentionally independent from testData.
     * Previously the institute dropdown was generated from
     * institutes attached to assessments on the current page,
     * which meant some institutes could be missing.
     */
    const [
        institutes,
        setInstitutes,
    ] = useState([]);

    const [
        institutesLoading,
        setInstitutesLoading,
    ] = useState(false);

    const [
        instituteError,
        setInstituteError,
    ] = useState('');

    const [
        testData,
        setTestData,
    ] = useState([]);

    const [
        loading,
        setLoading,
    ] = useState(true);

    const [
        scheduleData,
        setScheduleData,
    ] = useState({});

    const [
        subscriptionExamsShow,
        setSubscriptionExamsShow,
    ] = useState(false);

    const [
        error,
        setError,
    ] = useState('');

    const [
        subscriptions,
        setSubscriptions,
    ] = useState([]);

    const [
        testSubscriptions,
        setTestSubscriptions,
    ] = useState(null);

    const [
        multiplierTest,
        setMultiplierTest,
    ] = useState(null);

    const [
        page,
        setPage,
    ] = useState(1);

    const [
        totalPages,
        setTotalPages,
    ] = useState(1);

    const [
        total,
        setTotal,
    ] = useState(0);


    const statusMap = {
        0: 'Upcoming',
        1: 'Ongoing',
        2: 'Completed',
        3: 'Expired',
        4: 'Mock Test',
    };


    /*
     * =============================================================
     * FETCH ALL INSTITUTES
     * =============================================================
     *
     * Expected response:
     *
     * {
     *   success: true,
     *   data: {
     *     count: 13,
     *     rows: [...]
     *   }
     * }
     *
     * Fallback response shapes are supported for backward
     * compatibility.
     */
    useEffect(() => {
        let active = true;

        const loadInstitutes = async () => {
            try {
                setInstitutesLoading(true);
                setInstituteError('');

                const response =
                    await fetchInstitutes();

                if (!active) {
                    return;
                }

                let instituteRows = [];

                /*
                 * Current API shape.
                 */
                if (
                    Array.isArray(
                        response?.data?.rows
                    )
                ) {
                    instituteRows =
                        response.data.rows;
                }

                /*
                 * Some apiCall wrappers may wrap the complete
                 * server response inside another `data`.
                 */
                else if (
                    Array.isArray(
                        response?.data?.data?.rows
                    )
                ) {
                    instituteRows =
                        response.data.data.rows;
                }

                /*
                 * Backward-compatible fallbacks.
                 */
                else if (
                    Array.isArray(
                        response?.rows
                    )
                ) {
                    instituteRows =
                        response.rows;
                }

                else if (
                    Array.isArray(
                        response?.data
                    )
                ) {
                    instituteRows =
                        response.data;
                }

                else if (
                    Array.isArray(response)
                ) {
                    instituteRows =
                        response;
                }

                setInstitutes(
                    instituteRows
                );
            } catch (err) {
                if (!active) {
                    return;
                }

                console.error(
                    'Error fetching institutes:',
                    err
                );

                /*
                 * Institute fetching failing should not prevent
                 * the assessment table from loading.
                 */
                setInstitutes([]);

                setInstituteError(
                    err?.message ||
                    'Unable to load institutes.'
                );
            } finally {
                if (active) {
                    setInstitutesLoading(
                        false
                    );
                }
            }
        };

        loadInstitutes();

        return () => {
            active = false;
        };
    }, []);


    /*
     * =============================================================
     * ASSESSMENTS
     * =============================================================
     */
    const getAssessments = useCallback(
        async (
            targetPage = page
        ) => {
            setLoading(true);
            setError('');

            try {
                const params = {
                    page: targetPage,
                    limit: PAGE_LIMIT,
                };

                if (
                    searchTerm.trim()
                ) {
                    params.name =
                        searchTerm.trim();
                }

                if (
                    selectedInstitute?.value &&
                    selectedInstitute.value !==
                    'All'
                ) {
                    /*
                     * child_institute_id from fetchInstitutes()
                     * is sent exactly as institute_id, preserving
                     * the existing assessment API contract.
                     */
                    params.institute_id =
                        selectedInstitute.value;
                }

                const [
                    assessmentsResponse,
                    subscriptionsResponse,
                ] = await Promise.all([
                    fetchAssessments(
                        params
                    ),
                    getAllSubscriptions(),
                ]);

                if (
                    Array.isArray(
                        assessmentsResponse?.data
                    )
                ) {
                    const updatedData =
                        assessmentsResponse.data.map(
                            test => ({
                                ...test,

                                status:
                                    statusMap[
                                    test.status
                                    ] ||
                                    test.statusLabel ||
                                    'Unknown',

                                duration:
                                    `${test.duration} minutes`,

                                subscription_name:
                                    test.subscriptions
                                        ? test
                                            .subscriptions[
                                            0
                                        ]?.name
                                        : 'Not linked yet',
                            })
                        );

                    setTestData(
                        updatedData
                    );

                    setSubscriptions(
                        subscriptionsResponse
                            ?.data ||
                        []
                    );

                    const pagination =
                        assessmentsResponse.pagination ||
                        {};

                    setTotal(
                        pagination.total ||
                        assessmentsResponse.total ||
                        updatedData.length
                    );

                    setTotalPages(
                        pagination.totalPages ||
                        assessmentsResponse.totalPages ||
                        1
                    );
                } else {
                    /*
                     * Preserve a clean empty state if the API
                     * succeeds without the expected array.
                     */
                    setTestData([]);

                    setSubscriptions(
                        subscriptionsResponse
                            ?.data ||
                        []
                    );

                    setTotal(0);
                    setTotalPages(1);
                }
            } catch (err) {
                console.error(
                    'Error fetching assessments:',
                    err
                );

                setError(
                    err?.message ||
                    'Unable to load assessments.'
                );
            } finally {
                setLoading(false);
            }
        },
        [
            page,
            searchTerm,
            selectedInstitute,
        ]
    );


    useEffect(() => {
        getAssessments(page);
    }, [
        page,
        searchTerm,
        selectedInstitute,
        getAssessments,
    ]);


    const handleSearchChange = e => {
        setSearchTerm(
            e.target.value
        );

        setPage(1);
    };


    const handleClearSearch = () => {
        setSearchTerm('');
        setPage(1);
    };


    const handleInstituteChange =
        option => {
            setSelectedInstitute(
                option || {
                    value: 'All',
                    label:
                        'All Institutes',
                }
            );

            setPage(1);
        };


    const handlePageChange =
        newPage => {
            if (
                newPage < 1 ||
                newPage > totalPages
            ) {
                return;
            }

            setPage(newPage);
        };


    const tableColumns = [
        {
            key: 'name',
            label: 'Name',
        },
        {
            key: 'total_marks',
            label: 'Total Marks',
        },
        {
            key: 'duration',
            label: 'Duration',
        },
        {
            key: 'enrolled_students_no',
            label: 'Enrolled',
        },
        {
            key: 'status',
            label: 'Status',
        },
        {
            key: 'subscription_name',
            label: 'Subscription',
        },
        {
            key:
                'inactive_question_count',
            label:
                'Inactive Questions',
        },
    ];


    /*
     * =============================================================
     * INSTITUTE DROPDOWN OPTIONS
     * =============================================================
     *
     * IMPORTANT:
     *
     * These are now generated from fetchInstitutes(), NOT from
     * testData.
     */
    const instituteOptions =
        useMemo(() => {
            const institutesMap =
                new Map();

            institutes.forEach(
                institute => {
                    const id =
                        institute
                            ?.child_institute_id;

                    const name =
                        String(
                            institute?.name ||
                            ''
                        ).trim();

                    if (
                        id === null ||
                        id === undefined ||
                        id === '' ||
                        !name
                    ) {
                        return;
                    }

                    /*
                     * Map automatically prevents duplicate
                     * child institute IDs.
                     */
                    institutesMap.set(
                        String(id),
                        name
                    );
                }
            );

            const options =
                Array.from(
                    institutesMap.entries()
                )
                    .map(
                        ([
                            id,
                            name,
                        ]) => ({
                            /*
                             * Keep numeric IDs numeric where possible
                             * because the existing API accepted IDs
                             * directly.
                             */
                            value:
                                Number.isNaN(
                                    Number(id)
                                )
                                    ? id
                                    : Number(id),

                            label:
                                name,
                        })
                    )
                    .sort(
                        (
                            first,
                            second
                        ) =>
                            first.label.localeCompare(
                                second.label,
                                undefined,
                                {
                                    sensitivity:
                                        'base',
                                }
                            )
                    );

            return [
                {
                    value: 'All',
                    label:
                        'All Institutes',
                },
                ...options,
            ];
        }, [institutes]);


    const isFiltered =
        searchTerm.trim() !== '' ||
        selectedInstitute?.value !==
        'All';


    const handleReset = () => {
        setSearchTerm('');

        setSelectedInstitute({
            value: 'All',
            label:
                'All Institutes',
        });

        setPage(1);
    };


    const handleEdit = test =>
        navigate(
            `/admin/edit-test/${test.test_id}`
        );


    const handleView =
        async test => {
            try {
                const response =
                    await getAssessmentById(
                        test.test_id
                    );

                if (
                    response?.success
                ) {
                    setSelectedAssessment(
                        response.data[0]
                    );

                    setModalOpen(true);
                } else {
                    toast.error(
                        'Failed to fetch assessment details!'
                    );
                }
            } catch (err) {
                console.error(
                    'Error fetching assessment details:',
                    err
                );

                toast.error(
                    'Error fetching assessment details!'
                );
            }
        };


    /*
     * Basic Details (name + closing date/time) is fully owned
     * by TableTeacher now — it fetches, renders the modal with
     * the timezone-safe date-time picker, and saves internally.
     *
     * No onBasicDetails prop is passed below, so TableTeacher's
     * own handler runs instead of short-circuiting out to this
     * component.
     */
    const handleSchedule =
        async test => {
            try {
                const response =
                    await getSheduleAssessment(
                        test.test_id
                    );

                if (
                    response?.success
                ) {
                    setScheduleData(
                        response.data
                    );

                    setSelectedAssessment(
                        test.test_id
                    );

                    setSheduleModalOpen(
                        true
                    );
                } else {
                    toast.error(
                        'Failed to fetch schedule details!!!'
                    );
                }
            } catch (err) {
                console.error(
                    'Error fetching schedule details:',
                    err
                );

                toast.error(
                    err?.message ||
                    'Error fetching schedule details!'
                );
            }
        };


    const handelDuplicate =
        async test => {
            const toastId =
                toast.loading(
                    'Duplicating Assessment...'
                );

            try {
                const response =
                    await cloneAssessment(
                        test.test_id
                    );

                if (
                    response?.success
                ) {
                    toast.update(
                        toastId,
                        {
                            render:
                                'Assessment duplicated successfully!',

                            type:
                                'success',

                            isLoading:
                                false,

                            autoClose:
                                3000,

                            closeOnClick:
                                true,

                            draggable:
                                true,
                        }
                    );

                    await getAssessments(
                        page
                    );

                    navigate(
                        `/admin/edit-test/${response.data
                            ?.test_id
                            ? response
                                .data
                                .test_id
                            : ''
                        }`
                    );
                } else {
                    console.log(
                        response
                    );

                    toast.update(
                        toastId,
                        {
                            render:
                                response ||
                                'Failed to duplicate Assessment!',

                            type:
                                'error',

                            isLoading:
                                false,

                            autoClose:
                                3000,

                            closeOnClick:
                                true,

                            draggable:
                                true,
                        }
                    );
                }
            } catch (err) {
                console.error(
                    'Error duplicating Assessment:',
                    err
                );

                toast.update(
                    toastId,
                    {
                        render:
                            err?.message ||
                            'Failed to duplicate Assessment!',

                        type:
                            'error',

                        isLoading:
                            false,

                        autoClose:
                            3000,

                        closeOnClick:
                            true,

                        draggable:
                            true,
                    }
                );
            }
        };


    const handleSubscriptionModal =
        test => {
            const includedInPersonalSubscription =
                test.institutes?.some(
                    institute =>
                        institute
                            .is_personal_subscription
                );

            if (
                !includedInPersonalSubscription
            ) {
                toast.error(
                    'This exam is not included in personal subscription'
                );

                return;
            }

            setSubscriptionExamsShow(
                true
            );

            setTestSubscriptions(
                test
            );
        };


    const handleMultiplierOpen =
        test =>
            setMultiplierTest(
                test
            );


    const handleMultiplierClose =
        () =>
            setMultiplierTest(
                null
            );


    function handleSubscriptionModalClose(
        refetch = false
    ) {
        setSubscriptionExamsShow(
            false
        );

        if (refetch) {
            getAssessments(
                page
            );
        }
    }


    function handleMultiplierModalClose(
        refetch = false
    ) {
        setMultiplierTest(
            null
        );

        if (refetch) {
            getAssessments(
                page
            );
        }
    }


    function handleScheduleClose(
        refetch = false
    ) {
        setSheduleModalOpen(
            false
        );

        if (refetch) {
            getAssessments(
                page
            );
        }
    }


    const handleToggleStatus =
        async (
            item,
            isActive
        ) => {
            const toastId =
                toast.loading(
                    `${isActive
                        ? 'Activating'
                        : 'Deactivating'
                    } test...`
                );

            try {
                const response =
                    await activeInactiveAssessment(
                        {
                            test_id:
                                item.test_id,

                            isActive:
                                isActive
                                    ? 1
                                    : 0,
                        }
                    );

                if (
                    response?.success
                ) {
                    toast.update(
                        toastId,
                        {
                            render:
                                `Test ${isActive
                                    ? 'activated'
                                    : 'deactivated'
                                } successfully!`,

                            type:
                                'success',

                            isLoading:
                                false,

                            autoClose:
                                3000,

                            closeOnClick:
                                true,

                            draggable:
                                true,
                        }
                    );

                    getAssessments(
                        page
                    );
                } else {
                    toast.update(
                        toastId,
                        {
                            render:
                                `Failed to ${isActive
                                    ? 'activate'
                                    : 'deactivate'
                                } Assessment!`,

                            type:
                                'error',

                            isLoading:
                                false,

                            autoClose:
                                3000,

                            closeOnClick:
                                true,

                            draggable:
                                true,
                        }
                    );
                }
            } catch (err) {
                toast.update(
                    toastId,
                    {
                        render:
                            `Failed to ${isActive
                                ? 'activate'
                                : 'deactivate'
                            } Assessment!`,

                        type:
                            'error',

                        isLoading:
                            false,

                        autoClose:
                            3000,

                        closeOnClick:
                            true,

                        draggable:
                            true,
                    }
                );
            }
        };


    return (
        <RootLayout title="All Assessment">
            {error ? (
                <ErrorComponent
                    message={
                        error
                    }
                />
            ) : (
                <>
                    <ModalComponent
                        isOpen={
                            subscriptionExamsShow
                        }
                        onClose={() =>
                            setSubscriptionExamsShow(
                                false
                            )
                        }
                    >
                        <SubscriptionModal
                            test={
                                testSubscriptions
                            }
                            subscriptions={
                                subscriptions
                            }
                            onClose={
                                handleSubscriptionModalClose
                            }
                        />
                    </ModalComponent>

                    <ModalComponent
                        isOpen={
                            !!multiplierTest
                        }
                        onClose={
                            handleMultiplierClose
                        }
                    >
                        {multiplierTest && (
                            <MultiplierModal
                                test={
                                    multiplierTest
                                }
                                onClose={
                                    handleMultiplierModalClose
                                }
                            />
                        )}
                    </ModalComponent>

                    <div className="mb-5 flex flex-col gap-3">
                        <div className="flex items-center justify-between">
                            <Button
                                type="button"
                                label="Add Assessment"
                                variant="secondary"
                                icon={
                                    <FiPlusCircle
                                        size={
                                            20
                                        }
                                    />
                                }
                                className="c-add-teacher-btn"
                                onClick={() =>
                                    navigate(
                                        '/admin/create-test'
                                    )
                                }
                            />

                            {!loading && (
                                <span className="text-sm text-gray-500">
                                    Showing{' '}
                                    <span className="font-semibold text-gray-700">
                                        {
                                            testData.length
                                        }
                                    </span>{' '}
                                    of{' '}
                                    <span className="font-semibold text-gray-700">
                                        {
                                            total
                                        }
                                    </span>{' '}
                                    assessments
                                </span>
                            )}
                        </div>

                        <div className="flex flex-wrap items-center gap-3">
                            <div className="relative w-full max-w-[280px]">
                                <FiSearch
                                    size={
                                        16
                                    }
                                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                                />

                                <input
                                    type="text"
                                    placeholder="Search assessment name..."
                                    value={
                                        searchTerm
                                    }
                                    onChange={
                                        handleSearchChange
                                    }
                                    className="
                                        h-[40px] w-full rounded-md border border-[#D5D7DA] bg-white
                                        pl-9 pr-9 text-sm text-gray-900 placeholder:text-gray-400
                                        outline-none transition-all duration-150
                                        hover:border-gray-400
                                        focus:border-blue-500 focus:ring-2 focus:ring-blue-100
                                    "
                                    style={{
                                        backgroundImage:
                                            'none',
                                    }}
                                />

                                {searchTerm && (
                                    <button
                                        type="button"
                                        onClick={
                                            handleClearSearch
                                        }
                                        className="
                                            absolute right-2.5 top-1/2 -translate-y-1/2
                                            text-gray-400 transition-colors
                                            hover:text-gray-700
                                        "
                                    >
                                        <FiX
                                            size={
                                                16
                                            }
                                        />
                                    </button>
                                )}
                            </div>

                            <div className="w-[190px]">
                                <CustomSelect
                                    data={
                                        instituteOptions
                                    }
                                    config={{
                                        key:
                                            'value',
                                        label:
                                            'label',
                                    }}
                                    value={
                                        selectedInstitute
                                    }
                                    onSelect={
                                        handleInstituteChange
                                    }
                                    size="small"
                                    disabled={
                                        institutesLoading
                                    }
                                />
                            </div>

                            {institutesLoading && (
                                <span className="text-xs text-gray-400">
                                    Loading
                                    institutes...
                                </span>
                            )}

                            {!institutesLoading &&
                                instituteError && (
                                    <span
                                        className="max-w-[240px] truncate text-xs text-amber-600"
                                        title={
                                            instituteError
                                        }
                                    >
                                        Institute
                                        list
                                        unavailable
                                    </span>
                                )}

                            {isFiltered && (
                                <button
                                    type="button"
                                    onClick={
                                        handleReset
                                    }
                                    className="
                                        flex h-[40px] items-center gap-1.5 rounded-md
                                        border border-gray-300 bg-white px-3 text-sm text-gray-600
                                        transition-colors duration-150
                                        hover:bg-gray-50 hover:text-gray-800
                                    "
                                >
                                    Reset
                                </button>
                            )}
                        </div>
                    </div>

                    <TableTeacher
                        columns={
                            tableColumns
                        }
                        data={
                            testData
                        }
                        loading={
                            loading
                        }
                        page={
                            page
                        }
                        totalPages={
                            totalPages
                        }
                        total={
                            total
                        }
                        onPageChange={
                            handlePageChange
                        }
                        onEdit={
                            handleEdit
                        }
                        onView={
                            handleView
                        }
                        onSchedule={
                            handleSchedule
                        }
                        onDuplicate={
                            handelDuplicate
                        }
                        onSetMultiplier={
                            handleMultiplierOpen
                        }
                        onToggleStatus={
                            handleToggleStatus
                        }
                        onClickSubscribe={
                            handleSubscriptionModal
                        }
                        onBasicDetailsUpdated={() =>
                            getAssessments(
                                page
                            )
                        }
                    />

                    <AssessmentDetailsPopup
                        open={
                            isModalOpen
                        }
                        onClose={() =>
                            setModalOpen(
                                false
                            )
                        }
                        data={
                            selectedAssessment
                        }
                    />

                    <SchedulePopup
                        isOpen={
                            isSheduleModalOpen
                        }
                        data={
                            scheduleData
                        }
                        onClose={
                            handleScheduleClose
                        }
                        examId={
                            selectedAssessment
                        }
                    />
                </>
            )}
        </RootLayout>
    );
}


export default CreatedTests;