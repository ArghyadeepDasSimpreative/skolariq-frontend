import HtmlRenderer from "../../../components/HtmlRenderer";
import { getQuestionType } from "../../../utils";

const QuestionsModal = ({ questions }) => {
  console.log(questions)
  return (
    <div className="flex flex-col">
      <header className="text-2xl font-bold mb-4 text-gray-800">Questions List</header>
      <div className="flex flex-col max-h-[50vh] overflow-y-scroll p-4 bg-gray-100 rounded-md space-y-4">
        {questions?.map((question, index) => (
          <div key={index} className="flex flex-row justify-between space-y-2 pb-4 border-b border-dashed border-gray-400 last:border-none">
            <div className="grid grid-cols-[auto_1fr] gap-2 text-xl font-medium text-gray-800 max-w-[70%]">
              <span>{index + 1}.</span>
              <HtmlRenderer html={question.question_text} />
            </div>

            <span className="text-green-600">{getQuestionType(question.type)}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default QuestionsModal;
