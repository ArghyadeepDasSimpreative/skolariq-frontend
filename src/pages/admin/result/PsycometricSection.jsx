import React from "react";

export const HeaderTraits = ({ traits }) => {
  return [
    ...Array.from(traits).map((trait, i) => (
      <th
        key={"trait-" + i}
        className="border border-gray-300 bg-green-200 text-center font-semibold"
      >
        {trait}
      </th>
    )),
    <th
      key="avg"
      className="border border-gray-300 bg-green-200 text-center font-semibold"
    >
      Average
    </th>,
  ];
};

export const Row = ({ student, sectionName }) => {
  const group = student.psychometricResultsGrouped?.find(
    (g) => g.section_name === sectionName
  );
  if (!group) {
    return (
      <>
        <td colSpan={(group?.answers.length || 1) + 1} className="border border-gray-300"></td>
      </>
    );
  }
  const traitsSet = new Set();
  group.answers.forEach((ans) => {
    (ans.traits || "Unknown")
      .split(",")
      .map((t) => t.trim())
      .forEach((t) => traitsSet.add(t));
  });
  const traitsArray = Array.from(traitsSet);
  const scores = traitsArray.map((trait) =>
    group.answers
      .filter((ans) => ans.traits && ans.traits.split(",").map((t) => t.trim()).includes(trait))
      .reduce((acc, ans) => acc + (ans.marks_obtained || 0), 0)
  );
  const total = group.answers.reduce((acc, ans) => acc + (ans.marks_obtained || 0), 0);

  return (
    <>
      {scores.map((score, i) => (
        <td key={i} className="border border-gray-300 text-center">
          {score}
        </td>
      ))}
      <td className="border border-gray-300 text-center font-semibold">{total}</td>
    </>
  );
};
