import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import RootLayout from "../../../components/RootLayout";
import Button from "../../../components/Button";
import CustomSelect from "../../../components/Select";
import Spinner from "../../../components/Spinner";
import { fetchInstitutes } from "../../../api/institute/instituteApi";
import {
    fetchTraits,
    fetchPsycometricAnswers,
} from "../../../api/psycometric/psycometricApi";
import {
    getPsycometricQuestionDetails,
    updatePsycometricQuestion,
} from "../../../api/question/questionApi";
import { toast } from "react-toastify";

const EditPsycometricQuestion = () => {
    const navigate = useNavigate();
    const { id } = useParams();

    const [pageLoading, setPageLoading] = useState(true);
    const [institutes, setInstitutes] = useState([]);
    const [traits, setTraits] = useState([]);
    const [answers, setAnswers] = useState([]);
    const [form, setForm] = useState({
        child_institute_id: null,
        traitIds: [],
        question_type: "",
        question_text: "",
        options: [],
    });
    const [errors, setErrors] = useState({});
    const [submitLoading, setSubmitLoading] = useState(false);

    // Fetch initial data + existing question details
    useEffect(() => {
        const fetchInitialData = async () => {
            try {
                const resInst = await fetchInstitutes();
                const [resTraits, resAnswers, resQuestion] = await Promise.all([
                    fetchTraits(),
                    fetchPsycometricAnswers(),
                    getPsycometricQuestionDetails(id),
                ]);
                console.log("PSYCHOMETRIC ANSWERS RESPONSE:", resAnswers);

                if (resInst.success) setInstitutes(resInst.data.rows);

                if (resTraits.success) {
                    setTraits(
                        resTraits.rows.map((item) => ({
                            id: item.id,
                            name: `${item.parameter}-${item.model}`,
                        }))
                    );
                }

                if (resAnswers.success) {
                    setAnswers(resAnswers.data);
                }

                if (resQuestion?.data) {
                    const q = resQuestion.data;
                    setForm({
                        child_institute_id: q.child_institute_id,
                        traitIds: q.traits.map((t) => t.id),
                        question_type: q.question_type,
                        question_text: q.question_text,
                        options: JSON.parse(q.options),
                    });
                }
            } catch (err) {
                console.error(err);
                toast.error("Failed to load question details");
            } finally {
                setPageLoading(false);
            }
        };

        if (id) fetchInitialData();
    }, [id]);

    const validateForm = () => {
        const newErrors = {};
        let isValid = true;

        if (!form.child_institute_id) {
            newErrors.child_institute_id = "Select an institute";
            toast.error(newErrors.child_institute_id);
            isValid = false;
        }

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

        setErrors(newErrors);
        return isValid;
    };

    const handleSubmit = async () => {
        if (!validateForm()) return;
        try {
            setSubmitLoading(true);
            const payload = {
                child_institute_id: form.child_institute_id,
                traitIds: form.traitIds,
                question_type: form.question_type,
                question_text: form.question_text,
                options: JSON.stringify(form.options),
            };
            await updatePsycometricQuestion(id, payload);
            toast.success("Psychometric question updated successfully.");
            setTimeout(() => navigate(-1), 1000);
        } catch (err) {
            console.error(err);
            toast.error("Failed to update question");
        } finally {
            setSubmitLoading(false);
        }
    };

    if (pageLoading)
        return (
            <RootLayout title="Edit Psychometric Question">
                <div className="w-full h-[40vh] flex justify-center items-center">
                    <Spinner />
                </div>
            </RootLayout>
        );

    return (
        <RootLayout title="Edit Psychometric Question">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6">
                {/* Institute Select */}
                <CustomSelect
                    data={institutes}
                    config={{ key: "child_institute_id", label: "name" }}
                    label="Institute"
                    defaultValue={
                        form.child_institute_id
                            ? {
                                value: form.child_institute_id,
                                label:
                                    institutes.find(
                                        (i) => i.child_institute_id === form.child_institute_id
                                    )?.name || "",
                            }
                            : null
                    }
                    onSelect={(option) =>
                        setForm({ ...form, child_institute_id: option?.value || null })
                    }
                    error={errors.child_institute_id}
                />

                {/* Traits Select */}
                <CustomSelect
                    data={traits}
                    config={{ key: "id", label: "name" }}
                    label="Traits"
                    isMulti={true}
                    defaultValue={form.traitIds.map((id) => {
                        const t = traits.find((t) => t.id === id);
                        return t ? { value: t.id, label: t.name } : null;
                    })}
                    onSelect={(options) =>
                        setForm({
                            ...form,
                            traitIds: options ? options.map((o) => o.value) : [],
                        })
                    }
                    error={errors.traitIds}
                />

                {/* Question Type Select */}
                <CustomSelect
                    data={[
                        { id: "1", name: "Reverse" },
                        { id: "2", name: "Direct" },
                    ]}
                    config={{ key: "id", label: "name" }}
                    label="Question Type"
                    defaultValue={
                        form.question_type
                            ? {
                                value: form.question_type,
                                label: form.question_type === "1" ? "Reverse" : "Direct",
                            }
                            : null
                    }
                    onSelect={(option) =>
                        setForm({ ...form, question_type: option?.value || "" })
                    }
                    error={errors.question_type}
                />

                {/* Question Text */}
                <div className="col-span-1 sm:col-span-2 lg:col-span-2">
                    <label className="block mb-2 font-medium text-gray-700">
                        Question Text
                    </label>
                    <textarea
                        className="w-full border border-slate-400 rounded p-2 min-h-[100px]"
                        value={form.question_text}
                        onChange={(e) =>
                            setForm({ ...form, question_text: e.target.value })
                        }
                    />
                    {errors.question_text && (
                        <p className="text-red-500 text-sm">{errors.question_text}</p>
                    )}
                </div>

                {/* Answers List */}
                <div className="col-span-1 sm:col-span-2 lg:col-span-2">
                    <label className="block mb-2 font-medium text-gray-700">Answers</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-3">
                        {answers.map((ans) => (
                            <div
                                key={ans.id}
                                className="border border-slate-400 rounded p-3 !text-sm bg-slate-100"
                            >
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

                {/* Submit */}
                <div className="col-span-1 sm:col-span-2 lg:col-span-2">
                    <Button
                        label="Update Question"
                        onClick={handleSubmit}
                        variant="primary"
                        isLoading={submitLoading}
                    />
                </div>
            </div>
        </RootLayout>
    );
};

export default EditPsycometricQuestion;
