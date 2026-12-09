// import React, { useEffect, useRef } from "react";
// import { fetchTraits } from "../../../api/psycometric/psycometricApi";


// const NestedMarksTable = ({
//   studentsData,
//   filteredSectionNames,
//   studentsMetaMap = {}, // optional, keeps full backward compatibility
// }) => {
//   console.log("students data is ", studentsData, "filtered sections are ", filteredSectionNames);
//   const tableRef = useRef(null);
//   const [allTraits, setAllTraits] = React.useState([]);
//   const [loading, setLoading] = React.useState(false);

//   console.log(
//     "studentsData in NestedMarksTable:",
//     filteredSectionNames,
//     studentsData
//   );

//   const { headerStructure, codingQuestionsBySection, filteredStudentsData } =
//     React.useMemo(() => {
//       const structure = {};
//       const codingQuestionsBySection = {};

//       const filteredStudentsData = studentsData
//         .map((studentObj) => ({
//           ...studentObj,
//           responses: (studentObj.responses || []).filter((section) =>
//             filteredSectionNames.includes(section.section_name)
//           ),
//         }))
//         .filter((studentObj) => studentObj.responses.length > 0);

//       console.log("filteredStudentsData:", filteredStudentsData);

//       filteredStudentsData.forEach((studentObj) => {
//         const responses = studentObj.responses || [];

//         responses.forEach((section) => {
//           const sectionName = section.section_name;
//           if (!structure[sectionName]) structure[sectionName] = {};

//           (section.answers || []).forEach((ans) => {
//             const hasAnyLevel =
//               (ans.level1 && ans.level1 !== "") ||
//               (ans.level2 && ans.level2 !== "") ||
//               (ans.level3 && ans.level3 !== "") ||
//               (ans.level4 && ans.level4 !== "");

//             // Coding questions (no level1-4 populated)
//             if (!hasAnyLevel) {
//               if (!codingQuestionsBySection[sectionName]) {
//                 codingQuestionsBySection[sectionName] = [];
//               }
//               const qid = ans.question_id ?? ans.id ?? null;
//               if (
//                 qid !== null &&
//                 !codingQuestionsBySection[sectionName].includes(qid)
//               ) {
//                 codingQuestionsBySection[sectionName].push(qid);
//               }
//               return;
//             }

//             const l1 = ans.level1 || "";
//             const l2 = ans.level2 || "";
//             const l3 = ans.level3 || "";
//             const l4 = ans.level4 ?? "";

//             if (!structure[sectionName][l1]) structure[sectionName][l1] = {};
//             if (!structure[sectionName][l1][l2])
//               structure[sectionName][l1][l2] = {};
//             if (!structure[sectionName][l1][l2][l3])
//               structure[sectionName][l1][l2][l3] = [];

//             if (!structure[sectionName][l1][l2][l3].includes(l4)) {
//               structure[sectionName][l1][l2][l3].push(l4);
//             }
//           });
//         });
//       });

//       return {
//         headerStructure: structure,
//         codingQuestionsBySection,
//         filteredStudentsData,
//       };
//     }, [studentsData, filteredSectionNames]);

//   const flattenedHeaders = React.useMemo(() => {
//     const arr = [];

//     Object.entries(headerStructure).forEach(([section, l1s]) => {
//       Object.entries(l1s).forEach(([l1, l2s]) => {
//         Object.entries(l2s).forEach(([l2, l3s]) => {
//           Object.entries(l3s).forEach(([l3, l4s]) => {
//             l4s.forEach((l4) => {
//               arr.push({
//                 section,
//                 level1: l1,
//                 level2: l2,
//                 level3: l3,
//                 level4: l4,
//                 meta: { coding: false, remarks: false },
//               });
//             });
//           });
//         });
//       });

//       // coding questions for this section
//       if (
//         codingQuestionsBySection[section] &&
//         codingQuestionsBySection[section].length > 0
//       ) {
//         const qids = codingQuestionsBySection[section];
//         qids.forEach((qid, idx) => {
//           arr.push({
//             section,
//             level1: `Q${idx + 1}`,
//             level2: "",
//             level3: "",
//             level4: "",
//             meta: {
//               coding: true,
//               remarks: false,
//               question_id: qid,
//               qIndex: idx + 1,
//             },
//           });
//         });
//       }

//       // remarks per section
//       arr.push({
//         section,
//         level1: "Remarks",
//         level2: "",
//         level3: "",
//         level4: "",
//         meta: { coding: false, remarks: true },
//       });
//     });

