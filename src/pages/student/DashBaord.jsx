import { useState } from 'react'
import Card from '../../components/Card'
import teacherIcon from '../../assets/teacher-icon.png'
import studentIcon from '../../assets/student-icon.png'
import cardImage from '../../assets/card-img.png'
import { useDispatch, useSelector } from 'react-redux';
import { setToken } from '../../redux/reducer/userReducer'
import ConfirmationModal from '../../components/ConfirmationModal';
import { toast } from 'react-toastify'
import SwiperCarousel from '../../components/SwiperCarousel'
import RootLayout from '../../components/RootLayout';

function StudentDashboard() {
    const dispatch = useDispatch();
    const { userData, userToken } = useSelector((state) => state.auth);
    const { institutes, selectedInstituteId } = userData || {};
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [instituteId, setInstituteId] = useState(null);

    const selectedInstitute = institutes?.find(
        (institute) => institute.child_institute_id === selectedInstituteId
    );
    const selectedInstituteName = selectedInstitute?.name || "No Institute Selected";

    const handleInstituteConfirm = () => {
        setShowConfirmModal(false);

        dispatch(
            setToken({
                accessToken: userToken,
                userRole: userData?.role?.toString() || null,
                userData: {
                    ...userData,
                    selectedInstituteId: instituteId
                },
            })
        );

        toast.success("Institute switched successfully!");
    };


    const handelSwitchButton = (instituteId) => {
        setShowConfirmModal(true);
        setInstituteId(instituteId);
    }
    return (
        <RootLayout title="Dashboard">
            <div className='c-welcome-banner flex items-center'>
                <div className='w-1/2'>
                    <h2>Welcome Back, Check Your Progress</h2>
                    <p><strong>{selectedInstituteName}</strong></p>
                </div>
                <div className='w-1/2 text-end'>
                    <p>Updated Recently on {new Date().toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric'
                    })}</p>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-x-8">
                <div className='c-default-white-box-area'>
                    <div className='c-default-white-box-area__header'>
                        <h3>Insights</h3>
                    </div>
                    <div className='c-default-white-box-area__body'>
                        <ul className='c-attendence-sec'>
                            <li>Tests <span>28</span></li>
                            <li>Upcoming Test <span>01</span></li>
                            <li>Test Result Awaited <span>01</span></li>
                        </ul>
                    </div>

                </div>
                <div className='c-counts-area flex gap-x-8'>
                    <div className='w-1/2'>
                        <div className='c-default-white-box-area'>
                            <div className='c-single-count-sec relative'>
                                {/* <span className='c-single-count-sec__percentage'>1.2%</span> */}
                                <div className='flex items-center c-border-area'>
                                    <figure><img src={teacherIcon} alt='image' /></figure>
                                    <div>
                                        <h5 className='c-total-number'>28+</h5>
                                        <p>Total Test Attended</p>
                                    </div>
                                </div>
                                <div className='flex items-center justify-between c-active-inactive-count'>
                                    <h6>Highest : <span>70</span></h6>
                                    <h6>Average : <span>50</span></h6>
                                </div>

                            </div>
                        </div>
                    </div>

                    <div className='w-1/2'>
                        <div className='c-default-white-box-area'>
                            <div className='c-single-count-sec relative'>
                                {/* <span className='c-single-count-sec__percentage'>1.2%</span> */}
                                <div className='flex items-center c-border-area'>
                                    <figure><img src={studentIcon} alt='image' /></figure>
                                    <div>
                                        <h5 className='c-total-number'>01</h5>
                                        <p>Upcoming Tests</p>
                                    </div>
                                </div>
                                <div className='flex items-center justify-between c-active-inactive-count'>
                                    <h6>Registered : <span>29</span></h6>
                                    <h6>Not Registred : <span>02</span></h6>
                                </div>

                            </div>
                        </div>
                    </div>

                </div>
            </div>
            <div className='c-teacher-panel'>
                <h2 className='c-page-heading'>Associations</h2>
                {institutes?.length > 0 && (
                    <SwiperCarousel
                        items={institutes}
                        slidesPerView={4} // Adjust per your layout
                        renderItem={(institute, index) => (
                            <Card
                                key={index}
                                image={cardImage}
                                name={institute.name}
                                status={false}
                                buttonLabel={
                                    institute.child_institute_id === selectedInstituteId
                                        ? "Selected"
                                        : "Switch"
                                }
                                buttonDisabled={institute.child_institute_id === selectedInstituteId}
                                onViewDetails={() => handelSwitchButton(institute.child_institute_id)}
                                className="d-block"
                            />
                        )}
                    />
                )}
            </div>
            <ConfirmationModal
                isOpen={showConfirmModal}
                title="Switch Institute"
                message="Are you sure you want to switch to this institute?"
                onConfirm={handleInstituteConfirm}
                onCancel={() => setShowConfirmModal(false)}
            />
        </RootLayout>
    );
}

export default StudentDashboard