import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import RootLayout from "../../../components/RootLayout";
import Button from "../../../components/Button";
import CustomSelect from "../../../components/Select";
import Spinner from "../../../components/Spinner";
import { fetchInstitutes } from "../../../api/institute/instituteApi";
import { fetchTraits, fetchPsycometricAnswers } from "../../../api/psycometric/psycometricApi";
import { createPsycometricQuestion } from "../../../api/question/questionApi";
import { toast } from "react-toastify";

const CreatePsycometricQuestion = () => {
  const navigate = useNavigate();
  const [pageLoading, setPageLoading] = useState(true);
  const [institutes, setInstitutes] = useState([]);
  const [traits, setTraits] = useState([]);
  const [form, setForm] = useState({
    child_institute_id: null,
    traitIds: [],
    question_type: "",
    question_text: "",
    options: ["", "", "", "", ""],
  });
  const [answers, setAnswers] = useState([]);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const resInst = await fetchInstitutes();

        const [resTraits, resAnswers] = await Promise.all([
          fetchTraits(),
          fetchPsycometricAnswers()
        ]);

        if (resInst.success) setInstitutes(resInst.data.rows);

        if (resTraits.success) {
          setTraits(
            resTraits.rows.map((item) => ({
              id: item.id,
              name: `${item.parameter}-${item.model}`
            }))
          );
        }

        if (resAnswers.success) {
          setAnswers(resAnswers.data); // make sure you have a state: const [answers, setAnswers] = useState([])
        }
      } catch (err) {
        console.error(err);
      } finally {
        setPageLoading(false);
      }
    };

    fetchInitialData();
  }, []);

  const handleOptionChange = (index, value) => {
    const newOptions = [...form.options];
    newOptions[index] = value;
    setForm({ ...form, options: newOptions });
  };

  const validateForm = () => {
    const newErrors = {};
    let isValid = true;

    // if (!form.child_institute_id) {
    //   newErrors.child_institute_id = "Select an institute";
    //   toast.error(newErrors.child_institute_id);
    //   isValid = false;
    // }

    if (!Array.isArray(form.traitIds) || form.traitIds.length === 0) {
      newErrors.traitIds = "Select at least one trait";
      toast.error(newErrors.traitIds);
      isValid = false;
    }

    if (!form.question_type) {
      newErrors.question_type = "Select question type";
      toast.error(newErrors.question_type);
      isValid = false;
    }

    if (!form.question_text || form.question_text.trim() === "") {
      newErrors.question_text = "Enter question text";
      toast.error(newErrors.question_text);
      isValid = false;
    }

    // if (!Array.isArray(form.options) || form.options.length !== 5 || form.options.some((opt) => !opt.trim())) {
    //   newErrors.options = "All 5 options must be filled";
    //   toast.error(newErrors.options);
    //   isValid = false;
    // }

    setErrors(newErrors);
    return isValid;
  };


  const handleSubmit = async () => {
    if (!validateForm()) return;
    try {
      const payload = {
        child_institute_id: JSON.parse(localStorage.getItem("userData")).selectedInstituteId,
        traitIds: form.traitIds,
        question_type: form.question_type,
        question_text: form.question_text,
        options: JSON.stringify([1,2,3,4,5]),
      };
      await createPsycometricQuestion(payload);
      toast.success("Psychometric question created successfully.");
      setTimeout(() => navigate(-1), 1000);
    } catch (err) {
      console.error(err);
    }
  };

  const getSelectedInsitituteName = () => {
    let selectedInstituteId = JSON.parse(localStorage.getItem("userData")).selectedInstituteId;
    const instituteFound = institutes.find(institute => {
      console.log(selectedInstituteId == institute.child_institute_id);
      return institute.child_institute_id == parseInt(selectedInstituteId)
    })
    console.log("institute found is ", instituteFound)
    return instituteFound.name
  }

  if (pageLoading)
    return (
      <RootLayout title="Create Psychometric Question">
        <div className="w-full h-[40vh] flex justify-center items-center">
          <Spinner />
        </div>
      </RootLayout>
    );

  return (
    <RootLayout title="Create Psychometric Question">
      <span className="bg-blue-500 text-white font-semibold px-4 py-1 rounded-xl text-md my-10">Adding question for {getSelectedInsitituteName()}</span>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6">

        {/* <CustomSelect
          data={institutes}
          config={{ key: "child_institute_id", label: "name" }}
          label="Institute"
          value={
            form.child_institute_id
              ? {
                  value: form.child_institute_id,
                  label: institutes.find((i) => i.child_institute_id === form.child_institute_id)?.name,
                }
              : null
          }
          onSelect={(option) => setForm({ ...form, child_institute_id: option?.value || null })}
          error={errors.child_institute_id}
        /> */}



        <CustomSelect
          data={traits}
          config={{ key: "id", label: "name" }}
          label="Traits"
          isMulti={true}
          value={form.traitIds.map((id) => ({
            value: id,
            label: traits.find((t) => t.id === id)?.name,
          }))}
          onSelect={(options) => setForm({ ...form, traitIds: options ? options.map((o) => o.value) : [] })}
          error={errors.traitIds}
        />

        <CustomSelect
          data={[
            { id: "1", name: "Reverse" },
            { id: "2", name: "Direct" },
          ]}
          config={{ key: "id", label: "name" }}
          label="Question Type"
          value={
            form.question_type
              ? { value: form.question_type, label: form.question_type === "1" ? "Type 1" : "Type 2" }
              : null
          }
          onSelect={(option) => setForm({ ...form, question_type: option?.value || "" })}
          error={errors.question_type}
        />

        <div className="col-span-1 sm:col-span-2 lg:col-span-2">
          <label className="block mb-2 font-medium text-gray-700">Question Text</label>
          <textarea
            className="w-full border border-slate-400 rounded p-2 min-h-[100px]"
            value={form.question_text}
            onChange={(e) => setForm({ ...form, question_text: e.target.value })}
          />
          {errors.question_text && <p className="text-red-500 text-sm">{errors.question_text}</p>}
        </div>

        {/* {form.options.map((opt, idx) => (
          <div key={idx} className="col-span-1">
            <label className="block mb-2 font-medium text-gray-700">Option {idx + 1}</label>
            <textarea
              className="w-full border border-slate-400 rounded p-2 min-h-[60px]"
              value={opt}
              onChange={(e) => handleOptionChange(idx, e.target.value)}
            />
          </div>
        ))} */}

        {/* Answers List */}
        <div className="col-span-1 sm:col-span-2 lg:col-span-2">
          <label className="block mb-2 font-medium text-gray-700">Answers</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-3">
            {answers.map((ans) => (
              <div key={ans.id} className="border border-slate-400 rounded p-3 !text-sm bg-slate-100">
                <p className="text-sm">
                  <span className="font-semibold">Order:</span> {ans.order}
                </p>
                <p className="text-sm">
                  <span className="font-semibold">Option:</span> {ans.option}
                </p>
              </div>
            ))}
          </div>
        </div>

        {errors.options && <p className="text-red-500 text-sm col-span-2">{errors.options}</p>}

        <div className="col-span-1 sm:col-span-2 lg:col-span-2">
          <Button label="Create Question" onClick={handleSubmit} variant="primary" />
        </div>
      </div>
    </RootLayout>
  );
};

export default CreatePsycometricQuestion;
