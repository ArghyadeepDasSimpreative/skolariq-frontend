import React from 'react'
import Card from '../../components/Card'
import teacherIcon from '../../assets/teacher-icon.png'
import studentIcon from '../../assets/student-icon.png'
import teacherImage from '../../assets/teacher.png'
import { useSelector } from 'react-redux';
import RootLayout from '../../components/RootLayout';

function Dashboard() {
    const { userData } = useSelector((state) => state.auth);
    return (
        <RootLayout title="Dashboard">
            <div className='c-welcome-banner flex items-center'>
                <div className='w-1/2'>
                    <h2>
                        Welcome Back, {userData?.first_name || 'No'} {userData?.last_name || 'Name'}
                    </h2>
                    <p>Oversee the entire institution, manage users, and maintain academic operations effortlessly.</p>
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
                            <li>Upcoming Tests <span>20</span></li>
                            <li>Completed Tests <span>08</span></li>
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
                                        <h5 className='c-total-number'>250</h5>
                                        <p>Total Teachers</p>
                                    </div>
                                </div>
                                <div className='flex items-center justify-between c-active-inactive-count'>
                                    <h6>Active : <span>240</span></h6>
                                    <h6>Inactive : <span>10</span></h6>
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
                                        <h5 className='c-total-number'>445</h5>
                                        <p>Total Students</p>
                                    </div>
                                </div>
                                <div className='flex items-center justify-between c-active-inactive-count'>
                                    <h6>Active : <span>400</span></h6>
                                    <h6>Inactive : <span>45</span></h6>
                                </div>

                            </div>
                        </div>
                    </div>

                </div>
            </div>

            <div className='c-teacher-panel'>
                <h2 className='c-page-heading'>Teachers</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    <Card
                        role="teacher"
                        image={teacherImage}
                        name="Jason Price"
                        subject="Physics"
                        email="example@email.com"
                        phone="+9876543210"
                        status="Active"
                    />
                    <Card
                        role="teacher"
                        image={teacherImage}
                        name="Jason Price"
                        subject="Physics"
                        email="example@email.com"
                        phone="+9876543210"
                        status="Active"
                    />
                    <Card
                        role="teacher"
                        image={teacherImage}
                        name="Jason Price"
                        subject="Physics"
                        email="example@email.com"
                        phone="+9876543210"
                        status="Active"
                    />
                    <Card
                        role="teacher"
                        image={teacherImage}
                        name="Jason Price"
                        subject="Physics"
                        email="example@email.com"
                        phone="+9876543210"
                        status="Active"
                    />
                </div>
            </div>

            <div className='c-teacher-panel'>
                <h2 className='c-page-heading'>Students</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    <Card
                        role="teacher"
                        image={teacherImage}
                        name="Jason Price"
                        email="example@email.com"
                        phone="+9876543210"
                        status="Active"
                    />
                    <Card
                        role="teacher"
                        image={teacherImage}
                        name="Jason Price"
                        email="example@email.com"
                        phone="+9876543210"
                        status="Active"
                    />
                    <Card
                        role="teacher"
                        image={teacherImage}
                        name="Jason Price"
                        email="example@email.com"
                        phone="+9876543210"
                        status="Active"
                    />
                    <Card
                        role="teacher"
                        image={teacherImage}
                        name="Jason Price"
                        email="example@email.com"
                        phone="+9876543210"
                        status="Active"
                    />
                </div>
            </div>
        </RootLayout>
    );
}

export default Dashboard