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

export default function TeacherAllChallenges() {
    const [questionsList, setQuestionsList] = useState([]);
    const [pageLoading, setPageLoading] = useState(true);
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const getQuetsionsWithAPI = async () => {
        try {
            const response = await getCodingQuestions();
            const questions = response?.data?.rows || [];
            setQuestionsList(questions);
        } catch (err) {
            setError(error?.message)
            console.error("Failed to fetch questions", err);
        }
        finally {
            setPageLoading(false);
        }
    };

    useEffect(() => {
        getQuetsionsWithAPI();
    }, []);

    const stripHtml = (html) => {
        const temp = document.createElement("div");
        temp.innerHTML = html;
        return temp.textContent || temp.innerText || "";
    };

    const handleDelete = (question) => {
            Swal.fire({
                title: 'Do you wish to delete this question?',
                html: `<div style="max-height: 80px; overflow-y: auto; border: 1px solid #cccccc; border-radius: 10px; padding: 5px">${question.question}</div>`,
                icon: 'warning',
                confirmButtonText: 'OK',
                confirmButtonColor: "#08872a",
                showCancelButton: true,
                cancelButtonColor: "red"
            })
                .then(result => {
                    if (result.isConfirmed) {
                        proceedHandleDelete(question.id)
                    }
                    else {
                        console.log("hjhjj")
                    }
                })
            // Implement your delete logic here
        };

         const proceedHandleDelete = async (id) => {
                try {
                    setPageLoading(true);
                    const response = await deleteCodingQuestions(id);
                    toast.success("Question is deleted successfully.")
                    setQuestionsList(prevQuestions => prevQuestions.filter(question => question.id !== id));
                }
                catch (err) {
                    console.log(err)
                    toast.error("Some error happened while deleting question.");
                }
                finally {
                    setPageLoading(false);
                    setTimeout(function () {
                        scrollToTopSmooth();
                    }, 500)
        
                }
            };

    const columns = [
        {
            key: 'serial',
            label: 'S.No',
            render: (row) => row.id,
        },
        {
            key: 'question',
            label: 'Question',
            render: (row) => (
                <div className="max-w-[400px] overflow-hidden text-ellipsis whitespace-nowrap">
                    <HtmlRenderer html={row.question} />
                </div>
            ),
        },
        {
            key: 'inputType',
            label: 'Input Type',
            render: (row) => row.inputType ? capitalize(row.inputType) : '-',
        },
        {
            key: 'outputType',
            label: 'Output Type',
            render: (row) => row.outputType ? capitalize(row.outputType) : '-',
        },
    ];


    const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

    const handleEdit = (row) => {
        navigate(`/teacher/challenges/${row.id}`);
    };


    return (
        <RootLayout title={"All Challenges"}>
            {
                error ? <ErrorComponent message={error} />
                    :
                    <>
                        {
                            pageLoading ?
                                <div className='w-full flex justify-center items-center h-[100px]'>
                                    <Spinner />
                                </div>
                                :
                                <> <div className='w-full flex justify-start gap-2 mb-4'>
                                    <Button
                                        variant='secondary'
                                        icon={<FiPlusCircle size={24} />}
                                        label={"Create Challenge"}
                                        onClick={() => navigate("/teacher/challenges/create")}
                                    />
                                </div>

                                    <TableAdmin
                                        columns={columns}
                                        data={questionsList}
                                        onEdit={handleEdit}
                                        onDelete={handleDelete}
                                        editShow={true}
                                        deleteShow={true}
                                        viewShow={false}
                                    /></>
                        }</>
            }


        </RootLayout>
    );
}