//     // sections that are pure coding (no levels)
//     Object.keys(codingQuestionsBySection).forEach((section) => {
//       if (!headerStructure[section]) {
//         const qids = codingQuestionsBySection[section];
//         qids.forEach((qid, idx) => {
//           arr.push({
//             section,
//             level1: `Q${idx + 1}`,
//             level2: "",
//             level3: "",
//             level4: "",
//             meta: {
//               coding: true,
//               remarks: false,
//               question_id: qid,
//               qIndex: idx + 1,
//             },
//           });
//         });
//         arr.push({
//           section,
//           level1: "Remarks",
//           level2: "",
//           level3: "",
//           level4: "",
//           meta: { coding: false, remarks: true },
//         });
//       }
//     });

//     return arr;
//   }, [headerStructure, codingQuestionsBySection]);

//   const groupHeadersBy = (headers, key) => {
//     const grouped = {};
//     headers.forEach((h) => {
//       const val = h[key];
//       grouped[val] = grouped[val] || [];
//       grouped[val].push(h);
//     });
//     return grouped;
//   };

//   const renderHeaders = () => {
//     const buildHeaderRow = (items, key) => {
//       const grouped = groupHeadersBy(items, key);
//       return Object.entries(grouped).map(([val, groupItems]) => {
//         if (key === "level4") {
//           return { name: val, colSpan: 1 };
//         }
//         const nextKey =
//           key === "section"
//             ? "level1"
//             : key === "level1"
//             ? "level2"
//             : key === "level2"
//             ? "level3"
//             : key === "level3"
//             ? "level4"
//             : null;
//         const children = buildHeaderRow(groupItems, nextKey);
//         const colSpan = children.reduce((sum, c) => sum + c.colSpan, 0);
//         return { name: val, colSpan, children };
//       });
//     };

//     const rows = [[], [], [], [], []];
//     const headerNodes = buildHeaderRow(flattenedHeaders, "section");
//     function fillRows(nodes, level) {
//       nodes.forEach((node, i) => {
//         rows[level].push(
//           <th
//             key={`${level}-${i}-${node.name}`}
//             colSpan={node.colSpan}
//             style={{
//               fontWeight: 600,
//               fontSize: 16,
//               background: "#f9fafb",
//               borderBottom: "1px solid #e5e7eb",
//               borderRight: "1px solid #eee",
//               minWidth: 140,
//               whiteSpace: "nowrap",
//               padding: "10px 22px",
//             }}
//           >
//             {node.name}
//           </th>
//         );
//         if (node.children) fillRows(node.children, level + 1);
//       });
//     }
//     fillRows(headerNodes, 0);

//     return (
//       <>
//         <tr>
//           {/* Student column header (sticky) */}
//           <th
//             rowSpan={5}
//             style={{
//               background: "#f3f6fa",
//               fontWeight: 700,
//               fontSize: 14,
//               minWidth: 180,
//               borderBottom: "1px solid #c2c5c9",
//               borderRight: "1px solid #e3e6e9",
//               position: "sticky",
//               left: 0,
//               zIndex: 2,
//               padding: "10px 18px",
//               textAlign: "left",
//             }}
//           >
//             Student
//           </th>
//           {/* New simple metadata columns (rowSpan=5, separate columns) */}
//           <th
//             rowSpan={5}
//             style={{
//               background: "#f9fafb",
//               fontWeight: 600,
//               fontSize: 13,
//               minWidth: 140,
//               borderBottom: "1px solid #e5e7eb",
//               borderRight: "1px solid #eee",
//               padding: "10px 12px",
//             }}
//           >
//             Dept
//           </th>
//           <th
//             rowSpan={5}
//             style={{
//               background: "#f9fafb",
//               fontWeight: 600,
//               fontSize: 13,
//               minWidth: 140,
//               borderBottom: "1px solid #e5e7eb",
//               borderRight: "1px solid #eee",
//               padding: "10px 12px",
//             }}
//           >
//             Course
//           </th>
//           <th
//             rowSpan={5}
//             style={{
//               background: "#f9fafb",
//               fontWeight: 600,
//               fontSize: 13,
//               minWidth: 120,
//               borderBottom: "1px solid #e5e7eb",
//               borderRight: "1px solid #eee",
//               padding: "10px 12px",
//             }}
//           >
//             Stream
//           </th>
//           <th
//             rowSpan={5}
//             style={{
//               background: "#f9fafb",
//               fontWeight: 600,
//               fontSize: 13,
//               minWidth: 140,
//               borderBottom: "1px solid #e5e7eb",
//               borderRight: "1px solid #eee",
//               padding: "10px 12px",
//             }}
//           >
//             Enrollment
//           </th>
//           <th
//             rowSpan={5}
//             style={{
//               background: "#f9fafb",
//               fontWeight: 600,
//               fontSize: 13,
//               minWidth: 180,
//               borderBottom: "1px solid #e5e7eb",
//               borderRight: "1px solid #eee",
//               padding: "10px 12px",
//             }}
//           >
//             Email
//           </th>

