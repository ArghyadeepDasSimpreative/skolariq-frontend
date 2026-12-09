export default function ResultPopup({ result }) {
  return (
    <div className="p-4 min-w-[800px] grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
      {result.map((student, idx) => (
        <div
          key={idx}
          className="bg-white border border-zinc-400 rounded-xl shadow p-4 hover:shadow-md transition"
        >
          <h2 className="text-xl font-semibold text-slate-600 mb-2">Student Result</h2>
          <div className="text-lg text-black space-y-1">
            <p>
              <span className="font-semibold text-orange-500">Student ID:</span> {student.student_id}
            </p>
            <p>
              <span className="font-semibold text-orange-500">Name:</span> {student.name}
            </p>
            <p>
              <span className="font-semibold text-orange-500">Phone:</span> {student.phone_number}
            </p>
            <p>
              <span className="font-semibold text-orange-500">Total Marks:</span> {student.total_marks}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
