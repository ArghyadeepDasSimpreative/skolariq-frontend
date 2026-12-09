import RootLayout from "../../../components/RootLayout";
import { getPsycometricQuestions, deletePsycometricQuestion } from "../../../api/question/questionApi";
import { useEffect, useState } from "react";
import TableAdmin from "../../../components/TableAdmin";
import Button from "../../../components/Button";
import Spinner from "../../../components/Spinner";
import { useNavigate } from "react-router-dom";
import Swal from "sweetalert2";
import { toast } from "react-toastify";
import { FiPlusCircle } from "react-icons/fi";


const PsycometricQuestionsList = () => {
  const [pageLoading, setPageLoading] = useState(true);
  const [questionsList, setQuestionsList] = useState([]);
  const navigate = useNavigate();

  const fetchQuestions = async () => {
    setPageLoading(true);
    try {
      const response = await getPsycometricQuestions();
      if (response.success && Array.isArray(response.data)) {
        const formattedData = response.data.map((q) => ({
          ...q,
          options: JSON.parse(q.options),
          traitsNames: q.traits.map((t) => `${t.parameter}`).join(", "),
          instituteName: q.institute?.name || ""
        }));
        setQuestionsList(formattedData);
      } else {
        setQuestionsList([]);
      }
    } catch (err) {
      console.error("Error fetching questions:", err);
      setQuestionsList([]);
    } finally {
      setPageLoading(false);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  const handleDelete = async (row) => {
    Swal.fire({
      title: "Are you sure?",
      text: "This will permanently delete the question.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!"
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const res = await deletePsycometricQuestion(row.id);
          if (res.success) {
            toast.success("Question deleted successfully");
            fetchQuestions();
          } else {
            toast.error(res.message || "Failed to delete question");
          }
        } catch (err) {
          console.error("Error deleting question:", err);
          toast.error("Something went wrong while deleting");
        }
      }
    });
  };

  const handleEdit = async(row) => {
    console.log(row.id);
    navigate(`/admin/psychometric-questions/${row.id}`)
  }

  const columns = [
    { key: "id", label: "ID" },
    { key: "question_text", label: "Question" },
    // {
    //   key: "options",
    //   label: "Options",
    //   render: (row) => row.options.join(", ")
    // },
    {
      key: "question_type",
      label: "Type",
      render: (row) => parseInt(row.question_type) === 1 ? "Reverse" : "Direct"
    },
    { key: "traitsNames", label: "Traits" },
    { key: "instituteName", label: "Institute" }
  ];

  return (
    <RootLayout title="Psychometric Questions">
      {pageLoading ? (
        <div className="flex w-full h-[40vh] justify-center items-center">
          <Spinner />
        </div>
      ) : (
        <div className="w-full min-h-screen flex flex-col justify-start gap-5">
          <div className="w-full flex justify-end gap-3">
            <Button
              label="Create Question"
              variant="secondary"
              onClick={() => navigate("/admin/psychometric-questions/create")}
              icon={<FiPlusCircle size={24} />}
            />
            <Button
            label="Create Psychometric Traits"
            variant="secondary"
            onClick={()=>navigate("/admin/psychometric-questions/traits/create")}
             icon={<FiPlusCircle size={24} />}
          />
          </div>
          <TableAdmin
            columns={columns}
            data={questionsList}
            editShow={true}
            deleteShow={false}
            viewShow={false}
            // onDelete={handleDelete}
            onEdit={handleEdit}
          />
        </div>
      )}
    </RootLayout>
  );
};

export default PsycometricQuestionsList;