//           {/* First row of nested headers */}
//           {rows[0]}
//         </tr>
//         <tr>{rows[1]}</tr>
//         <tr>{rows[2]}</tr>
//         <tr>{rows[3]}</tr>
//         <tr>{rows[4]}</tr>
//       </>
//     );
//   };

//   const getStudentMarksMap = (studentObj) => {
//     const marksMap = {};
//     (studentObj.responses || []).forEach((section) => {
//       const sectionName = section.section_name;
//       (section.answers || []).forEach((ans) => {
//         const hasAnyLevel =
//           (ans.level1 !== null &&
//             ans.level1 !== undefined &&
//             ans.level1 !== "") ||
//           (ans.level2 !== null &&
//             ans.level2 !== undefined &&
//             ans.level2 !== "") ||
//           (ans.level3 !== null &&
//             ans.level3 !== undefined &&
//             ans.level3 !== "") ||
//           (ans.level4 !== null &&
//             ans.level4 !== undefined &&
//             ans.level4 !== "");

//         if (!hasAnyLevel) {
//           const qids = codingQuestionsBySection[sectionName] || [];
//           const qid = ans.question_id ?? ans.id ?? null;
//           const qIndex = qids.indexOf(qid);
//           const qLabel = qIndex >= 0 ? `Q${qIndex + 1}` : `Q?`;
//           const key = [sectionName, qLabel, "", "", ""].join("|");
//           marksMap[key] =
//             typeof ans.marks_obtained === "number" ? ans.marks_obtained : 0;
//           return;
//         }

//         const key = [
//           section.section_name || "",
//           ans.level1 || "",
//           ans.level2 || "",
//           ans.level3 || "",
//           ans.level4 !== null && ans.level4 !== undefined ? ans.level4 : "",
//         ].join("|");
//         marksMap[key] =
//           (marksMap[key] || 0) +
//           (typeof ans.marks_obtained === "number" ? ans.marks_obtained : 0);
//       });
//     });
//     return marksMap;
//   };

//   const exportTableToExcel = (filename = "nested_marks.xls") => {
//     const table = tableRef.current;
//     if (!table) return;

//     const html = `
//       <html xmlns:x="urn:schemas-microsoft-com:office:excel">
//         <head>
//           <meta charset="UTF-8" />
//         </head>
//         <body>
//           ${table.outerHTML}
//         </body>
//       </html>
//     `;
//     const blob = new Blob([html], {
//       type: "application/vnd.ms-excel;charset=utf-8;",
//     });

//     const url = URL.createObjectURL(blob);
//     const a = document.createElement("a");
//     a.href = url;
//     a.download = filename;
//     document.body.appendChild(a);
//     a.click();
//     document.body.removeChild(a);
//     URL.revokeObjectURL(url);
//   };

//   const getTraitsFromAPI = async () => {
//     try {
//       const response = await fetchTraits();
//       if (response.success) {
//         setAllTraits(response.data);
//       } else {
//         throw new Error(response.message);
//       }
//     } catch (err) {
//       // handle error if needed
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     getTraitsFromAPI();
//   }, []);

//   return (
//     <div
//       style={{
//         overflowX: "auto",
//         padding: "2rem 1rem",
//         background: "#f6f8fa",
//         maxHeight: "80vh",
//         overflowY: "auto",
//       }}
//     >
//       <button
//         onClick={() => exportTableToExcel("nested_marks.xls")}
//         style={{
//           marginBottom: "1rem",
//           padding: "10px 20px",
//           background: "#2563eb",
//           color: "#fff",
//           borderRadius: 6,
//           border: "none",
//           cursor: "pointer",
//           fontSize: 14,
//           fontWeight: 600,
//         }}
//       >
//         Export to Excel
//       </button>

