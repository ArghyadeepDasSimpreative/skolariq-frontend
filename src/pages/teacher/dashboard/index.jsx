import RootLayout from "../../../components/RootLayout";
import calenderPersonImage from "../../../assets/calender-person-image.png";
import calenderClockImage from "../../../assets/calender-clock-image.png";
import { useDispatch, useSelector } from "react-redux";
import Card from "../../../components/Card";
import SwiperCarousel from "../../../components/SwiperCarousel";
import cardImage from "../../../assets/college_image.png";
import ConfirmationModal from "../../../components/ConfirmationModal";
import { setToken } from "../../../redux/reducer/userReducer";
import { useEffect, useState } from "react";

const TeacherDashboard = () => {
    const dispatch = useDispatch();
    const { userData, userToken } = useSelector((state) => state.auth);
    const { institutes, selectedInstituteId } = userData || {};
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [instituteId, setInstituteId] = useState(null);
    const [currentInstituteName, setCurrentInstituteName] = useState("");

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
        getSelectedInstituteName(instituteId);
    }

    const insightsData = [
        {
            title: "Tests",
            count: 10
        },
        {
            title: "Upcoming Test",
            count: 5,
        },
        {
            title: "Test Result Awaited",
            count: 2,
        }
    ]

    function getSelectedInstituteName(instituteId) {
        const instituteFound = institutes?.find(
            (institute) => institute.child_institute_id === instituteId
        );
        setCurrentInstituteName( instituteFound ? instituteFound.name : "No Institute Selected");
    }

    useEffect(() => {
    getSelectedInstituteName(selectedInstituteId);
    }, [selectedInstituteId]);

    return (<RootLayout title={"Dashboard"}>
        <div className="flex flex-col gap-4">
            <div className="flex flex-col justify-start gap-1.5">
                <p className="text-[#0E529F] font-bold text-2xl mb-0 pb-0">Welcome Back, Check Your Progress</p>
                <p className="mt-0 mb-1">{currentInstituteName}</p>
            </div>
            <div className="flex flex-row flex-wrap gap-30" >
                <div className="bg-white shadow-md rounded-[20px] flex-1 min-w-[250px] min-h-[100px] flex flex-col gap-4 py-4" style={{ boxShadow: "rgba(50, 50, 93, 0.25) 0px 6px 12px -2px, rgba(0, 0, 0, 0.3) 0px 3px 7px -3px" }}>
                    <div className="border-b py-2 border-[#AFAFAF] px-6 text-black font-semibold text-xl">Insights</div>
                    {
                        insightsData.map((data, index) => (
                            <div className="bg-[#F3F8FF] p-3 w-auto flex justify-between items-center rounded-xl mx-4 text-sm">
                                <span className="text-[#8F8F8F]">{data.title}</span>
                                <span className="text-2xl font-bold text-[#0E529F]">{data.count}</span>
                            </div>
                        ))
                    }
                </div>
                <div className="flex flex-col gap-8" >
                    <div className="flex flex-col min-w-[150px] rounded-lg" style={{ boxShadow: "rgba(50, 50, 93, 0.25) 0px 6px 12px -2px, rgba(0, 0, 0, 0.3) 0px 3px 7px -3px" }}>
                        <div className="bg-white rounded-[20px] flex p-3">
                            <img src={calenderPersonImage} alt="calender-person" className="w-12 h-12" />
                            <div className="flex flex-col ml-4">
                                <span className="font-bold text-black text-xl">30+</span>
                                <span className="text-[#8F8F8F] text-sm">Total Test Attended</span>

                            </div>
                        </div>
                        <div className="border-t border-[black] w-full mt-3 flex justify-between px-3 pb-3">
                            <div className="flex justify-between text-[13px] mt-2">
                                <span className="text-[#8F8F8F] mr-1">Highest</span>
                                <span className="text-[black]">75</span>
                            </div>
                            <div className="flex justify-between text-[13px] mt-2">
                                <span className="text-[#8F8F8F] mr-1">Average</span>
                                <span className="text-[black]">55</span>
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-col min-w-[150px] rounded-lg" style={{ boxShadow: "rgba(50, 50, 93, 0.25) 0px 6px 12px -2px, rgba(0, 0, 0, 0.3) 0px 3px 7px -3px" }}>
                        <div className="bg-white rounded-[20px] flex p-3">
                            <img src={calenderClockImage} alt="calender-person" className="w-12 h-12" />
                            <div className="flex flex-col ml-4">
                                <span className="font-bold text-black text-xl">2</span>
                                <span className="text-[#8F8F8F] text-sm">Upcoming Tests</span>

                            </div>
                        </div>
                        <div className="border-t border-[black] w-full mt-3 flex justify-between px-3 pb-3">
                            <div className="flex justify-between text-[10px] mt-2">
                                <span className="text-[#8F8F8F] mr-1">Regsitered</span>
                                <span className="text-[black]">75</span>
                            </div>
                            <div className="flex justify-between text-[10px] mt-2">
                                <span className="text-[#8F8F8F] mr-1">Not Registered</span>
                                <span className="text-[black]">55</span>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
            {/* <div className='c-teacher-panel'>
                <h2 className='text-[#0E529F] font-bold text-2xl mb-0 pb-0'>Associations</h2>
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
                title="Switch Institute "
                message="Are you sure you want to switch to this institute?"
                onConfirm={handleInstituteConfirm}
                onCancel={() => setShowConfirmModal(false)}
            /> */}
        </div>
    </RootLayout>)
}

export default TeacherDashboard;