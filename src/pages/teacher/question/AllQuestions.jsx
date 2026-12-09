import { useState, useEffect } from "react";
import { deleteQuestion, fetchQuestions } from "../../../api/question/questionApi";
import TableAdmin from "../../../components/TableAdmin"; // Assuming this is the correct path to your TableAdmin component
import Button from "../../../components/Button";
import { FiPlusCircle } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import Spinner from "../../../components/Spinner";
import { MdUpload } from "react-icons/md";
import Swal from 'sweetalert2'
import { toast } from "react-toastify";
import { scrollToTopSmooth } from "../../../utils";
import RootLayout from '../../../components/RootLayout';
import { convert } from "html-to-text";
import HtmlRenderer from "../../../components/HtmlRenderer";
import BulkUploadModal from "./BulkUploadModal";
import ModalComponent from "../../../components/Modal";
import { getAllInstituteIds } from "../../../utils/institute";

const AllQuestionsTeacher = () => {
    const [allQuestions, setAllQuestions] = useState([]);
    const [loading, setLoading] = useState(true);
    const [bulkUploadModalpen, setBulkUploadModalpen] = useState(false);

    const navigate = useNavigate();

    useEffect(() => {

        fetchData();
    }, []);

    const tableColumns = [
        { key: 'question_id', label: 'Question ID' },
        { key: 'question_text', label: 'Question Text', render: (row) => <HtmlRenderer html={row.question_text} /> },
        { key: 'difficulty', label: 'Difficulty' },
        { key: 'marks', label: 'Marks' },
    ];

    const fetchData = async () => {
        try {
            setLoading(true);
            console.log("hjk", getAllInstituteIds())
            const data = await fetchQuestions({institute_ids: getAllInstituteIds()});
            setAllQuestions(data?.data || []);
            setLoading(false);
        } catch (error) {
            console.error('Failed to fetch questions:', error);
            setLoading(false);
        }
    };

    const handleEdit = (question) => {
        navigate(`/teacher/questions/${question.question_id}`)
        // Implement your edit logic here
    };

    const handleDelete = (question) => {
        Swal.fire({
            title: 'Do you wish to delete this question?',
            text: <HtmlRenderer html={question.question_text} />,
            icon: 'warning',
            confirmButtonText: 'OK',
            confirmButtonColor: "#08872a",
            showCancelButton: true,
            cancelButtonColor: "red"
        })
            .then(result => {
                if (result.isConfirmed) {
                    proceedHandleDelete(question.question_id)
                }
                else {
                    console.log("hjhjj")
                }
            })
        // Implement your delete logic here
    };

    const proceedHandleDelete = async (id) => {
        try {
            setLoading(true);
            const response = await deleteQuestion(id);
            toast.success("Question is deleted successfully.")
            setAllQuestions(prevQuestions => prevQuestions.filter(question => question.question_id !== id));
        }
        catch (err) {
            toast.error("Some error happened while deleting question.");
        }
        finally {
            setLoading(false);
            setTimeout(function () {
                scrollToTopSmooth();
            }, 500)

        }
    };

    const handleRefetchData = async () => {
        setBulkUploadModalpen(false);
        await fetchData();
    }

    return (
        <RootLayout title="All Questions">
            {loading ? (
                <div role="status" className="flex items-center justify-center col-span-full py-10">
                    <Spinner />
                </div>
            ) : (
                <div className="flex flex-col gap-4 w-full">
                    <ModalComponent isOpen={bulkUploadModalpen} onClose={() => setBulkUploadModalpen(false)}>
                        <BulkUploadModal
                        type="question"
                        onClose={handleRefetchData} />
                    </ModalComponent>
                    <div className='flex items-center gap-4'>
                        <Button
                            type="button"
                            label="Add Question"
                            variant="secondary"
                            icon={<FiPlusCircle size={24} />}
                            className='c-add-teacher-btn'
                            onClick={() => {
                                console.log('Button clicked');
                                navigate('/teacher/add-questions');
                            }}
                        />
                        <Button
                            type="button"
                            label="Question Bulk Upload"
                            variant="secondary"
                            icon={<MdUpload size={24} />}
                            className='c-add-teacher-btn'
                            onClick={() => console.log("Add item clicked!")}
                        />
                    </div>
                    <TableAdmin
                        columns={tableColumns}
                        data={allQuestions}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        deleteShow={true} // Set this to true to show delete button by default
                        editShow={true}   // Set this to true to show edit button by default
                        viewShow={false}
                    />

                </div>
            )}
        </RootLayout>
    );
};

export default AllQuestionsTeacher;