//       <table
//         ref={tableRef}
//         style={{
//           borderCollapse: "collapse",
//           background: "white",
//           minWidth: "100%",
//           boxShadow: "0 8px 24px rgba(27,39,94,0.06)",
//           fontFamily: "Segoe UI, Arial, sans-serif",
//           fontSize: 16,
//         }}
//       >
//         <thead>{renderHeaders()}</thead>
//         <tbody>
//           {studentsData.map((studentObj, idx) => {
//             const marksMap = getStudentMarksMap(studentObj);

//             // Optional meta info (safe if not provided)
//             const meta = studentsMetaMap[studentObj.student] || {};
//             const {
//               departmentName,
//               courseName,
//               stream,
//               enrollment_number,
//               email,
//             } = meta;

//             return (
//               <tr
//                 key={studentObj.student + "-" + idx}
//                 style={{
//                   background: idx % 2 ? "#fbfcfd" : "#fff",
//                   fontSize: 15,
//                   color: "#27364e",
//                 }}
//               >
//                 {/* Student name (sticky) */}
//                                 {/* Student name (sticky) */}
//                 <td
//                   style={{
//                     fontWeight: 600,
//                     background: "#f6f8fb",
//                     borderBottom: "1px solid #e5e7eb",
//                     borderRight: "1px solid #eee",
//                     position: "sticky",
//                     left: 0,
//                     zIndex: 1,
//                     padding: "10px 18px",
//                     minWidth: 180,
//                     textAlign: "left",
//                   }}
//                 >
//                   {studentObj.student}
//                 </td>

//                 {/* New separate columns for metadata */}
//                 <td
//                   style={{
//                     textAlign: "left",
//                     borderBottom: "1px solid #e5e7eb",
//                     borderRight: "1px solid #eee",
//                     padding: "8px 12px",
//                     fontSize: 13,
//                   }}
//                 >
//                   {departmentName || "-"}
//                 </td>
//                 <td
//                   style={{
//                     textAlign: "left",
//                     borderBottom: "1px solid #e5e7eb",
//                     borderRight: "1px solid #eee",
//                     padding: "8px 12px",
//                     fontSize: 13,
//                   }}
//                 >
//                   {courseName || "-"}
//                 </td>
//                 <td
//                   style={{
//                     textAlign: "left",
//                     borderBottom: "1px solid #e5e7eb",
//                     borderRight: "1px solid #eee",
//                     padding: "8px 12px",
//                     fontSize: 13,
//                   }}
//                 >
//                   {stream || "-"}
//                 </td>
//                 <td
//                   style={{
//                     textAlign: "left",
//                     borderBottom: "1px solid #e5e7eb",
//                     borderRight: "1px solid #eee",
//                     padding: "8px 12px",
//                     fontSize: 13,
//                   }}
//                 >
//                   {enrollment_number || "-"}
//                 </td>
//                 <td
//                   style={{
//                     textAlign: "left",
//                     borderBottom: "1px solid #e5e7eb",
//                     borderRight: "1px solid #eee",
//                     padding: "8px 12px",
//                     fontSize: 13,
//                   }}
//                 >
//                   {email || "-"}
//                 </td>

//                 {/* All dynamic section-level columns */}
//                 {flattenedHeaders.map(
//                   ({ section, level1, level2, level3, level4, meta }, i) => {
//                     const isRemarks = meta && meta.remarks;
//                     const key = [section, level1, level2, level3, level4].join(
//                       "|"
//                     );
//                     const marks =
//                       !isRemarks && marksMap[key] !== undefined
//                         ? marksMap[key]
//                         : "";
//                     return (
//                       <td
//                         key={i}
//                         style={{
//                           textAlign: "center",
//                           borderBottom: "1px solid #e5e7eb",
//                           borderRight: "1px solid #eee",
//                           padding: "10px 22px",
//                           fontWeight: 400,
//                           background: "#fff",
//                           minWidth: 140,
//                         }}
//                       >
//                         {isRemarks ? "" : marks}
//                       </td>
//                     );
//                   }
//                 )}
//               </tr>
//             );
//           })}
//         </tbody>
//       </table>
//     </div>
//   );
// };

// export default NestedMarksTable;

import React, { useEffect, useRef } from "react";
import * as XLSX from "xlsx";
import { fetchTraits } from "../../../api/psycometric/psycometricApi";

