import { useState } from "react";
import InputField from "./InputField";
import Button from "./Button";
import CustomSelect from "./Select";
import { toast } from "react-toastify";

const questionTypes = [
  { id: 1, label: "MCQ", value: "MCQ" },
  { id: 2, label: "Multiple Correct", value: "multiple_correct" },
  { id: 3, label: "Fill in the blanks", value: "fill" },
  { id: 4, label: "Grouped Question", value: "grouped" },
  { id: 5, label: "Coding Question", value: "code" },
];

const questionSelectConfig = {
  key: "value",
  label: "label",
};

export default function AutoSelectQuestions({ data, handleSetData }) {
  // console.log("Data in AutoSelectQuestions:", data);

  const getNumberOfQuestions = (questions, type) => {
    if (!questions) return 0;
    const difficultyType = type.toLowerCase();
    return questions.reduce((count, question) => {
      if (question.difficulty && question.difficulty.toLowerCase() === difficultyType) {
        return count + 1;
      }
      return count;
    }, 0);
  };

  const getTotalMarks = (questions) => {
    return questions.reduce((total, question) => {
      return total + (question.marks || 0);
    }, 0);
  };

  const [numberOfQuestions, setNumberOfQuestions] = useState({
    easy: data.easy_question_no ?? getNumberOfQuestions(data.questions, 'easy'),
    medium: data.medium_question_no ?? getNumberOfQuestions(data.questions, 'medium'),
    hard: data.hard_question_no ?? getNumberOfQuestions(data.questions, 'hard'),
  });

  const [selectedTypes, setSelectedTypes] = useState(questionTypes.map(type => {
    // console.log("data.question_type is ", data.questions.some(q => 
    // {
    //   console.log( q.difficulty?.toLowerCase(), " and ",type.value?.toLowerCase())
    //   return true
    // }
    // ))
    if (data.question_type?.includes(type.value)) {
      return type
    }
    else return
  }) || []);
  const [marks, setMarks] = useState(
    data.total_marks_auto ?? getTotalMarks(data.questions)
  );


  const handleChange = (e) => {
    const { name, value } = e.target;
    setNumberOfQuestions((prev) => ({
      ...prev,
      [name]: Number(value),
    }));
  };

  const handleData = () => {
    const complexity = [];
    if (numberOfQuestions.easy > 0) complexity.push("easy");
    if (numberOfQuestions.medium > 0) complexity.push("medium");
    if (numberOfQuestions.hard > 0) complexity.push("hard");
    // console.log(selectedTypes)
    const payload = {
      question_type: selectedTypes.filter(type => type != null).map((item) => item.value),
      complexity,
      easy_question_no: numberOfQuestions.easy,
      medium_question_no: numberOfQuestions.medium,
      hard_question_no: numberOfQuestions.hard,
      total_marks_auto: marks
    };

    console.log("Formatted Payload:", payload);
    handleSetData(payload);
    toast.success("The data for automatic question upload has been set.")
  };

  console.log(data)

  return (
    <div className="w-full p-4 bg-white rounded-lg shadow space-y-4 max-w-lg border border-slate-100">
      <div className="p-2 rounded-md bg-yellow-200 text-yellow-900 border-2 border-yellow-700 mt-4">Note : Make sure you click the confirm button before proceeding. Unless the values will not get saved.</div>
      <CustomSelect
        config={questionSelectConfig}
        data={questionTypes}
        label={"Please choose question types"}
        isMulti={true}
        defaultValue={selectedTypes}
        onSelect={setSelectedTypes}
        width="100%"
      />

      <InputField
        label="Number of Easy Questions"
        name="easy"
        type="number"
        value={numberOfQuestions.easy}
        onChange={handleChange}
      />
      <InputField
        label="Number of Medium Questions"
        name="medium"
        type="number"
        value={numberOfQuestions.medium}
        onChange={handleChange}
      />
      <InputField
        label="Number of Hard Questions"
        name="hard"
        type="number"
        value={numberOfQuestions.hard}
        onChange={handleChange}
      />
      <InputField
        label="Total Marks"
        name={"marks"}
        value={marks}
        onChange={e => setMarks(e.target.value)}
      />

      <Button label="Confirm" onClick={handleData} />
    </div>
  );
}
