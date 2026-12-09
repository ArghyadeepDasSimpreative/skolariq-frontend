export const HeaderQuestions = ({ questions }) => {
  return [
    <th
      key="language"
      className="border border-gray-300 bg-cyan-200 text-center font-semibold"
    >
      Language
    </th>,
    ...Array.from(questions).map((_, i) => (
      <th
        key={"q" + i}
        className="border border-gray-300 bg-cyan-200 text-center font-semibold"
      >
        {`Q${i + 1}`}
      </th>
    )),
    <th
      key="total"
      className="border border-gray-300 bg-cyan-200 text-center font-semibold"
    >
      Total
    </th>,
    <th
      key="percentage"
      className="border border-gray-300 bg-cyan-200 text-center font-semibold"
    >
      Percentage
    </th>,
  ];
};

export const Row = ({ student, sectionName }) => {
  const group = student.codingResultsGrouped?.find(
    (g) => g.section_name === sectionName
  );
  if (!group) {
    return (
      <>
        <td className="border border-gray-300 text-center">{""}</td>
        <td colSpan={group?.answers.length + 2 || 3} className="border border-gray-300"></td>
      </>
    );
  }
  const total = group.answers.reduce(
    (acc, ans) => acc + (ans.marks_obtained || 0),
    0
  );
  const language = group.answers[0]?.language || "";
  return (
    <>
      <td className="border border-gray-300 text-center">{language}</td>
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