const NestedMarksTable = ({
  studentsData,
  filteredSectionNames,
  studentsMetaMap = {},
}) => {
  const tableRef = useRef(null);
  const [allTraits, setAllTraits] = React.useState([]);
  const [loading, setLoading] = React.useState(false);

  console.log(
    "students data is ",
    studentsData,
    "filtered sections are ",
    filteredSectionNames
  );

  const { headerStructure, codingQuestionsBySection, filteredStudentsData } =
    React.useMemo(() => {
      const structure = {};
      const codingQuestionsBySection = {};

      const filteredStudentsData = studentsData
        .map((studentObj) => ({
          ...studentObj,
          responses: (studentObj.responses || []).filter((section) =>
            filteredSectionNames.includes(section.section_name)
          ),
        }))
        .filter((studentObj) => studentObj.responses.length > 0);

      console.log("filteredStudentsData:", filteredStudentsData);

      filteredStudentsData.forEach((studentObj) => {
        const responses = studentObj.responses || [];

        responses.forEach((section) => {
          const sectionName = section.section_name;
          if (!structure[sectionName]) structure[sectionName] = {};

          (section.answers || []).forEach((ans) => {
            const hasAnyLevel =
              (ans.level1 && ans.level1 !== "") ||
              (ans.level2 && ans.level2 !== "") ||
              (ans.level3 && ans.level3 !== "") ||
              (ans.level4 && ans.level4 !== "");

            if (!hasAnyLevel) {
              if (!codingQuestionsBySection[sectionName]) {
                codingQuestionsBySection[sectionName] = [];
              }
              const qid = ans.question_id ?? ans.id ?? null;
              if (
                qid !== null &&
                !codingQuestionsBySection[sectionName].includes(qid)
              ) {
                codingQuestionsBySection[sectionName].push(qid);
              }
              return;
            }

            const l1 = ans.level1 || "";
            const l2 = ans.level2 || "";
            const l3 = ans.level3 || "";
            const l4 = ans.level4 ?? "";

            if (!structure[sectionName][l1]) structure[sectionName][l1] = {};
            if (!structure[sectionName][l1][l2])
              structure[sectionName][l1][l2] = {};
            if (!structure[sectionName][l1][l2][l3])
              structure[sectionName][l1][l2][l3] = [];

            if (!structure[sectionName][l1][l2][l3].includes(l4)) {
              structure[sectionName][l1][l2][l3].push(l4);
            }
          });
        });
      });

      return {
        headerStructure: structure,
        codingQuestionsBySection,
        filteredStudentsData,
      };
    }, [studentsData, filteredSectionNames]);

  const flattenedHeaders = React.useMemo(() => {
    const arr = [];

    Object.entries(headerStructure).forEach(([section, l1s]) => {
      Object.entries(l1s).forEach(([l1, l2s]) => {
        Object.entries(l2s).forEach(([l2, l3s]) => {
          Object.entries(l3s).forEach(([l3, l4s]) => {
            l4s.forEach((l4) => {
              arr.push({
                section,
                level1: l1,
                level2: l2,
                level3: l3,
                level4: l4,
                meta: { coding: false, remarks: false },
              });
            });
          });
        });
      });

      if (
        codingQuestionsBySection[section] &&
        codingQuestionsBySection[section].length > 0
      ) {
        const qids = codingQuestionsBySection[section];
        qids.forEach((qid, idx) => {
          arr.push({
            section,
            level1: `Q${idx + 1}`,
            level2: "",
            level3: "",
            level4: "",
            meta: {
              coding: true,
              remarks: false,
              question_id: qid,
              qIndex: idx + 1,
            },
          });
        });
      }

      arr.push({
        section,
        level1: "Remarks",
        level2: "",
        level3: "",
        level4: "",
        meta: { coding: false, remarks: true },
      });
    });

    Object.keys(codingQuestionsBySection).forEach((section) => {
      if (!headerStructure[section]) {
        const qids = codingQuestionsBySection[section];
        qids.forEach((qid, idx) => {
          arr.push({
            section,
            level1: `Q${idx + 1}`,
            level2: "",
            level3: "",
            level4: "",
            meta: {
              coding: true,
              remarks: false,
              question_id: qid,
              qIndex: idx + 1,
            },
          });
        });
        arr.push({
          section,
          level1: "Remarks",
          level2: "",
          level3: "",
          level4: "",
          meta: { coding: false, remarks: true },
        });
      }
    });

    return arr;
  }, [headerStructure, codingQuestionsBySection]);

  const groupHeadersBy = (headers, key) => {
    const grouped = {};
    headers.forEach((h) => {
      const val = h[key];
      grouped[val] = grouped[val] || [];
      grouped[val].push(h);
    });
    return grouped;
  };

  const renderHeaders = () => {
    const buildHeaderRow = (items, key) => {
      const grouped = groupHeadersBy(items, key);
      return Object.entries(grouped).map(([val, groupItems]) => {
        if (key === "level4") {
          return { name: val, colSpan: 1 };
        }
        const nextKey =
          key === "section"
            ? "level1"
            : key === "level1"
            ? "level2"
            : key === "level2"
            ? "level3"
            : key === "level3"
            ? "level4"
            : null;
        const children = buildHeaderRow(groupItems, nextKey);
        const colSpan = children.reduce((sum, c) => sum + c.colSpan, 0);
        return { name: val, colSpan, children };
      });
    };

    const rows = [[], [], [], [], []];
    const headerNodes = buildHeaderRow(flattenedHeaders, "section");
    function fillRows(nodes, level) {
      nodes.forEach((node, i) => {
        rows[level].push(
          <th
            key={`${level}-${i}-${node.name}`}
            colSpan={node.colSpan}
            style={{
              fontWeight: 600,
              fontSize: 16,
              background: "#f9fafb",
              borderBottom: "1px solid #e5e7eb",
              borderRight: "1px solid #eee",
              minWidth: 140,
              whiteSpace: "nowrap",
              padding: "10px 22px",
            }}
          >
            {node.name}
          </th>
        );
        if (node.children) fillRows(node.children, level + 1);
      });
    }
    fillRows(headerNodes, 0);

    return (
      <>
        <tr>
          <th
            rowSpan={5}
            style={{
              background: "#f3f6fa",
              fontWeight: 700,
              fontSize: 14,
              minWidth: 180,
              borderBottom: "1px solid #c2c5c9",
              borderRight: "1px solid #e3e6e9",
              position: "sticky",
              left: 0,
              zIndex: 2,
              padding: "10px 18px",
              textAlign: "left",
            }}
          >
            Student
          </th>
          <th rowSpan={5} style={metaThStyle}>Dept</th>
          <th rowSpan={5} style={metaThStyle}>Course</th>
          <th rowSpan={5} style={{ ...metaThStyle, minWidth: 120 }}>Stream</th>
          <th rowSpan={5} style={metaThStyle}>Enrollment</th>
          <th rowSpan={5} style={{ ...metaThStyle, minWidth: 180 }}>Email</th>
          <th rowSpan={5} style={metaThStyle}>Phone</th>
          {rows[0]}
        </tr>
        <tr>{rows[1]}</tr>
        <tr>{rows[2]}</tr>
        <tr>{rows[3]}</tr>
        <tr>{rows[4]}</tr>
      </>
    );
  };

  const getStudentMarksMap = (studentObj) => {
    const marksMap = {};
    (studentObj.responses || []).forEach((section) => {
      const sectionName = section.section_name;
      (section.answers || []).forEach((ans) => {
        const hasAnyLevel =
          (ans.level1 !== null && ans.level1 !== undefined && ans.level1 !== "") ||
          (ans.level2 !== null && ans.level2 !== undefined && ans.level2 !== "") ||
          (ans.level3 !== null && ans.level3 !== undefined && ans.level3 !== "") ||
          (ans.level4 !== null && ans.level4 !== undefined && ans.level4 !== "");

        if (!hasAnyLevel) {
          const qids = codingQuestionsBySection[sectionName] || [];
          const qid = ans.question_id ?? ans.id ?? null;
          const qIndex = qids.indexOf(qid);
          const qLabel = qIndex >= 0 ? `Q${qIndex + 1}` : `Q?`;
          const key = [sectionName, qLabel, "", "", ""].join("|");
          marksMap[key] =
            typeof ans.marks_obtained === "number" ? ans.marks_obtained : 0;
          return;
        }

        const key = [
          section.section_name || "",
          ans.level1 || "",
          ans.level2 || "",
          ans.level3 || "",
          ans.level4 !== null && ans.level4 !== undefined ? ans.level4 : "",
        ].join("|");
        marksMap[key] =
          (marksMap[key] || 0) +
          (typeof ans.marks_obtained === "number" ? ans.marks_obtained : 0);
      });
    });
    return marksMap;
  };

  // ─── NEW: proper .xlsx export using SheetJS ───────────────────────────────
  const exportTableToExcel = (filename = "nested_marks.xlsx") => {
    const wb = XLSX.utils.book_new();

    // ── Build header rows (5 rows to match the rendered table) ──
    const META_COLS = ["Student", "Dept", "Course", "Stream", "Enrollment", "Email", "Phone"];
    const totalCols = META_COLS.length + flattenedHeaders.length;

    // Initialise 5 blank header rows
    const headerRows = Array.from({ length: 5 }, () =>
      Array(totalCols).fill("")
    );

    // Fill meta columns (they span all 5 rows → we just put the label in row 0)
    META_COLS.forEach((label, ci) => {
      headerRows[0][ci] = label;
    });

    // Build the same tree the renderer uses, then walk it to fill headerRows
    const buildHeaderRow = (items, key) => {
      const grouped = groupHeadersBy(items, key);
      return Object.entries(grouped).map(([val, groupItems]) => {
        if (key === "level4") return { name: val, colSpan: 1 };
        const nextKey =
          key === "section" ? "level1"
          : key === "level1" ? "level2"
          : key === "level2" ? "level3"
          : key === "level3" ? "level4"
          : null;
        const children = buildHeaderRow(groupItems, nextKey);
        const colSpan = children.reduce((s, c) => s + c.colSpan, 0);
        return { name: val, colSpan, children };
      });
    };

    const headerNodes = buildHeaderRow(flattenedHeaders, "section");

    // DFS to place each node at the correct (row, col) position
    let colCursor = META_COLS.length;
    const placeNode = (node, level) => {
      headerRows[level][colCursor] = node.name;
      if (node.children && node.children.length) {
        const startCol = colCursor;
        node.children.forEach((child) => placeNode(child, level + 1));
        // colCursor has been advanced by children — nothing extra needed
      } else {
        colCursor++; // leaf node
      }
    };
    headerNodes.forEach((node) => placeNode(node, 0));

    // ── Build data rows ──
    const dataRows = studentsData.map((studentObj) => {
      const marksMap = getStudentMarksMap(studentObj);
      const metaFromMap = studentsMetaMap[studentObj.student] || {};

      const departmentName = metaFromMap.departmentName || studentObj.department || "-";
      const courseName     = metaFromMap.courseName     || studentObj.course      || "-";
      const stream         = metaFromMap.stream         || studentObj.stream      || "-";
      const enrollment     = metaFromMap.enrollment_number || studentObj.enrollment_number || "-";
      const email          = metaFromMap.email          || studentObj.email       || "-";
      const phone          = metaFromMap.phone_number   || studentObj.phone_number || "-";

      const row = [studentObj.student, departmentName, courseName, stream, enrollment, email, phone];

      flattenedHeaders.forEach(({ section, level1, level2, level3, level4, meta }) => {
        if (meta && meta.remarks) {
          row.push("");
        } else {
          const key = [section, level1, level2, level3, level4].join("|");
          row.push(marksMap[key] !== undefined ? marksMap[key] : "");
        }
      });

      return row;
    });

    // ── Combine and create worksheet ──
    const wsData = [...headerRows, ...dataRows];
    const ws = XLSX.utils.aoa_to_sheet(wsData);

    // ── Merge header cells (same logic as colSpan / rowSpan in the DOM) ──
    const merges = [];

    // Meta columns: rows 0-4, each its own single column (rowSpan=5)
    META_COLS.forEach((_, ci) => {
      merges.push({ s: { r: 0, c: ci }, e: { r: 4, c: ci } });
    });

    // Dynamic header merges — re-walk the tree
    const addMerges = (node, level, startCol) => {
      const endCol = startCol + node.colSpan - 1;
      if (node.colSpan > 1 || (node.children && node.children.length)) {
        // horizontal merge across columns
        if (endCol > startCol) {
          merges.push({ s: { r: level, c: startCol }, e: { r: level, c: endCol } });
        }
      }
      if (node.children && node.children.length) {
        let cc = startCol;
        node.children.forEach((child) => {
          addMerges(child, level + 1, cc);
          cc += child.colSpan;
        });
      } else {
        // leaf: merge vertically from its level down to row 4
        if (level < 4) {
          merges.push({ s: { r: level, c: startCol }, e: { r: 4, c: startCol } });
        }
      }
    };

    let cc = META_COLS.length;
    headerNodes.forEach((node) => {
      addMerges(node, 0, cc);
      cc += node.colSpan;
    });

    ws["!merges"] = merges;

    // Optional: set column widths
    ws["!cols"] = Array(totalCols).fill({ wch: 18 });

    XLSX.utils.book_append_sheet(wb, ws, "Marks");
    XLSX.writeFile(wb, filename);
  };
  // ─────────────────────────────────────────────────────────────────────────

  const getTraitsFromAPI = async () => {
    try {
      const response = await fetchTraits();
      if (response.success) {
        setAllTraits(response.data);
      } else {
        throw new Error(response.message);
      }
    } catch (err) {
      // handle error if needed
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getTraitsFromAPI();
  }, []);

  return (
    <div
      style={{
        overflowX: "auto",
        padding: "2rem 1rem",
        background: "#f6f8fa",
        maxHeight: "80vh",
        overflowY: "auto",
      }}
    >
      <button
        onClick={() => exportTableToExcel("nested_marks.xlsx")}
        style={{
          marginBottom: "1rem",
          padding: "10px 20px",
          background: "#2563eb",
          color: "#fff",
          borderRadius: 6,
          border: "none",
          cursor: "pointer",
          fontSize: 14,
          fontWeight: 600,
        }}
      >
        Export to Excel
      </button>

      <table
        ref={tableRef}
        style={{
          borderCollapse: "collapse",
          background: "white",
          minWidth: "100%",
          boxShadow: "0 8px 24px rgba(27,39,94,0.06)",
          fontFamily: "Segoe UI, Arial, sans-serif",
          fontSize: 16,
        }}
      >
        <thead>{renderHeaders()}</thead>
        <tbody>
          {studentsData.map((studentObj, idx) => {
            const marksMap = getStudentMarksMap(studentObj);
            const metaFromMap = studentsMetaMap[studentObj.student] || {};

            const {
              course,
              department,
              email: directEmail,
              enrollment_number: directEnroll,
              phone_number: directPhone,
              stream: directStream,
            } = studentObj;

            const departmentName = metaFromMap.departmentName || department || "-";
            const courseName     = metaFromMap.courseName     || course     || "-";
            const stream         = metaFromMap.stream         || directStream || "-";
            const enrollment_number = metaFromMap.enrollment_number || directEnroll || "-";
            const email          = metaFromMap.email          || directEmail || "-";
            const phone_number   = metaFromMap.phone_number   || directPhone || "-";

            return (
              <tr
                key={studentObj.student + "-" + idx}
                style={{
                  background: idx % 2 ? "#fbfcfd" : "#fff",
                  fontSize: 15,
                  color: "#27364e",
                }}
              >
                <td
                  style={{
                    fontWeight: 600,
                    background: "#f6f8fb",
                    borderBottom: "1px solid #e5e7eb",
                    borderRight: "1px solid #eee",
                    position: "sticky",
                    left: 0,
                    zIndex: 1,
                    padding: "10px 18px",
                    minWidth: 180,
                    textAlign: "left",
                  }}
                >
                  {studentObj.student}
                </td>
                <td style={metaTdStyle}>{departmentName}</td>
                <td style={metaTdStyle}>{courseName}</td>
                <td style={metaTdStyle}>{stream}</td>
                <td style={metaTdStyle}>{enrollment_number}</td>
                <td style={metaTdStyle}>{email}</td>
                <td style={metaTdStyle}>{phone_number}</td>

                {flattenedHeaders.map(
                  ({ section, level1, level2, level3, level4, meta }, i) => {
                    const isRemarks = meta && meta.remarks;
                    const key = [section, level1, level2, level3, level4].join("|");
                    const marks =
                      !isRemarks && marksMap[key] !== undefined ? marksMap[key] : "";
                    return (
                      <td
                        key={i}
                        style={{
                          textAlign: "center",
                          borderBottom: "1px solid #e5e7eb",
                          borderRight: "1px solid #eee",
                          padding: "10px 22px",
                          fontWeight: 400,
                          background: "#fff",
                          minWidth: 140,
                        }}
                      >
                        {isRemarks ? "" : marks}
                      </td>
                    );
                  }
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

// ── Shared style objects (DRY) ────────────────────────────────────────────────
const metaThStyle = {
  background: "#f9fafb",
  fontWeight: 600,
  fontSize: 13,
  minWidth: 140,
  borderBottom: "1px solid #e5e7eb",
  borderRight: "1px solid #eee",
  padding: "10px 12px",
};

const metaTdStyle = {
  textAlign: "left",
  borderBottom: "1px solid #e5e7eb",
  borderRight: "1px solid #eee",
  padding: "8px 12px",
  fontSize: 13,
};

export default NestedMarksTable;