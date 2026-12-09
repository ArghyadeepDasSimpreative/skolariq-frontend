import React, { useEffect, useState } from 'react';
import { deleteCodingQuestions, getCodingQuestions } from '../../../api/question/questionApi';
import RootLayout from '../../../components/RootLayout';
import Button from '../../../components/Button';
import TableAdmin from '../../../components/TableAdmin';
import HtmlRenderer from '../../../components/HtmlRenderer';
import { useNavigate } from 'react-router-dom';
import Spinner from '../../../components/Spinner';
import { FiPlusCircle } from 'react-icons/fi';
import ErrorComponent from '../../../components/ErrorComponent';
import Swal from 'sweetalert2';
import { toast } from 'react-toastify';
import { scrollToTopSmooth } from '../../../utils';

export default function AllChallenges() {
    const [questionsList, setQuestionsList] = useState([]);
    const [pageLoading, setPageLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const getQuestionsWithAPI = async () => {
        try {
            const response = await getCodingQuestions();
            const questions = response?.data?.rows || [];
            setQuestionsList(questions);
        } catch (err) {
            console.error("Failed to fetch questions", err);
            setError(err?.message || "Something went wrong");
        } finally {
            setPageLoading(false);
        }
    };

    useEffect(() => {
        getQuestionsWithAPI();
    }, []);

    const handleDelete = (question) => {
        Swal.fire({
            title: 'Do you wish to delete this question?',
            html: `<div style="max-height: 80px; overflow-y: auto; border: 1px solid #cccccc; border-radius: 10px; padding: 5px">${question.question}</div>`,
            icon: 'warning',
            confirmButtonText: 'OK',
            confirmButtonColor: "#08872a",
            showCancelButton: true,
            cancelButtonColor: "red"
        }).then(result => {
            if (result.isConfirmed) {
                proceedHandleDelete(question.id)
            }
        });
    };

    const proceedHandleDelete = async (id) => {
        try {
            setPageLoading(true);
            await deleteCodingQuestions(id);
            toast.success("Question deleted successfully.");
            setQuestionsList(prev => prev.filter(q => q.id !== id));
        } catch (err) {
            console.error(err);
            toast.error("Error deleting question.");
        } finally {
            setPageLoading(false);
            setTimeout(() => scrollToTopSmooth(), 500);
        }
    };

   const handleEdit = (row) => {
  window.open(`/admin/challenges/${row.id}`, "_blank");
};

const handleView = (row) => {
  window.open(`/admin/challenges/preview/${row.id}`, "_blank");
};


    const columns = [
        {
            key: 'serial',
            label: 'S.No',
            render: (row) => row.id,
        },
        {
            key: 'question_title',
            label: 'Question title'
        },
        {
            key: 'question',
            label: 'Question',
            render: (row) => (
                <div className="max-w-[500px] max-h-[70px]! overflow-y-scroll overflow-x-hidden text-ellipsis whitespace-nowrap">
                    <HtmlRenderer html={row.question} />
                </div>
            ),
        },
        {
            key: "is_practice_question",
            label: "Type",
            render: (row) => (
                row.is_practice_question ? <span className='px-2 py-1 mx-auto text-xs! rounded-lg text-white bg-rose-500 font-semibold'>Practice</span>
                :
                <span className='px-2 py-1 mx-auto text-xs! rounded-lg text-white bg-amber-500 font-semibold'>Exam</span>
            )
        },
        {
            key: 'languages',
            label: 'Languages',
            render: (row) => row.language ? row.language.split(',').join(', ') : '-',
        },
        // {
        //     key: 'code_template',
        //     label: 'Code Template',
        //     render: (row) => (
        //         <div className="max-w-[300px] overflow-hidden text-ellipsis whitespace-nowrap">
        //             {row.code_template ? <HtmlRenderer html={row.code_template} /> : '-'}
        //         </div>
        //     ),
        // },
    ];

    return (
        <RootLayout title="All Challenges">
            {error ? <ErrorComponent message={error} /> : (
                <>
                    {pageLoading ? (
                        <div className='w-full flex justify-center items-center h-[30vh]'>
                            <Spinner />
                        </div>
                    ) : (
                        <>
                            <div className='w-full flex justify-start gap-2 mb-4'>
                                <Button
                                    variant='secondary'
                                    icon={<FiPlusCircle size={24} />}
                                    label="Create Challenge"
                                    onClick={() => navigate("/admin/challenges/create")}
                                />
                            </div>

                            <TableAdmin
                                columns={columns}
                                data={questionsList}
                                onEdit={handleEdit}
                                //  onDelete={handleDelete}
                                editShow={true}
                                // deleteShow={true}
                                viewShow={true}
                                onView={handleView}
                            />
                        </>
                    )}
                </>
            )}
        </RootLayout>
    );
}
