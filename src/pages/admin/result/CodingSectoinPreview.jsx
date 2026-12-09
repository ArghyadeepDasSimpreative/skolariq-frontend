import React from "react";

const CodingSectionPreview = ({ sectionName, studentsResults }) => {
  // Get all unique question IDs for this section
  const questionIds = [];
  studentsResults.forEach(stu => {
    stu.codingResultsGrouped?.forEach(sec => {
      if (sec.section_name === sectionName) {
        sec.answers.forEach(ans => {
          if (!questionIds.includes(ans.question_id)) questionIds.push(ans.question_id);
        });
      }
    });
  });

  return (
    <div className="mt-6">
      <h3 className="font-medium">{sectionName} (Coding)</h3>
      <table className="border-collapse border border-gray-300 text-xs w-full mt-1">
        <thead>
          <tr className="bg-gray-100">
            <th className="border p-1">Language</th>
            {questionIds.map((qid, idx) => (
              <th key={qid} className="border p-1">{`Q${idx + 1}`}</th>
            ))}
            <th className="border p-1">Total</th>
            <th className="border p-1">Percentage</th>
          </tr>
        </thead>
        <tbody>
          {studentsResults.map(stu => {
            const sec = stu.codingResultsGrouped?.find(s => s.section_name === sectionName);
            const answers = sec?.answers || [];
            const marksByQ = questionIds.map(qid =>
              answers.filter(ans => ans.question_id === qid).reduce((sum, ans) => sum + (ans.marks_obtained || 0), 0)
            );
            const total = marksByQ.reduce((a, b) => a + b, 0);

            return (
              <tr key={stu.student?.id}>
                <td className="border p-1">{answers[0]?.language || ""}</td>
                {marksByQ.map((m, idx) => (
                  <td key={idx} className="border p-1">{m}</td>
                ))}
                <td className="border p-1 font-semibold">{total}</td>
                <td className="border p-1">{""}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default CodingSectionPreview;
