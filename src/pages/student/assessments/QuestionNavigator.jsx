import clsx from 'clsx';

const QuestionNavigator = ({ questions, activeQuestion, onSelectQuestion, loading }) => {
   
    const total = questions.length;

    const answered = questions.filter(q => q.answered === true).length;
    const flagged = questions.filter(q => q.flagged === true).length;
    const visited = questions.filter(q =>
        q.answered === true || q.flagged === true || q.visitStatus === 'visited'
    ).length;

    const notVisited = total - visited;
    const notAnswered = total - answered;
    return (
        <div className="p-4 space-y-4">
            <div className="text-sm bg-white p-5 rounded-xl shadow-md space-y-4 w-full max-w-md">
                <div className="flex justify-between items-center">
                    <span className="text-gray-700 font-medium">Total</span>
                    <span className="bg-orange-500 text-white w-7 h-7 flex justify-center items-center rounded-full">{total}</span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-gray-700 font-medium">Visited</span>
                    <span className="bg-gray-500 text-white w-7 h-7 flex justify-center items-center rounded-full">{visited}</span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-gray-700 font-medium">Not Visited</span>
                    <span className="bg-gray-300 text-gray-800 w-7 h-7 flex justify-center items-center rounded-full">{notVisited}</span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-gray-700 font-medium">Answered</span>
                    <span className="bg-green-500 text-white w-7 h-7 flex justify-center items-center rounded-full">{answered}</span>
                </div>
                <div className="flex justify-between items-center">
                    <span className="text-gray-700 font-medium">Flagged</span>
                    <span className="bg-red-500 text-white w-7 h-7 flex justify-center items-center rounded-full">{flagged}</span>
                </div>
            </div>


            <div className="grid grid-cols-3 gap-4 p-4">
                {questions?.map((q, index) => (
                    <button
                        key={q.id}
                        onClick={() => !loading && onSelectQuestion(index)}
                        className={clsx(
                            'w-10 h-10 rounded-md text-sm font-semibold flex items-center justify-center cursor-pointer',
                            activeQuestion === index
                                ? 'bg-[#F8961D] text-white '
                                : q.flagged
                                    ? 'bg-red-500 text-white border-red-500'
                                    : q.answered ? "bg-green-500 text-white" : q.visitStatus == "visited" ? 'bg-gray-400 text-black hover:bg-gray-500' : 'bg-gray-200 text-black hover:bg-gray-300',
                            loading && 'cursor-not-allowed opacity-50'
                        )}
                        title={`Question ${index + 1}${q.flagged ? ' (Flagged)' : ''}`}
                    >
                        {index + 1}
                    </button>
                ))}
            </div>
        </div>
    );
};

export default QuestionNavigator;
