import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import logo from '../assets/skolar-logo.png';
import signout from '../assets/signout.svg';
import { IoGrid, IoMenu } from 'react-icons/io5';
import { FaGraduationCap, FaGears } from 'react-icons/fa6';
import { PiStudentBold } from "react-icons/pi";
import { BsDatabaseFill } from "react-icons/bs";
import { TbReport } from "react-icons/tb";
import { BiSolidInstitution } from "react-icons/bi";
import { GrUserExpert } from "react-icons/gr";
import { RiNodeTree } from "react-icons/ri";
import Button from './Button';
import { useSelector, useDispatch } from 'react-redux';
import { clearToken } from '../redux/reducer/userReducer';
import { IoMdCode } from "react-icons/io";
import { FaStream } from "react-icons/fa";
import { BiBrain } from "react-icons/bi";
import { MdRecordVoiceOver } from "react-icons/md";
import { IoChatbubbleEllipsesSharp } from "react-icons/io5";
import { BsUiChecksGrid } from 'react-icons/bs';
import { RiFilePaperLine } from "react-icons/ri";


function MenuSidebar({ isCollapsed, setIsCollapsed }) {
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  // const [isCollapsed, setIsCollapsed] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { role } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(clearToken());
    localStorage.removeItem("userToken");
    localStorage.removeItem("role");
    navigate("/login");
  };

  const toggleSettingsMenu = () => {
    setIsSettingsOpen(!isSettingsOpen);
  };

  const linkClasses = (path) =>
    `flex items-center gap-2 px-4 py-2 rounded-md transition-all duration-200
     ${location.pathname.includes(path)
      ? 'bg-[#0E38D8] text-white font-semibold'
      : 'text-gray-800 hover:bg-gray-100 dark:hover:bg-gray-800'}`;

  return (
    <aside
      className={`fixed top-0 left-0 h-screen z-50 bg-white shadow-lg overflow-y-auto transition-all duration-300 flex flex-col justify-between
        ${isCollapsed ? 'w-20' : 'w-64'}
      `}
    >
      {/* Logo and Toggle Button */}
      <div className="flex items-center justify-between px-4 py-4 border-b border-gray-200">
        {!isCollapsed && (
          <div className="mr-2">
            {/* <label className="text-xs text-gray-500">Maintain By</label> */}
            <img src={logo} alt="logo" className="h-11 mb-1" />
          </div>
        )}
        <button onClick={() => setIsCollapsed(!isCollapsed)} className="text-xl p-1 hover:bg-gray-200 rounded cursor-pointer">
          <IoMenu />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-2">
        <ul className="space-y-1 text-sm text-gray-800">
          <li>
            {
              role == "1" ? (
                <Link to="/student/assessments-center" className={linkClasses('/student/assessments-center')}>
                  <RiFilePaperLine />
                  {!isCollapsed && <span>Assessments Center</span>}
                </Link>
              ) : null
            }
            <Link
              to={
                role === "0" ? "/admin/dashboard" :
                  role === "1" ? "/student/dashboard" :
                    role === "2" ? "/teacher/dashboard" :
                      role === "3" ? "/institute-admin/dashboard" :
                        "/"
              }
              className={linkClasses('/dashboard')}
            >
              <IoGrid />
              {!isCollapsed && <span>Dashboard</span>}
            </Link>
          </li>

          {role === "0" && (
            <>
              <li><Link to="/admin/institutions" className={linkClasses('/admin/institutions')}><BiSolidInstitution /> {!isCollapsed && <span>Institutions</span>}</Link></li>

              <li><Link to="/admin/expertise" className={linkClasses('/admin/expertise')}><GrUserExpert /> {!isCollapsed && <span>Expertise</span>}</Link></li>
              <li><Link to="/admin/teachers" className={linkClasses('/admin/teachers')}><FaGraduationCap /> {!isCollapsed && <span>Teachers</span>}</Link></li>
              <li><Link to="/admin/students" className={linkClasses('/admin/students')}><PiStudentBold /> {!isCollapsed && <span>Students</span>}</Link></li>

              <li>
                <Link to="/admin/interviews" className={linkClasses('/admin/interviews')}>
                  <MdRecordVoiceOver />
                  {!isCollapsed && <span>AI Interviews</span>}
                </Link>
              </li>


              {/* <li><Link to="/admin/streams" className={linkClasses('/admin/streams')}><FaStream /> {!isCollapsed && <span>Streams</span>}</Link></li> */}
              <li><Link to="/admin/courses" className={linkClasses('/admin/courses')}><FaStream /> {!isCollapsed && <span>Courses</span>}</Link></li>
              <li><Link to="/admin/level-management" className={linkClasses('/admin/level-management')}><RiNodeTree /> {!isCollapsed && <span>Levels</span>}</Link></li>
              {/* <li><Link to="/admin/languages" className={linkClasses('/admin/languages')}><FaLaptopCode /> {!isCollapsed && <span>Languages</span>}</Link></li> */}
              <li><Link to="/admin/all-tests" className={linkClasses('/admin/all-tests')}><FaGears /> {!isCollapsed && <span>Assessments</span>}</Link></li>
              <li><Link to="/admin/questions" className={linkClasses('/admin/questions')}><BsDatabaseFill /> {!isCollapsed && <span>Question Bank</span>}</Link></li>
              <li>
                <Link
                  to="/admin/rules"
                  className={linkClasses('/admin/rules')}
                >
                  <BsUiChecksGrid />
                  {!isCollapsed && <span>Selection Rules</span>}
                </Link>
              </li>
              <li><Link to="/admin/challenges" className={linkClasses('/admin/challenges')}><IoMdCode /> {!isCollapsed && <span>Coding Challenges</span>}</Link></li>
              <li><Link to="/admin/psychometric-questions" className={linkClasses('/admin/psychometric-questions')}><BiBrain /> {!isCollapsed && <span>Psychometric Questions</span>}</Link></li>
              <li><Link to="/admin/results" className={linkClasses('/admin/results')}><TbReport /> {!isCollapsed && <span>Reports</span>}</Link></li>

              {/* Settings Dropdown */}
              <li onClick={toggleSettingsMenu} className="cursor-pointer select-none">
                <div className={linkClasses('/admin/settings') + ' justify-between'}>
                  <div className="flex items-center gap-2">
                    <FaGears />
                    {!isCollapsed && <span>Settings</span>}
                  </div>
                  {!isCollapsed && (
                    <svg className={`w-4 h-4 transition-transform ${isSettingsOpen ? 'rotate-90' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  )}
                </div>

                {/* Dropdown */}
                {!isCollapsed && (
                  <ul className={`${isSettingsOpen ? 'block' : 'hidden'} pl-8 mt-1 space-y-1 text-sm`}>
                    <li>
                      <Link to="/admin/settings" className={`block py-1 hover:underline ${location.pathname === '/admin/settings' ? 'text-blue-600 font-medium' : ''}`}>General Settings</Link>
                    </li>
                    <li>
                      <Link to="/admin/settings/manage-rules" className={`block py-1 hover:underline ${location.pathname === '/admin/settings/manage-rules' ? 'text-blue-600 font-medium' : ''}`}>Manage Rules</Link>
                    </li>
                  </ul>
                )}
              </li>
            </>
          )}

          {role === "2" && (
            <>
              <li><Link to="/teacher/all-tests" className={linkClasses('/teacher/all-tests')}><FaGears /> {!isCollapsed && <span>My Assessments</span>}</Link></li>
              <li><Link to="/teacher/questions" className={linkClasses('/teacher/questions')}><TbReport /> {!isCollapsed && <span>Question Bank</span>}</Link></li>
              <li><Link to="/teacher/challenges" className={linkClasses('/teacher/challenges')}><IoMdCode /> {!isCollapsed && <span>Challenges</span>}</Link></li>
              <li><Link to="/teacher/psychometric-questions" className={linkClasses('/teacher/psychometric-questions')}><BiBrain /> {!isCollapsed && <span>Psychometric Questions</span>}</Link></li>
            </>
          )}

          {role === "1" && (
            <>


              <li>
                <div className="flex items-center gap-2 px-4 py-2 rounded-md text-gray-400 cursor-not-allowed">
                  <TbReport />
                  {!isCollapsed && (
                    <div className="flex flex-col leading-tight">
                      <span>Practice Test</span>
                      <span className="text-xs text-gray-400">(coming soon)</span>
                    </div>
                  )}
                </div>
              </li>

              <li>
                <div className="flex items-center gap-2 px-4 py-2 rounded-md text-gray-400 cursor-not-allowed">
                  <TbReport />
                  {!isCollapsed && (
                    <div className="flex flex-col leading-tight">
                      <span>Practice Coding</span>
                      <span className="text-xs text-gray-400">(coming soon)</span>
                    </div>
                  )}
                </div>
              </li>

              <li>
                <Link
                  to="/student/ai-interviews"
                  className={linkClasses("/student/ai-interviews")}
                >
                  <MdRecordVoiceOver />
                  {!isCollapsed && (
                    <div className="flex flex-col leading-tight">
                      <span>AI Interviews</span>
                      <span className="text-xs text-gray-400">(coming soon)</span>
                    </div>
                  )}
                </Link>
              </li>
            </>
          )}

          {role === "3" && (
            <>
              <li><Link to="/institute-admin/students" className={linkClasses('/institute-admin/students')}><TbReport /> {!isCollapsed && <span>Students</span>}</Link></li>
              <li><Link to="/institute-admin/streams" className={linkClasses('/institute-admin/streams')}><FaStream /> {!isCollapsed && <span>Streams</span>}</Link></li>
            </>
          )}


          {/* <li><Link to="#" className={linkClasses('/help')}><MdOutlineHelp /> {!isCollapsed && <span>Help</span>}</Link></li> */}
          <li>
            <Link
              to={
                role === "0" ? "/admin/contact-us" :
                  role === "1" ? "/student/contact-us" :
                    role === "2" ? "/teacher/contact-us" :
                      role === "3" ? "/institute-admin/contact-us" :
                        "/"
              }
              className={linkClasses('/contact-us')}
            >
              <IoChatbubbleEllipsesSharp />
              {!isCollapsed && <span>Contact Us</span>}
            </Link>
          </li>
        </ul>
      </nav>

      {/* Logout */}
      <div className="p-4">
        {!isCollapsed && (
          <Button
            type="button"
            onClick={handleLogout}
            label="Logout"
            variant="redBtn"
            icon={<img src={signout} alt="signout" />}
            className="c-btn-red w-full"
          />
        )}
      </div>
    </aside>
  );
}

export default MenuSidebar;
