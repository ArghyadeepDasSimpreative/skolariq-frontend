import React from "react";

// First levels header row (level1 and level2)
export const HeaderLevels = ({ questions }) => {
  const questionsArr = Array.from(questions);
  // TODO: Implement complex grouping by levels 1 & 2 with colspans. For demo, single colspan
  return [
    <th key="questions" colSpan={questionsArr.length} className="border border-gray-300 bg-blue-200 text-center font-semibold">
      Questions
    </th>,
    <th key="total" className="border border-gray-300 bg-blue-200 text-center font-semibold">
      Total
    </th>,
    <th key="avg" className="border border-gray-300 bg-blue-200 text-center font-semibold">
      Average
    </th>,
  ];
};

// Second header levels row (level3 and level4)
export const HeaderLevels2 = ({ questions }) => {
  // Render blank cells for demo
  const questionsArr = Array.from(questions);
  return [
    ...questionsArr.map((_, idx) => (
      <th key={"lvl2-" + idx} className="border border-gray-300 bg-blue-100"></th>
    )),
    <th className="border border-gray-300 bg-blue-100"></th>,
    <th className="border border-gray-300 bg-blue-100"></th>,
  ];
};

export const Row = ({ student, sectionName }) => {
  const group = student.aptitudeResultsGrouped?.find(
    (g) => g.section_name === sectionName
  );
  if (!group) {
    return (
      <>
        <td colSpan={group?.answers.length + 2 || 3} className="border border-gray-300"></td>
      </>
    );
  }
  const total = group.answers.reduce(
    (acc, ans) => acc + (ans.marks_obtained || 0),
    0
  );
  return (
    <>
      {group.answers.map((ans, i) => (
        <td key={i} className="border border-gray-300 text-center">
          {ans.marks_obtained || 0}
        </td>
      ))}
      <td className="border border-gray-300 text-center font-semibold">{total}</td>
      <td className="border border-gray-300 text-center">{""}</td>
    </>
  );
};
