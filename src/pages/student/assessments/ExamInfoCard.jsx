import { format } from 'date-fns'
import { FaCalendarAlt } from 'react-icons/fa'
import { MdOutlineCheckCircle } from 'react-icons/md'
import HtmlRenderer from '../../../components/HtmlRenderer';

export default function ExamInfoCard({ examDetails, startTime, endTime }) {
    const examStatus = examDetails?.isActive ? 'Active' : 'Inactive';

    return (
        <div className="border-2 border-gray-300 rounded-xl p-6 bg-white shadow-md w-[60vw] mx-auto">
            {/* Exam Name */}
            <p className="text-center font-semibold text-2xl">{examDetails.name}</p>

            {/* Date Section */}
            <div className="flex justify-center mt-4">
                <div className="bg-blue-500 text-white font-semibold text-lg py-3 px-4 rounded-md inline-flex items-start">
                    <FaCalendarAlt className="mr-4" />
                    <span style={{ lineHeight: 1}}>{format(new Date(startTime), 'dd MMM yyyy, hh:mm a')} - {format(new Date(endTime), 'dd MMM yyyy, hh:mm a')}</span>
                </div>
            </div>

            {/* Status Section */}
            <div className="flex justify-center mt-4">
                <div className="flex items-center space-x-2">
                    <MdOutlineCheckCircle className="text-green-600 text-2xl" />
                    <span className="text-green-600 font-medium text-lg">{examStatus}</span>
                </div>
            </div>
            <div className='flex justify-center items-center gap-4 mt-4'> 
                <div className='flex items-center gap-2 bg-slate-200 border-md px-2 py-1 rounded-md'>
                {parseInt(examDetails.test_question_bank[0].test_questions[0].duration)} minutes
                </div>
                <div className='bg-orange-500 text-white px-2 py-1 rounded-md'>{parseInt(examDetails.test_question_bank[0].test_questions[0].marks)} Marks</div>
            </div>
            {/* Other Exam Info */}
            <div className="mt-6 space-y-2 text-gray-700 text-base">
                {/* <div className="flex justify-center gap-2">
                    <span className="font-medium">Result Rule:</span>
                    <span>{examDetails.result_rule}</span>
                </div>
                <div className="flex justify-center gap-2">
                    <span className="font-medium">Shuffle Rule:</span>
                    <span>{examDetails.shuffle_rule}</span>
                </div> */}
                {examDetails.assessmentType && (
                    <div className="flex justify-center gap-2">
                        <span className="font-medium">Assessment Type:</span>
                        <span>{examDetails.assessmentType}</span>
                    </div>
                )}
                <div className='rounded-md p-3 bg-red-100 text-red-600 font-semibold mt-6'>
                    Note: Make sure to turn on your camera to avoid any issues during the exam.
                </div>
                <div className='w-full flex flex-col items-start gap-2'>
                    <span className='font-semibold'>Instructions</span>
                    <div className='bg-gray-100 rounded-md p-4 max-h-[500px] overflow-y-scroll w-full border border-gray-500'>
                        <HtmlRenderer html={examDetails.assessment_information} />
                    </div>
                </div>
            </div>
        </div>
    )
}
