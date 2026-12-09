// import { useState, useEffect } from "react";
// import {
//   deleteQuestion,
//   fetchQuestions,
//   uploadHTMLQuestionbank,
//   getQuestionCountUnderBatch,
//   deleteQuestionsUnderBatch,
// } from "../../../api/question/questionApi";
// import Button from "../../../components/Button";
// import { FiPlusCircle } from "react-icons/fi";
// import { MdUploadFile } from "react-icons/md";
// import { useNavigate } from "react-router-dom";
// import Spinner from "../../../components/Spinner";
// import Swal from "sweetalert2";
// import { toast } from "react-toastify";
// import { scrollToTopSmooth } from "../../../utils";
// import RootLayout from "../../../components/RootLayout";
// import HtmlRenderer from "../../../components/HtmlRenderer";
// import ModalComponent from "../../../components/Modal";
// import BulkDocxUploadModal from "./BulkDocxUploadModal";
// import HtmlZipUploadModal from "./HTMLZipUploadModal";
// import ErrorComponent from "../../../components/ErrorComponent";
// import Pagination from "../../../components/Pagination";
// import TableAdmin from "../../../components/TableAdmin";
// import QuestionPreviewContent from "../../../components/QuestionPreviewContent";

// const AllQuestions = () => {
//   const [allQuestions, setAllQuestions] = useState([]);
//   const [loading, setLoading] = useState(false);

//   // MODAL STATES
//   const [htmlUploadModalOpen, setHtmlUploadModalOpen] = useState(false);
//   const [docxUploadModalOpen, setDocxUploadModalOpen] = useState(false);

//   const [error, setError] = useState("");

//   const [currentPage, setCurrentPage] = useState(1);
//   const [itemsPerPage] = useState(20);
//   const [totalItems, setTotalItems] = useState(0);

//   const [questionTitleSearch, setQuestionTitleSearch] = useState("");
//   const [questionTextSearch, setQuestionTextSearch] = useState("");
//   const [batchIdSearch, setBatchIdSearch] = useState(""); // new batch ID search

//   const [showQuestionPreview, setIsViewQuestionModalOpen] = useState(false);
//   const [selectedQuestionid, setSelectedQuestionid] = useState(null);

//   // BATCH ID (for delete / count)
//   const [batchId, setBatchId] = useState("");
//   const [questionsCount, setQuestionsCount] = useState(null);

//   const navigate = useNavigate();

//   useEffect(() => {
//     fetchData(currentPage);
//   }, [currentPage]);

//   const tableColumns = [
//     { key: "question_id", label: "Question ID" },
//     {
//       key: "batch_id",
//       label: "Batch ID",
//       render: (row) => row.batch_id || "N/A",
//     },
//     {
//       key: "question_title",
//       label: "Title",
//       render: (row) => (
//         <div className="max-h-[60px] overflow-y-scroll">
//           <HtmlRenderer html={row.question_title} />
//         </div>
//       ),
//     },
//     {
//       key: "question_text",
//       label: "Question Text",
//       render: (row) => (
//         <div className="max-h-[60px] overflow-y-scroll">
//           <HtmlRenderer html={row.question_text} />
//         </div>
//       ),
//     },
//     { key: "difficulty", label: "Difficulty" },
//     { key: "marks", label: "Marks" },
//     {
//       key: "is_active",
//       label: "Status",
//       render: (row) => (row.is_active ? <span className="bg-green-100 text-green-800 px-2 py-1 rounded">Active</span> : <span className="bg-red-100 text-red-800 px-2 py-1 rounded">Inactive</span>),
//     }
//   ];

//   const fetchData = async (
//     page = 1,
//     titleSearch = "",
//     textSearch = "",
//     batchId = ""
//   ) => {
//     try {
//       setLoading(true);
//       setError("");

//       const payload = {
//         page,
//         pageSize: itemsPerPage,
//         question_title_search: titleSearch || undefined,
//         question_text_search: textSearch || undefined,
//         batch_id: batchId || undefined, // exact batch ID search
//       };

//       const res = await fetchQuestions(payload);
//       const data = res?.data || [];
//       const count = res?.count || 0;

//       const tempQuestions = data.map((question) => {
//         if (question.type === "grouped") {
//           question.marks = question.child_questions.reduce(
//             (total, subQ) => total + Number(subQ.marks || 0),
//             0
//           );
//         }
//         return question;
//       });

