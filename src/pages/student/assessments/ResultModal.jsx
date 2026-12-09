function ResultModal({ resultDetails, onClose }) {
    console.log("result details is ", resultDetails)
  return (
    <div className="p-6 max-w-md mx-auto bg-white rounded-xl">
      <h2 className="text-2xl font-bold text-gray-600 mb-4 text-center">Exam Result</h2>
      <div className="mb-4 text-center">
        <p className="text-black text-xl">
          <span className="font-semibold text-black">Exam Name:</span> Mid-Term Assessment
        </p>
      </div>
      <div className="space-y-2 text-lg text-black">
        <p>
          <span className="font-semibold text-orange-500">Student Name:</span> {resultDetails.name}
        </p>
        <p>
          <span className="font-semibold text-orange-500">Phone Number:</span> {resultDetails.phone_number}
        </p>
        <p>
          <span className="font-semibold text-orange-500">Total Marks:</span> {resultDetails.total_marks}
        </p>
      </div>
      <button>See</button>
    </div>
  );
}

export default ResultModal;
