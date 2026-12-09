// import React from "react";

const DummyResultTable = () => {
  const results = [
    // ...exact dummy data from before
    {
      id: 1,
      student: "Alice",
      responses: [
        {
          section_name: "Aptitude",
          answers: [
            { level1: "Aptitude", level2: "Logical", level3: "Series", level4: "Number Series", marks_obtained: 2 },
            { level1: "Aptitude", level2: "Logical", level3: "Series", level4: "Alphabet Series", marks_obtained: 1 },
            { level1: "Aptitude", level2: "Logical", level3: "Coding-Decoding", level4: null, marks_obtained: 2 },
            { level1: "Aptitude", level2: "Logical", level3: "Analogy", level4: "", marks_obtained: 4 },
            { level1: "Aptitude", level2: "Logical", level3: "Blood Relations", level4: "Basic", marks_obtained: 0 },
            { level1: "Aptitude", level2: "Logical", level3: "Blood Relations", level4: "Basic", marks_obtained: 3 },
            { level1: "Aptitude", level2: "Logical", level3: "Syllogism", level4: "Two Statements", marks_obtained: 1 },
            { level1: "Aptitude", level2: "Logical", level3: "Syllogism", level4: "", marks_obtained: 1 },
          ],
        },
        {
          section_name: "Technical",
          answers: [
            { level1: "Technical", level2: "Database", level3: "SQL", level4: "Joins", marks_obtained: 1 },
            { level1: "Technical", level2: "Database", level3: "SQL", level4: "Subqueries", marks_obtained: 0 },
            { level1: "Technical", level2: "Database", level3: "Normalization", level4: "3NF", marks_obtained: 2 },
            { level1: "Technical", level2: "Database", level3: "Normalization", level4: "3NF", marks_obtained: 3 },
            { level1: "Technical", level2: "Database", level3: "Transactions", level4: null, marks_obtained: 4 },
            { level1: "Technical", level2: "Database", level3: "Transactions", level4: "ACID", marks_obtained: 4 },
            { level1: "Technical", level2: "Database", level3: "Indexes", level4: "B-Tree", marks_obtained: 1 },
            { level1: "Technical", level2: "Database", level3: "Indexes", level4: "", marks_obtained: 2 },
          ],
        },
      ],
    },
    {
      id: 2,
      student: "Bob",
      responses: [
        {
          section_name: "Aptitude",
          answers: [
            { level1: "Aptitude", level2: "Logical", level3: "Series", level4: "Number Series", marks_obtained: 2 },
            { level1: "Aptitude", level2: "Logical", level3: "Series", level4: "Alphabet Series", marks_obtained: 3 },
            { level1: "Aptitude", level2: "Logical", level3: "Coding-Decoding", level4: null, marks_obtained: 3 },
            { level1: "Aptitude", level2: "Logical", level3: "Analogy", level4: "", marks_obtained: 2 },
            { level1: "Aptitude", level2: "Logical", level3: "Blood Relations", level4: "Basic", marks_obtained: 3 },
            { level1: "Aptitude", level2: "Logical", level3: "Blood Relations", level4: "Basic", marks_obtained: 2 },
            { level1: "Aptitude", level2: "Logical", level3: "Syllogism", level4: "Two Statements", marks_obtained: 1 },
            { level1: "Aptitude", level2: "Logical", level3: "Syllogism", level4: "", marks_obtained: 3 },
          ],
        },
        {
          section_name: "Technical",
          answers: [
            { level1: "Technical", level2: "Database", level3: "SQL", level4: "Joins", marks_obtained: 3 },
            { level1: "Technical", level2: "Database", level3: "SQL", level4: "Subqueries", marks_obtained: 2 },
            { level1: "Technical", level2: "Database", level3: "Normalization", level4: "3NF", marks_obtained: 2 },
            { level1: "Technical", level2: "Database", level3: "Normalization", level4: "3NF", marks_obtained: 3 },
            { level1: "Technical", level2: "Database", level3: "Transactions", level4: null, marks_obtained: 1 },
            { level1: "Technical", level2: "Database", level3: "Transactions", level4: "ACID", marks_obtained: 3 },
            { level1: "Technical", level2: "Database", level3: "Indexes", level4: "B-Tree", marks_obtained: 2 },
            { level1: "Technical", level2: "Database", level3: "Indexes", level4: "", marks_obtained: 3 },
          ],
        },
      ],
    },
  ];

  const headerStructure = (() => {
    const structure = {};
    results.forEach(({ responses }) => {
      responses.forEach(({ section_name, answers }) => {
        if (!structure[section_name]) structure[section_name] = {};
        answers.forEach((ans) => {
          const l1 = ans.level1 || "";
          const l2 = ans.level2 || "";
          const l3 = ans.level3 || "";
          const l4 = ans.level4 !== null && ans.level4 !== undefined ? ans.level4 : "";
          if (!structure[section_name][l1]) structure[section_name][l1] = {};
          if (!structure[section_name][l1][l2]) structure[section_name][l1][l2] = {};
          if (!structure[section_name][l1][l2][l3]) structure[section_name][l1][l2][l3] = [];
          if (!structure[section_name][l1][l2][l3].includes(l4)) structure[section_name][l1][l2][l3].push(l4);
        });
      });
    });
    return structure;
  })();

  const getFlattenedHeaders = (structure) => {
    const flattened = [];
    Object.entries(structure).forEach(([section, l1s]) => {
      Object.entries(l1s).forEach(([l1, l2s]) => {
        Object.entries(l2s).forEach(([l2, l3s]) => {
          Object.entries(l3s).forEach(([l3, l4s]) => {
            l4s.forEach((l4) => {
              flattened.push({ section, level1: l1, level2: l2, level3: l3, level4: l4 });
            });
          });
        });
      });
    });
    return flattened;
  };

  const flattenedHeaders = getFlattenedHeaders(headerStructure);

  const groupHeadersBy = (headers, key) => {
    const grouped = {};
    headers.forEach((h) => {
      const k = h[key];
      if (!grouped[k]) grouped[k] = [];
      grouped[k].push(h);
    });
    return grouped;
  };

  const renderHeaders = () => {
    const sectionsRow = (() => {
      const grouped = groupHeadersBy(flattenedHeaders, "section");
      return Object.entries(grouped).map(([groupKey, groupItems]) => (
        <th
          key={groupKey}
          colSpan={groupItems.length}
          style={{
            fontWeight: 600,
            background: "#f3f6fa",
            fontSize: 15,
            borderBottom: "1px solid #c2c5c9",
            borderRight: "1px solid #e3e6e9",
          }}>
          {groupKey}
        </th>
      ));
    })();

    const buildHeaderRow = (items, key) => {
      const grouped = groupHeadersBy(items, key);
      return Object.entries(grouped).map(([groupKey, groupItems]) => {
        if (key === "level4") {
          return {
            name: groupKey,
            colSpan: 1,
          };
        }
        const nextKey = (key === "section") ? "level1"
          : (key === "level1") ? "level2"
            : (key === "level2") ? "level3"
              : (key === "level3") ? "level4"
                : null;
        const children = buildHeaderRow(groupItems, nextKey);
        const colSpan = children.reduce((sum, c) => sum + c.colSpan, 0);
        return {
          name: groupKey,
          colSpan,
          children,
        };
      });
    };

    const rows = [[], [], [], [], []];
    const headerNodes = buildHeaderRow(flattenedHeaders, "section");

    function fillRows(nodes, level) {
      nodes.forEach((node) => {
        rows[level].push(
          <th
            key={`${level}-${node.name}-${Math.random()}`} // random for uniqueness in deeply nested
            colSpan={node.colSpan}
            style={{
              fontWeight: 500,
              fontSize: 14,
              background: "#f9fafb",
              borderBottom: "1px solid #e5e7eb",
              borderRight: "1px solid #eee",
              minWidth: 70,
            }}>
            {node.name}
          </th>
        );
        if (node.children) {
          fillRows(node.children, level + 1);
        }
      });
    }
    fillRows(headerNodes, 0);

    return (
      <>
        <tr>
          <th rowSpan={5} style={{
            background: "#f3f6fa",
            fontWeight: 600,
            fontSize: 15,
            minWidth: 100,
            borderBottom: "1px solid #c2c5c9",
            borderRight: "1px solid #e3e6e9",
            position: "sticky", left: 0, zIndex: 2
          }}>
            Student
          </th>
          {/* {rows[0]} */}
        </tr>
        <tr>{rows[1]}</tr>
        <tr>{rows[2]}</tr>
        <tr>{rows[3]}</tr>
        <tr>{rows[4]}</tr>
      </>
    );
  };

  // Data map and rendering
  const getStudentMarksMap = (student) => {
    const marksMap = {};
    student.responses.forEach(({ section_name, answers }) => {
      answers.forEach(({ level1, level2, level3, level4, marks_obtained }) => {
        const key = [
          section_name || "",
          level1 || "",
          level2 || "",
          level3 || "",
          level4 !== null && level4 !== undefined ? level4 : "",
        ].join("|");
        marksMap[key] = (marksMap[key] || 0) + marks_obtained;
      });
    });
    return marksMap;
  };

  return (
    <div style={{
      overflowX: "auto",
      padding: "2rem 1rem",
      background: "#f6f8fa"
    }}>
      <table
        style={{
          borderCollapse: "collapse",
          background: "white",
          minWidth: "100%",
          boxShadow: "0 8px 24px rgba(27,39,94,0.06)",
          fontFamily: "Segoe UI, Arial, sans-serif"
        }}
      >
        <thead>
          {renderHeaders()}
        </thead>
        <tbody>
          {results.map((student, idx) => {
            const marksMap = getStudentMarksMap(student);
            return (
              <tr
                key={student.id}
                style={{
                  background: idx % 2 ? "#fbfcfd" : "#fff",
                  fontSize: 13,
                  color: "#27364e"
                }}
              >
                <td style={{
                  fontWeight: 500,
                  background: "#f6f8fb",
                  borderBottom: "1px solid #e5e7eb",
                  borderRight: "1px solid #eee",
                  position: "sticky", left: 0, zIndex: 1
                }}>
                  {student.student}
                </td>
                {flattenedHeaders.map(({ section, level1, level2, level3, level4 }, i) => {
                  const key = [section, level1, level2, level3, level4].join("|");
                  const marks = marksMap[key] ?? "";
                  return (
                    <td
                      key={i}
                      style={{
                        textAlign: "center",
                        borderBottom: "1px solid #e5e7eb",
                        borderRight: "1px solid #eee",
                        padding: "5px 8px",
                        fontWeight: 400,
                        background: "#fff",
                      }}
                    >
                      {marks !== "" ? marks : ""}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default DummyResultTable;