//       setAllQuestions(tempQuestions);
//       setTotalItems(count);
//     } catch (error) {
//       setError(error?.message || "Failed to fetch questions");
//       toast.error(error?.message || "Failed to fetch questions");
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleSearchClick = () => {
//     setCurrentPage(1);
//     fetchData(
//       1,
//       questionTitleSearch,
//       questionTextSearch,
//       batchIdSearch.trim().length > 0 ? batchIdSearch : ""
//     );
//   };

//   const handleResetClick = () => {
//     setQuestionTitleSearch("");
//     setQuestionTextSearch("");
//     setBatchIdSearch("");
//     setCurrentPage(1);
//     fetchData(1);
//   };

//   const handleEdit = (question) => {
//     navigate(`/admin/questions/${question.question_id}`);
//   };

//   const handleView = (question) => {
//     setSelectedQuestionid(question.question_id);
//     setIsViewQuestionModalOpen(true);
//   };

//   const handleDelete = (question) => {
//     Swal.fire({
//       title: "Do you wish to delete this question?",
//       html: `<div style="max-height:80px;overflow-y:auto;border:1px solid #ccc;border-radius:10px;padding:5px">${question.question_text}</div>`,
//       icon: "warning",
//       confirmButtonText: "OK",
//       confirmButtonColor: "#08872a",
//       showCancelButton: true,
//       cancelButtonColor: "red",
//     }).then((result) => {
//       if (result.isConfirmed) {
//         proceedHandleDelete(question.question_id);
//       }
//     });
//   };

//   const proceedHandleDelete = async (id) => {
//     try {
//       setLoading(true);
//       await deleteQuestion(id);
//       toast.success("Question deleted successfully.");
//       fetchData(
//         currentPage,
//         questionTitleSearch,
//         questionTextSearch,
//         batchIdSearch
//       );
//     } catch {
//       toast.error("Error deleting question.");
//     } finally {
//       setLoading(false);
//       setTimeout(scrollToTopSmooth, 500);
//     }
//   };

//   const handleBatchIdChange = (e) => {
//     const value = e.target.value.toUpperCase();
//     setBatchId(value);
//     setQuestionsCount(null);

//     if (!value) return;

//     (async () => {
//       try {
//         const response = await getQuestionCountUnderBatch(value);
//         if (response.success) {
//           setQuestionsCount(response.question_count);
//         } else {
//           setQuestionsCount(null);
//         }
//       } catch {
//         setQuestionsCount(null);
//       }
//     })();
//   };

//   const handleDeleteBatchQuestions = () => {
//     if (!batchId) return;

//     Swal.fire({
//       title: `Delete all questions under batch ID ${batchId}?`,
//       text: `This will delete ${questionsCount ?? "?"} questions. This action cannot be undone.`,
//       icon: "warning",
//       confirmButtonText: "Delete",
//       confirmButtonColor: "#dc2626",
//       showCancelButton: true,
//       cancelButtonColor: "gray",
//     }).then(async (result) => {
//       if (result.isConfirmed) {
//         try {
//           setLoading(true);
//           await deleteQuestionsUnderBatch(batchId);
//           toast.success("Questions under batch deleted successfully.");
//           setBatchId("");
//           setQuestionsCount(null);
//           fetchData(1);
//         } catch (err) {
//           console.log(err)
//           toast.error(err?.message || "Error deleting questions under batch.");
//         } finally {
//           setLoading(false);
//         }
//       }
//     });
//   };

//   return (
//     <RootLayout title="All Questions">
//       {error ? (
//         <ErrorComponent message={error} />
//       ) : loading ? (
//         <div className="flex items-center justify-center py-10">
//           <Spinner />
//         </div>
//       ) : (
//         <div className="flex flex-col gap-4 w-full pb-16">
//           {/* ACTION BUTTONS */}
//           <div className="flex gap-4">
//             <Button
//               label="Add Question"
//               variant="secondary"
//               icon={<FiPlusCircle size={24} />}
//               onClick={() => navigate("/admin/add-questions")}
//             />

//             <Button
//               label="Upload HTML Questions"
//               variant="secondary"
//               icon={<MdUploadFile size={24} />}
//               onClick={() => {
//                 setDocxUploadModalOpen(false);
//                 setHtmlUploadModalOpen(true);
//               }}
//             />

//             <Button
//               label="Upload DOCX Questions"
//               variant="secondary"
//               icon={<MdUploadFile size={24} />}
//               onClick={() => {
//                 setHtmlUploadModalOpen(false);
//                 setDocxUploadModalOpen(true);
//               }}
//             />
//           </div>

//           {/* BATCH ID + COUNT (for delete) */}
//           <div className="bg-white p-4 rounded-lg border border-gray-400 flex flex-wrap gap-4 items-start">
//             <div className="flex flex-col gap-1 w-64">
//               <label className="text-sm font-medium text-gray-700">
//                 Batch ID (will be treated as uppercase)
//               </label>
//               <input
//                 type="text"
//                 value={batchId}
//                 onChange={handleBatchIdChange}
//                 className="border rounded px-3 py-2"
//                 placeholder="Enter batch ID"
//               />
//               {questionsCount !== null && (
//                 <span className="text-xs text-gray-600">
//                   {questionsCount} questions under this batch
//                 </span>
//               )}
//             </div>

//             <div className="flex gap-2">
//               <Button
//                 label="Delete Batch Questions"
//                 variant="danger"
//                 disabled={!batchId || questionsCount === null}
//                 onClick={handleDeleteBatchQuestions}
//               />
//             </div>
//           </div>

//           {/* SEARCH (including batch ID) */}
//           <div className="bg-white p-4 rounded-lg border border-gray-400 flex flex-wrap gap-4 items-end">
//             <div className="flex flex-col gap-1">
//               <label className="text-sm font-medium text-gray-700">
//                 Question Title Search
//               </label>
//               <input
//                 type="text"
//                 value={questionTitleSearch}
//                 onChange={(e) => setQuestionTitleSearch(e.target.value)}
//                 className="border rounded px-3 py-2 w-64"
//               />
//             </div>

//             <div className="flex flex-col gap-1">
//               <label className="text-sm font-medium text-gray-700">
//                 Question Text Search
//               </label>
//               <input
//                 type="text"
//                 value={questionTextSearch}
//                 onChange={(e) => setQuestionTextSearch(e.target.value)}
//                 className="border rounded px-3 py-2 w-64"
//               />
//             </div>

//             <div className="flex flex-col gap-1">
//               <label className="text-sm font-medium text-gray-700">
//                 Batch ID Search
//               </label>
//               <input
//                 type="text"
//                 value={batchIdSearch}
//                 onChange={(e) => setBatchIdSearch(e.target.value.toUpperCase())}
//                 className="border rounded px-3 py-2 w-64"
//                 placeholder="Enter batch ID"
//               />
//             </div>

//             <div className="flex gap-2">
//               <Button
//                 label="Search"
//                 variant="primary"
//                 onClick={handleSearchClick}
//               />
//               <Button
//                 label="Reset"
//                 variant="outline"
//                 onClick={handleResetClick}
//               />
//             </div>
//           </div>

//           <TableAdmin
//             columns={tableColumns}
//             data={allQuestions}
//             onEdit={handleEdit}
//             // onDelete={handleDelete}
//             onView={handleView}
//             deleteShow={false}
//             editShow
//             viewShow
//             enableInternalPagination={false}
//             showSearchBox={false}
//           />

//           {totalItems > itemsPerPage && (
//             <Pagination
//               currentPage={currentPage}
//               totalItems={totalItems}
//               itemsPerPage={itemsPerPage}
//               onPageChange={setCurrentPage}
//             />
//           )}

//           {/* QUESTION PREVIEW */}
//           <ModalComponent
//             isOpen={showQuestionPreview}
//             onClose={() => setIsViewQuestionModalOpen(false)}
//             size="lg"
//           >
//             <QuestionPreviewContent
//               questionId={selectedQuestionid}
//               onClose={() => setIsViewQuestionModalOpen(false)}
//             />
//           </ModalComponent>

//           {/* HTML ZIP UPLOAD */}
//           <ModalComponent
//             isOpen={htmlUploadModalOpen}
//             onClose={() => setHtmlUploadModalOpen(false)}
//             size="md"
//           >
//             <HtmlZipUploadModal
//               uploadApi={uploadHTMLQuestionbank}
//               onClose={() => setHtmlUploadModalOpen(false)}
//               onSuccess={() => fetchData(1)}
//             />
//           </ModalComponent>

//           {/* DOCX UPLOAD */}
//           <ModalComponent
//             isOpen={docxUploadModalOpen}
//             onClose={() => setDocxUploadModalOpen(false)}
//             size="md"
//           >
//             <BulkDocxUploadModal
//               onClose={() => setDocxUploadModalOpen(false)}
//               onSuccess={() => fetchData(1)}
//             />
//           </ModalComponent>
//         </div>
//       )}
//     </RootLayout>
//   );
// };

// export default AllQuestions;


import { useState, useEffect } from "react";
import {
  deleteQuestion,
  fetchQuestions,
  uploadHTMLQuestionbank,
  getQuestionCountUnderBatch,
  deleteQuestionsUnderBatch,
  toggleQuestionStatus,
} from "../../../api/question/questionApi";
import Button from "../../../components/Button";
import { FiPlusCircle } from "react-icons/fi";
import { MdUploadFile } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import Spinner from "../../../components/Spinner";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { scrollToTopSmooth } from "../../../utils";
import RootLayout from "../../../components/RootLayout";
import HtmlRenderer from "../../../components/HtmlRenderer";
import ModalComponent from "../../../components/Modal";
import BulkDocxUploadModal from "./BulkDocxUploadModal";
import HtmlZipUploadModal from "./HTMLZipUploadModal";
import ErrorComponent from "../../../components/ErrorComponent";
import Pagination from "../../../components/Pagination";
import TableAdmin from "../../../components/TableAdmin";
import QuestionPreviewContent from "../../../components/QuestionPreviewContent";

const AllQuestions = () => {
  const [allQuestions, setAllQuestions] = useState([]);
  const [loading, setLoading] = useState(false);

  const [
    togglingQuestionId,
    setTogglingQuestionId,
  ] = useState(null);

  // MODAL STATES
  const [
    htmlUploadModalOpen,
    setHtmlUploadModalOpen,
  ] = useState(false);

  const [
    docxUploadModalOpen,
    setDocxUploadModalOpen,
  ] = useState(false);

  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] =
    useState(1);

  const [itemsPerPage] = useState(20);
  const [totalItems, setTotalItems] =
    useState(0);

  const [
    questionTitleSearch,
    setQuestionTitleSearch,
  ] = useState("");

  const [
    questionTextSearch,
    setQuestionTextSearch,
  ] = useState("");

  const [
    batchIdSearch,
    setBatchIdSearch,
  ] = useState("");

  const [
    showQuestionPreview,
    setIsViewQuestionModalOpen,
  ] = useState(false);

  const [
    selectedQuestionid,
    setSelectedQuestionid,
  ] = useState(null);

  // BATCH ID (for delete / count)
  const [batchId, setBatchId] = useState("");

  const [
    questionsCount,
    setQuestionsCount,
  ] = useState(null);

  const navigate = useNavigate();

  const normalizeActiveStatus = (value) =>
    value === true ||
    value === 1 ||
    value === "1" ||
    String(value).toLowerCase() === "true";

  const fetchData = async (
    page = 1,
    titleSearch = "",
    textSearch = "",
    batchSearch = ""
  ) => {
    try {
      setLoading(true);
      setError("");

      const payload = {
        page,
        pageSize: itemsPerPage,

        question_title_search:
          titleSearch || undefined,

        question_text_search:
          textSearch || undefined,

        batch_id:
          batchSearch || undefined,
      };

      const res = await fetchQuestions(payload);

      const data = res?.data || [];
      const count = res?.count || 0;

      const tempQuestions = data.map(
        (question) => {
          if (
            question.type === "grouped" &&
            Array.isArray(
              question.child_questions
            )
          ) {
            question.marks =
              question.child_questions.reduce(
                (total, subQuestion) =>
                  total +
                  Number(
                    subQuestion.marks || 0
                  ),
                0
              );
          }

          return question;
        }
      );

      setAllQuestions(tempQuestions);
      setTotalItems(count);
    } catch (fetchError) {
      const errorMessage =
        fetchError?.message ||
        "Failed to fetch questions";

      setError(errorMessage);
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(
      currentPage,
      questionTitleSearch,
      questionTextSearch,
      batchIdSearch
    );
    // Existing page-change behaviour is preserved.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentPage]);

  const handleToggleQuestionStatus = async (
    question
  ) => {
    const questionId = Number(
      question?.question_id
    );

    const currentlyActive =
      normalizeActiveStatus(
        question?.is_active
      );

    const currentStatusLabel =
      currentlyActive
        ? "Active"
        : "Inactive";

    const nextStatusLabel =
      currentlyActive
        ? "Inactive"
        : "Active";

    if (
      !Number.isInteger(questionId) ||
      questionId <= 0
    ) {
      toast.error(
        "A valid question ID was not found."
      );

      return;
    }

    const result = await Swal.fire({
      title: `${currentlyActive
          ? "Deactivate"
          : "Activate"
        } this question?`,

      text:
        `The question status will be changed ` +
        `from ${currentStatusLabel} to ${nextStatusLabel}.`,

      icon: "warning",

      showCancelButton: true,

      confirmButtonText:
        `Yes, make it ${nextStatusLabel}`,

      cancelButtonText: "Cancel",

      confirmButtonColor:
        currentlyActive
          ? "#dc2626"
          : "#16a34a",

      cancelButtonColor: "#6b7280",

      reverseButtons: true,
    });

    if (!result.isConfirmed) {
      return;
    }

    try {
      setTogglingQuestionId(questionId);

      const response =
        await toggleQuestionStatus(
          questionId
        );

      if (response?.success === false) {
        throw new Error(
          response?.message ||
          "Failed to update question status."
        );
      }

      toast.success(
        response?.message ||
        `Question marked as ${nextStatusLabel} successfully.`
      );

      /*
       * Refetch the current page while preserving
       * every active search filter.
       */
      await fetchData(
        currentPage,
        questionTitleSearch,
        questionTextSearch,
        batchIdSearch.trim()
      );
    } catch (toggleError) {
      toast.error(
        toggleError?.message ||
        "Failed to update question status."
      );
    } finally {
      setTogglingQuestionId(null);
    }
  };

  const tableColumns = [
    {
      key: "question_id",
      label: "Question ID",
    },
    {
      key: "batch_id",
      label: "Batch ID",
      render: (row) =>
        row.batch_id || "N/A",
    },
    {
      key: "question_title",
      label: "Title",
      render: (row) => (
        <div className="max-h-[60px] overflow-y-scroll">
          <HtmlRenderer
            html={row.question_title}
          />
        </div>
      ),
    },
    {
      key: "question_text",
      label: "Question Text",
      render: (row) => (
        <div className="max-h-[60px] overflow-y-scroll">
          <HtmlRenderer
            html={row.question_text}
          />
        </div>
      ),
    },
    {
      key: "difficulty",
      label: "Difficulty",
    },
    {
      key: "marks",
      label: "Marks",
    },
    {
      key: "is_active",
      label: "Status",

      render: (row) => {
        const isActive =
          normalizeActiveStatus(
            row.is_active
          );

        const isToggling =
          Number(row.question_id) ===
          togglingQuestionId;

        return (
          <button
            type="button"
            onClick={() =>
              handleToggleQuestionStatus(row)
            }
            disabled={isToggling}
            className={`rounded px-2 py-1 text-xs font-semibold transition-all hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50 ${isActive
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
              }`}
            title={`Click to mark this question as ${isActive
                ? "Inactive"
                : "Active"
              }`}
          >
            {isToggling
              ? "Updating..."
              : isActive
                ? "Active"
                : "Inactive"}
          </button>
        );
      },
    },
  ];

  const handleSearchClick = () => {
    const normalizedBatchSearch =
      batchIdSearch.trim();

    if (currentPage !== 1) {
      setCurrentPage(1);
      return;
    }

    fetchData(
      1,
      questionTitleSearch,
      questionTextSearch,
      normalizedBatchSearch
    );
  };

  const handleResetClick = () => {
    setQuestionTitleSearch("");
    setQuestionTextSearch("");
    setBatchIdSearch("");

    if (currentPage !== 1) {
      setCurrentPage(1);
      return;
    }

    fetchData(1);
  };

  const handleEdit = (question) => {
    navigate(
      `/admin/questions/${question.question_id}`
    );
  };

  const handleView = (question) => {
    setSelectedQuestionid(
      question.question_id
    );

    setIsViewQuestionModalOpen(true);
  };

  const handleDelete = (question) => {
    Swal.fire({
      title:
        "Do you wish to delete this question?",

      html:
        `<div style="max-height:80px;` +
        `overflow-y:auto;` +
        `border:1px solid #ccc;` +
        `border-radius:10px;` +
        `padding:5px">` +
        `${question.question_text}` +
        `</div>`,

      icon: "warning",

      confirmButtonText: "OK",

      confirmButtonColor: "#08872a",

      showCancelButton: true,

      cancelButtonColor: "red",
    }).then((result) => {
      if (result.isConfirmed) {
        proceedHandleDelete(
          question.question_id
        );
      }
    });
  };

  const proceedHandleDelete = async (id) => {
    try {
      setLoading(true);

      await deleteQuestion(id);

      toast.success(
        "Question deleted successfully."
      );

      await fetchData(
        currentPage,
        questionTitleSearch,
        questionTextSearch,
        batchIdSearch
      );
    } catch (deleteError) {
      toast.error(
        deleteError?.message ||
        "Error deleting question."
      );
    } finally {
      setLoading(false);

      setTimeout(
        scrollToTopSmooth,
        500
      );
    }
  };

  const handleBatchIdChange = (event) => {
    const value =
      event.target.value.toUpperCase();

    setBatchId(value);
    setQuestionsCount(null);

    if (!value) {
      return;
    }

    (async () => {
      try {
        const response =
          await getQuestionCountUnderBatch(
            value
          );

        if (response?.success) {
          setQuestionsCount(
            response.question_count
          );
        } else {
          setQuestionsCount(null);
        }
      } catch {
        setQuestionsCount(null);
      }
    })();
  };

  const handleDeleteBatchQuestions = () => {
    if (!batchId) {
      return;
    }

    Swal.fire({
      title:
        `Delete all questions under ` +
        `batch ID ${batchId}?`,

      text:
        `This will delete ` +
        `${questionsCount ?? "?"} questions. ` +
        `This action cannot be undone.`,

      icon: "warning",

      confirmButtonText: "Delete",

      confirmButtonColor: "#dc2626",

      showCancelButton: true,

      cancelButtonColor: "gray",
    }).then(async (result) => {
      if (!result.isConfirmed) {
        return;
      }

      try {
        setLoading(true);

        await deleteQuestionsUnderBatch(
          batchId
        );

        toast.success(
          "Questions under batch deleted successfully."
        );

        setBatchId("");
        setQuestionsCount(null);
        setCurrentPage(1);

        await fetchData(
          1,
          questionTitleSearch,
          questionTextSearch,
          batchIdSearch
        );
      } catch (deleteBatchError) {
        console.error(
          deleteBatchError
        );

        toast.error(
          deleteBatchError?.message ||
          "Error deleting questions under batch."
        );
      } finally {
        setLoading(false);
      }
    });
  };

  return (
    <RootLayout title="All Questions">
      {error ? (
        <ErrorComponent message={error} />
      ) : loading ? (
        <div className="flex items-center justify-center py-10">
          <Spinner />
        </div>
      ) : (
        <div className="flex w-full flex-col gap-4 pb-16">
          {/* ACTION BUTTONS */}
          <div className="flex flex-wrap gap-4">
            <Button
              label="Add Question"
              variant="secondary"
              icon={
                <FiPlusCircle size={24} />
              }
              onClick={() =>
                navigate(
                  "/admin/add-questions"
                )
              }
            />

            <Button
              label="Upload HTML Questions"
              variant="secondary"
              icon={
                <MdUploadFile size={24} />
              }
              onClick={() => {
                setDocxUploadModalOpen(
                  false
                );

                setHtmlUploadModalOpen(
                  true
                );
              }}
            />

            <Button
              label="Upload DOCX Questions"
              variant="secondary"
              icon={
                <MdUploadFile size={24} />
              }
              onClick={() => {
                setHtmlUploadModalOpen(
                  false
                );

                setDocxUploadModalOpen(
                  true
                );
              }}
            />
          </div>

          {/* BATCH ID + COUNT */}
          <div className="flex flex-wrap items-start gap-4 rounded-lg border border-gray-400 bg-white p-4">
            <div className="flex w-64 flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">
                Batch ID (will be treated
                as uppercase)
              </label>

              <input
                type="text"
                value={batchId}
                onChange={
                  handleBatchIdChange
                }
                className="rounded border px-3 py-2"
                placeholder="Enter batch ID"
              />

              {questionsCount !== null && (
                <span className="text-xs text-gray-600">
                  {questionsCount} questions
                  under this batch
                </span>
              )}
            </div>

            <div className="flex gap-2">
              <Button
                label="Delete Batch Questions"
                variant="danger"
                disabled={
                  !batchId ||
                  questionsCount === null
                }
                onClick={
                  handleDeleteBatchQuestions
                }
              />
            </div>
          </div>

          {/* SEARCH */}
          <div className="flex flex-wrap items-end gap-4 rounded-lg border border-gray-400 bg-white p-4">
            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">
                Question Title Search
              </label>

              <input
                type="text"
                value={questionTitleSearch}
                onChange={(event) =>
                  setQuestionTitleSearch(
                    event.target.value
                  )
                }
                className="w-64 rounded border px-3 py-2"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">
                Question Text Search
              </label>

              <input
                type="text"
                value={questionTextSearch}
                onChange={(event) =>
                  setQuestionTextSearch(
                    event.target.value
                  )
                }
                className="w-64 rounded border px-3 py-2"
              />
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-sm font-medium text-gray-700">
                Batch ID Search
              </label>

              <input
                type="text"
                value={batchIdSearch}
                onChange={(event) =>
                  setBatchIdSearch(
                    event.target.value.toUpperCase()
                  )
                }
                className="w-64 rounded border px-3 py-2"
                placeholder="Enter batch ID"
              />
            </div>

            <div className="flex gap-2">
              <Button
                label="Search"
                variant="primary"
                onClick={
                  handleSearchClick
                }
              />

              <Button
                label="Reset"
                variant="outline"
                onClick={
                  handleResetClick
                }
              />
            </div>
          </div>

          <TableAdmin
            columns={tableColumns}
            data={allQuestions}
            onEdit={handleEdit}
            // onDelete={handleDelete}
            onView={handleView}
            deleteShow={false}
            editShow
            viewShow
            enableInternalPagination={false}
            showSearchBox={false}
          />

          {totalItems > itemsPerPage && (
            <Pagination
              currentPage={currentPage}
              totalItems={totalItems}
              itemsPerPage={itemsPerPage}
              onPageChange={
                setCurrentPage
              }
            />
          )}

          {/* QUESTION PREVIEW */}
          <ModalComponent
            isOpen={showQuestionPreview}
            onClose={() =>
              setIsViewQuestionModalOpen(
                false
              )
            }
            size="lg"
          >
            <QuestionPreviewContent
              questionId={
                selectedQuestionid
              }
              onClose={() =>
                setIsViewQuestionModalOpen(
                  false
                )
              }
            />
          </ModalComponent>

          {/* HTML ZIP UPLOAD */}
          <ModalComponent
            isOpen={htmlUploadModalOpen}
            onClose={() =>
              setHtmlUploadModalOpen(false)
            }
            size="md"
          >
            <HtmlZipUploadModal
              uploadApi={
                uploadHTMLQuestionbank
              }
              onClose={() =>
                setHtmlUploadModalOpen(
                  false
                )
              }
              onSuccess={() =>
                fetchData(
                  1,
                  questionTitleSearch,
                  questionTextSearch,
                  batchIdSearch
                )
              }
            />
          </ModalComponent>

          {/* DOCX UPLOAD */}
          <ModalComponent
            isOpen={docxUploadModalOpen}
            onClose={() =>
              setDocxUploadModalOpen(false)
            }
            size="md"
          >
            <BulkDocxUploadModal
              onClose={() =>
                setDocxUploadModalOpen(
                  false
                )
              }
              onSuccess={() =>
                fetchData(
                  1,
                  questionTitleSearch,
                  questionTextSearch,
                  batchIdSearch
                )
              }
            />
          </ModalComponent>
        </div>
      )}
    </RootLayout>
  );
};

export default AllQuestions;