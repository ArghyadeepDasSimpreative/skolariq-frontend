// import React, { useEffect, useRef } from "react";
// import * as XLSX from "xlsx";
// import { fetchTraits } from "../../../api/psycometric/psycometricApi";

// const NestedMarksTable = ({
//   studentsData = [],
//   filteredSectionNames = [],
//   studentsMetaMap = {},
// }) => {
//   console.log("Rendering NestedMarksTable with studentsData:", studentsData);

//   const tableRef = useRef(null);
//   const [allTraits, setAllTraits] = React.useState([]);
//   const [loading, setLoading] = React.useState(false);

//   const normalizeValue = (value) =>
//     value !== null && value !== undefined ? String(value) : "";

//   const hasValue = (value) =>
//     value !== null && value !== undefined && String(value) !== "";

//   const getAnswerMaxMarks = (ans) => {
//     const possibleFields = [
//       ans.max_marks,
//       ans.maximum_marks,
//       ans.total_marks,
//       ans.full_marks,
//       ans.marks,
//       ans.question_marks,
//       ans.weightage,
//     ];

//     const found = possibleFields.find(
//       (v) => v !== null && v !== undefined && v !== "" && !isNaN(Number(v))
//     );

//     return found !== undefined ? Number(found) : 100;
//   };

//   // ─── SLOT HELPERS ──────────────────────────────────────────────────────────
//   // Primary source: studentObj.slot_info  (new key from API)
//   // Fallback:       studentsMetaMap entry  (legacy path, kept for compatibility)
//   // Final fallback: direct fields on studentObj (legacy path)

//   /**
//    * Returns the DATE portion of the slot as "DD.MM.YYYY".
//    * Reads slot_info.slot_start_time first; falls back to previous logic.
//    */
//   const getStudentDate = (studentObj, metaFromMap = {}) => {
//     const slotInfo = studentObj?.slot_info;

//     if (slotInfo?.slot_start_time) {
//       try {
//         const d = new Date(slotInfo.slot_start_time);
//         if (!isNaN(d.getTime())) {
//           const dd   = String(d.getUTCDate()).padStart(2, "0");
//           const mm   = String(d.getUTCMonth() + 1).padStart(2, "0");
//           const yyyy = d.getUTCFullYear();
//           return `${dd}.${mm}.${yyyy}`;
//         }
//       } catch (_) {}
//     }

//     // Legacy fallbacks (unchanged behaviour)
//     return (
//       metaFromMap.date ||
//       metaFromMap.exam_date ||
//       metaFromMap.schedule_date ||
//       studentObj.date ||
//       studentObj.exam_date ||
//       studentObj.schedule_date ||
//       studentObj.test_date ||
//       "N/A"
//     );
//   };

//   /**
//    * Returns the TIME portion of the slot as "HH:MM".
//    * Reads slot_info.slot_start_time first; falls back to previous logic.
//    */
//   const getStudentSlot = (studentObj, metaFromMap = {}) => {
//     const slotInfo = studentObj?.slot_info;

//     if (slotInfo?.slot_start_time) {
//       try {
//         const d = new Date(slotInfo.slot_start_time);
//         if (!isNaN(d.getTime())) {
//           const hh  = String(d.getUTCHours()).padStart(2, "0");
//           const min = String(d.getUTCMinutes()).padStart(2, "0");
//           return `${hh}:${min}`;
//         }
//       } catch (_) {}
//     }

//     // Legacy fallbacks (unchanged behaviour)
//     return (
//       metaFromMap.slot ||
//       metaFromMap.slot_time ||
//       metaFromMap.exam_slot ||
//       studentObj.slot ||
//       studentObj.slot_time ||
//       studentObj.exam_slot ||
//       studentObj.schedule_slot ||
//       "N/A"
//     );
//   };
//   // ──────────────────────────────────────────────────────────────────────────

//   const getCopyPasteCount = (studentObj) => {
//     const counts = studentObj?.violation_counts || {};
//     return Number(counts.paste || 0);
//   };

//   const getTabSwitchCount = (studentObj) => {
//     const counts = studentObj?.violation_counts || {};
//     return Number(counts.tab_switch || 0);
//   };

//   const { headerStructure, codingQuestionsBySection } = React.useMemo(() => {
//     const structure = {};
//     const codingQuestionsBySection = {};

//     const filteredStudentsData = studentsData
//       .map((studentObj) => ({
//         ...studentObj,
//         responses: (studentObj.responses || []).filter((section) =>
//           filteredSectionNames.includes(section.section_name)
//         ),
//       }))
//       .filter((studentObj) => studentObj.responses.length > 0);

//     filteredStudentsData.forEach((studentObj) => {
//       (studentObj.responses || []).forEach((section) => {
//         const sectionName = section.section_name;

//         if (!structure[sectionName]) structure[sectionName] = {};

//         (section.answers || []).forEach((ans) => {
//           const hasAnyLevel =
//             hasValue(ans.level1) ||
//             hasValue(ans.level2) ||
//             hasValue(ans.level3) ||
//             hasValue(ans.level4);

//           if (!hasAnyLevel) {
//             if (!codingQuestionsBySection[sectionName]) {
//               codingQuestionsBySection[sectionName] = [];
//             }

//             const qid = ans.question_id ?? ans.id ?? null;

//             if (
//               qid !== null &&
//               !codingQuestionsBySection[sectionName].includes(qid)
//             ) {
//               codingQuestionsBySection[sectionName].push(qid);
//             }

//             return;
//           }

//           const l1 = normalizeValue(ans.level1);
//           const l2 = normalizeValue(ans.level2);
//           const l3 = normalizeValue(ans.level3);
//           const l4 = normalizeValue(ans.level4);

//           if (!structure[sectionName][l1]) structure[sectionName][l1] = {};
//           if (!structure[sectionName][l1][l2])
//             structure[sectionName][l1][l2] = {};
//           if (!structure[sectionName][l1][l2][l3])
//             structure[sectionName][l1][l2][l3] = [];

//           if (!structure[sectionName][l1][l2][l3].includes(l4)) {
//             structure[sectionName][l1][l2][l3].push(l4);
//           }
//         });
//       });
//     });

//     return {
//       headerStructure: structure,
//       codingQuestionsBySection,
//     };
//   }, [studentsData, filteredSectionNames]);

//   const flattenedHeaders = React.useMemo(() => {
//     const arr = [];

//     const pushTotalReceivedPercentage = ({
//       section,
//       level1,
//       level2 = "",
//       level3 = "",
//       targetLevel,
//       sourceLevel1,
//       sourceLevel2,
//       sourceLevel3,
//     }) => {
//       const baseMeta = {
//         targetLevel,
//         sourceLevel1,
//         sourceLevel2,
//         sourceLevel3,
//       };

//       arr.push({
//         section,
//         level1,
//         level2,
//         level3,
//         level4: "Total",
//         meta: {
//           type: "group-total-max",
//           ...baseMeta,
//         },
//       });

//       arr.push({
//         section,
//         level1,
//         level2,
//         level3,
//         level4: "Received",
//         meta: {
//           type: "group-total-received",
//           ...baseMeta,
//         },
//       });

//       arr.push({
//         section,
//         level1,
//         level2,
//         level3,
//         level4: "Percentage",
//         meta: {
//           type: "group-percentage",
//           ...baseMeta,
//         },
//       });
//     };

//     Object.entries(headerStructure).forEach(([section, l1s]) => {
//       Object.entries(l1s).forEach(([l1, l2s]) => {
//         const level2Entries = Object.entries(l2s || {});

//         const hasRealLevel3 = level2Entries.some(([, l3s]) =>
//           Object.keys(l3s || {}).some((l3) => l3 !== "")
//         );

//         const hasRealLevel4 = level2Entries.some(([, l3s]) =>
//           Object.values(l3s || {}).some((l4s) =>
//             (l4s || []).some((l4) => l4 !== "")
//           )
//         );

//         level2Entries.forEach(([l2, l3s]) => {
//           const level3Entries = Object.entries(l3s || {});

//           level3Entries.forEach(([l3, l4s]) => {
//             const cleanL4s = Array.isArray(l4s) ? l4s : [];

//             cleanL4s.forEach((l4) => {
//               arr.push({
//                 section,
//                 level1: l1,
//                 level2: l2,
//                 level3: l3,
//                 level4: l4,
//                 meta: {
//                   type: "marks",
//                   coding: false,
//                   remarks: false,
//                 },
//               });
//             });

//             if (hasRealLevel4 && l3 !== "") {
//               pushTotalReceivedPercentage({
//                 section,
//                 level1: l1,
//                 level2: l2,
//                 level3: `${l3} Summary`,
//                 targetLevel: "level3",
//                 sourceLevel1: l1,
//                 sourceLevel2: l2,
//                 sourceLevel3: l3,
//               });
//             }
//           });

//           if (hasRealLevel3 && !hasRealLevel4 && l2 !== "") {
//             pushTotalReceivedPercentage({
//               section,
//               level1: l1,
//               level2: `${l2} Summary`,
//               level3: "",
//               targetLevel: "level2",
//               sourceLevel1: l1,
//               sourceLevel2: l2,
//             });
//           }
//         });

//         if (!hasRealLevel3 && !hasRealLevel4) {
//           pushTotalReceivedPercentage({
//             section,
//             level1: `${l1} Summary`,
//             level2: "",
//             level3: "",
//             targetLevel: "level1",
//             sourceLevel1: l1,
//           });
//         }
//       });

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
//               type: "marks",
//               coding: true,
//               remarks: false,
//               question_id: qid,
//               qIndex: idx + 1,
//             },
//           });
//         });

//         arr.push({
//           section,
//           level1: "Coding Summary",
//           level2: "",
//           level3: "",
//           level4: "Total",
//           meta: {
//             type: "coding-total-max",
//           },
//         });

//         arr.push({
//           section,
//           level1: "Coding Summary",
//           level2: "",
//           level3: "",
//           level4: "Received",
//           meta: {
//             type: "coding-total-received",
//           },
//         });

//         arr.push({
//           section,
//           level1: "Coding Summary",
//           level2: "",
//           level3: "",
//           level4: "Percentage",
//           meta: {
//             type: "coding-percentage",
//           },
//         });
//       }

//       arr.push({
//         section,
//         level1: "Remarks",
//         level2: "",
//         level3: "",
//         level4: "",
//         meta: {
//           type: "remarks",
//           coding: false,
//           remarks: true,
//         },
//       });
//     });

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
//               type: "marks",
//               coding: true,
//               remarks: false,
//               question_id: qid,
//               qIndex: idx + 1,
//             },
//           });
//         });

//         arr.push({
//           section,
//           level1: "Coding Summary",
//           level2: "",
//           level3: "",
//           level4: "Total",
//           meta: {
//             type: "coding-total-max",
//           },
//         });

//         arr.push({
//           section,
//           level1: "Coding Summary",
//           level2: "",
//           level3: "",
//           level4: "Received",
//           meta: {
//             type: "coding-total-received",
//           },
//         });

//         arr.push({
//           section,
//           level1: "Coding Summary",
//           level2: "",
//           level3: "",
//           level4: "Percentage",
//           meta: {
//             type: "coding-percentage",
//           },
//         });

//         arr.push({
//           section,
//           level1: "Remarks",
//           level2: "",
//           level3: "",
//           level4: "",
//           meta: {
//             type: "remarks",
//             coding: false,
//             remarks: true,
//           },
//         });
//       }
//     });

//     arr.push({
//       section: "Violation Logs",
//       level1: "Copy/Paste",
//       level2: "",
//       level3: "",
//       level4: "",
//       meta: {
//         type: "violation-copy-paste",
//         isViolation: true,
//       },
//     });

//     arr.push({
//       section: "Violation Logs",
//       level1: "Tab Switch",
//       level2: "",
//       level3: "",
//       level4: "",
//       meta: {
//         type: "violation-tab-switch",
//         isViolation: true,
//       },
//     });

//     return arr;
//   }, [headerStructure, codingQuestionsBySection]);

//   const groupHeadersBy = (headers, key) => {
//     const grouped = {};

//     headers.forEach((h) => {
//       const val = h[key] || "";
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
//           return {
//             name: val,
//             colSpan: 1,
//             meta: groupItems[0]?.meta || {},
//           };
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
//         const isViolation =
//           val === "Violation Logs" ||
//           groupItems.some((x) => x.meta?.isViolation);

//         return {
//           name: val,
//           colSpan,
//           children,
//           meta: {
//             isViolation,
//           },
//         };
//       });
//     };

//     const rows = [[], [], [], [], []];
//     const headerNodes = buildHeaderRow(flattenedHeaders, "section");

//     function fillRows(nodes, level) {
//       nodes.forEach((node, i) => {
//         const isViolation = node.meta?.isViolation;

//         rows[level].push(
//           <th
//             key={`${level}-${i}-${node.name}`}
//             colSpan={node.colSpan}
//             style={{
//               fontWeight: 600,
//               fontSize: 16,
//               background: isViolation ? "#fff7ed" : "#f9fafb",
//               color: isViolation ? "#9a3412" : "#111827",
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
//           <th rowSpan={5} style={studentThStyle}>
//             Student
//           </th>
//           <th rowSpan={5} style={metaThStyle}>
//             Dept
//           </th>
//           <th rowSpan={5} style={metaThStyle}>
//             Course
//           </th>
//           <th rowSpan={5} style={{ ...metaThStyle, minWidth: 120 }}>
//             Stream
//           </th>
//           <th rowSpan={5} style={metaThStyle}>
//             Enrollment
//           </th>
//           <th rowSpan={5} style={{ ...metaThStyle, minWidth: 180 }}>
//             Email
//           </th>
//           <th rowSpan={5} style={metaThStyle}>
//             Phone
//           </th>
//           <th rowSpan={5} style={metaThStyle}>
//             Date
//           </th>
//           <th rowSpan={5} style={metaThStyle}>
//             Slot
//           </th>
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
//           hasValue(ans.level1) ||
//           hasValue(ans.level2) ||
//           hasValue(ans.level3) ||
//           hasValue(ans.level4);

//         if (!hasAnyLevel) {
//           const qids = codingQuestionsBySection[sectionName] || [];
//           const qid = ans.question_id ?? ans.id ?? null;
//           const qIndex = qids.indexOf(qid);
//           const qLabel = qIndex >= 0 ? `Q${qIndex + 1}` : `Q?`;
//           const key = [sectionName, qLabel, "", "", ""].join("|");

//           if (!marksMap[key]) {
//             marksMap[key] = {
//               obtained: 0,
//               max: 0,
//             };
//           }

//           marksMap[key].obtained += Number(ans.marks_obtained || 0);
//           marksMap[key].max += getAnswerMaxMarks(ans);

//           return;
//         }

//         const key = [
//           sectionName,
//           normalizeValue(ans.level1),
//           normalizeValue(ans.level2),
//           normalizeValue(ans.level3),
//           normalizeValue(ans.level4),
//         ].join("|");

//         if (!marksMap[key]) {
//           marksMap[key] = {
//             obtained: 0,
//             max: 0,
//           };
//         }

//         marksMap[key].obtained += Number(ans.marks_obtained || 0);
//         marksMap[key].max += getAnswerMaxMarks(ans);
//       });
//     });

//     return marksMap;
//   };

//   const getGroupTotal = (marksMap, header) => {
//     const { section, meta } = header;

//     let obtained = 0;
//     let max = 0;

//     Object.entries(marksMap).forEach(([key, value]) => {
//       const [s, l1, l2, l3] = key.split("|");

//       if (s !== section) return;

//       let matched = false;

//       if (meta.targetLevel === "level1") {
//         matched = l1 === meta.sourceLevel1;
//       }

//       if (meta.targetLevel === "level2") {
//         matched = l1 === meta.sourceLevel1 && l2 === meta.sourceLevel2;
//       }

//       if (meta.targetLevel === "level3") {
//         matched =
//           l1 === meta.sourceLevel1 &&
//           l2 === meta.sourceLevel2 &&
//           l3 === meta.sourceLevel3;
//       }

//       if (matched) {
//         obtained += Number(value?.obtained || 0);
//         max += Number(value?.max || 0);
//       }
//     });

//     return { obtained, max };
//   };

//   const getCodingTotal = (marksMap, section) => {
//     let obtained = 0;
//     let max = 0;

//     Object.entries(marksMap).forEach(([key, value]) => {
//       const [s, l1] = key.split("|");

//       if (s === section && /^Q\d+$/.test(l1)) {
//         obtained += Number(value?.obtained || 0);
//         max += Number(value?.max || 0);
//       }
//     });

//     return { obtained, max };
//   };

//   const calculateDynamicValue = (marksMap, header, studentObj) => {
//     const { section, level1, level2, level3, level4, meta } = header;

//     if (meta?.type === "remarks") return "";

//     if (meta?.type === "violation-copy-paste") {
//       return getCopyPasteCount(studentObj);
//     }

//     if (meta?.type === "violation-tab-switch") {
//       return getTabSwitchCount(studentObj);
//     }

//     if (meta?.type === "group-total-max") {
//       const { max } = getGroupTotal(marksMap, header);
//       return max;
//     }

//     if (meta?.type === "group-total-received") {
//       const { obtained } = getGroupTotal(marksMap, header);
//       return obtained;
//     }

//     if (meta?.type === "group-percentage") {
//       const { obtained, max } = getGroupTotal(marksMap, header);
//       return max > 0 ? `${((obtained / max) * 100).toFixed(2)}%` : "0%";
//     }

//     if (meta?.type === "coding-total-max") {
//       const { max } = getCodingTotal(marksMap, section);
//       return max;
//     }

//     if (meta?.type === "coding-total-received") {
//       const { obtained } = getCodingTotal(marksMap, section);
//       return obtained;
//     }

//     if (meta?.type === "coding-percentage") {
//       const { obtained, max } = getCodingTotal(marksMap, section);
//       return max > 0 ? `${((obtained / max) * 100).toFixed(2)}%` : "0%";
//     }

//     const key = [section, level1, level2, level3, level4].join("|");
//     return marksMap[key] !== undefined ? marksMap[key].obtained : "";
//   };

//   const exportTableToExcel = (filename = "nested_marks.xlsx") => {
//     const wb = XLSX.utils.book_new();

//     const META_COLS = [
//       "Student",
//       "Dept",
//       "Course",
//       "Stream",
//       "Enrollment",
//       "Email",
//       "Phone",
//       "Date",
//       "Slot",
//     ];

//     const totalCols = META_COLS.length + flattenedHeaders.length;

//     const headerRows = Array.from({ length: 5 }, () =>
//       Array(totalCols).fill("")
//     );

//     META_COLS.forEach((label, ci) => {
//       headerRows[0][ci] = label;
//     });

//     const buildHeaderRow = (items, key) => {
//       const grouped = groupHeadersBy(items, key);

//       return Object.entries(grouped).map(([val, groupItems]) => {
//         if (key === "level4") return { name: val, colSpan: 1 };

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
//         const colSpan = children.reduce((s, c) => s + c.colSpan, 0);

//         return { name: val, colSpan, children };
//       });
//     };

//     const headerNodes = buildHeaderRow(flattenedHeaders, "section");

//     let colCursor = META_COLS.length;

//     const placeNode = (node, level) => {
//       headerRows[level][colCursor] = node.name;

//       if (node.children && node.children.length) {
//         node.children.forEach((child) => placeNode(child, level + 1));
//       } else {
//         colCursor++;
//       }
//     };

//     headerNodes.forEach((node) => placeNode(node, 0));

//     const dataRows = studentsData.map((studentObj) => {
//       const marksMap = getStudentMarksMap(studentObj);
//       const metaFromMap = studentsMetaMap[studentObj.student] || {};

//       const departmentName =
//         metaFromMap.departmentName || studentObj.department || "-";
//       const courseName = metaFromMap.courseName || studentObj.course || "-";
//       const stream = metaFromMap.stream || studentObj.stream || "-";
//       const enrollment =
//         metaFromMap.enrollment_number || studentObj.enrollment_number || "-";
//       const email = metaFromMap.email || studentObj.email || "-";
//       const phone = metaFromMap.phone_number || studentObj.phone_number || "-";
//       // ── use updated helpers that read slot_info first ──
//       const date = getStudentDate(studentObj, metaFromMap);
//       const slot = getStudentSlot(studentObj, metaFromMap);

//       const row = [
//         studentObj.student,
//         departmentName,
//         courseName,
//         stream,
//         enrollment,
//         email,
//         phone,
//         date,
//         slot,
//       ];

//       flattenedHeaders.forEach((header) => {
//         row.push(calculateDynamicValue(marksMap, header, studentObj));
//       });

//       return row;
//     });

//     const wsData = [...headerRows, ...dataRows];
//     const ws = XLSX.utils.aoa_to_sheet(wsData);

//     const merges = [];

//     META_COLS.forEach((_, ci) => {
//       merges.push({ s: { r: 0, c: ci }, e: { r: 4, c: ci } });
//     });

//     const addMerges = (node, level, startCol) => {
//       const endCol = startCol + node.colSpan - 1;

//       if (endCol > startCol) {
//         merges.push({
//           s: { r: level, c: startCol },
//           e: { r: level, c: endCol },
//         });
//       }

//       if (node.children && node.children.length) {
//         let cc = startCol;

//         node.children.forEach((child) => {
//           addMerges(child, level + 1, cc);
//           cc += child.colSpan;
//         });
//       } else if (level < 4) {
//         merges.push({
//           s: { r: level, c: startCol },
//           e: { r: 4, c: startCol },
//         });
//       }
//     };

//     let cc = META_COLS.length;

//     headerNodes.forEach((node) => {
//       addMerges(node, 0, cc);
//       cc += node.colSpan;
//     });

//     ws["!merges"] = merges;
//     ws["!cols"] = Array(totalCols).fill({ wch: 18 });

//     XLSX.utils.book_append_sheet(wb, ws, "Marks");
//     XLSX.writeFile(wb, filename);
//   };

//   const getTraitsFromAPI = async () => {
//     try {
//       setLoading(true);
//       const response = await fetchTraits();

//       if (response.success) {
//         setAllTraits(response.data);
//       } else {
//         throw new Error(response.message);
//       }
//     } catch (err) {
//       console.error("Failed to fetch traits:", err);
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
//         onClick={() => exportTableToExcel("nested_marks.xlsx")}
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
//             const metaFromMap = studentsMetaMap[studentObj.student] || {};

//             const {
//               course,
//               department,
//               email: directEmail,
//               enrollment_number: directEnroll,
//               phone_number: directPhone,
//               stream: directStream,
//             } = studentObj;

//             const departmentName =
//               metaFromMap.departmentName || department || "-";
//             const courseName = metaFromMap.courseName || course || "-";
//             const stream = metaFromMap.stream || directStream || "-";
//             const enrollment_number =
//               metaFromMap.enrollment_number || directEnroll || "-";
//             const email = metaFromMap.email || directEmail || "-";
//             const phone_number =
//               metaFromMap.phone_number || directPhone || "-";
//             // ── use updated helpers that read slot_info first ──
//             const date = getStudentDate(studentObj, metaFromMap);
//             const slot = getStudentSlot(studentObj, metaFromMap);

//             return (
//               <tr
//                 key={studentObj.student + "-" + idx}
//                 style={{
//                   background: idx % 2 ? "#fbfcfd" : "#fff",
//                   fontSize: 15,
//                   color: "#27364e",
//                 }}
//               >
//                 <td style={studentTdStyle}>{studentObj.student}</td>
//                 <td style={metaTdStyle}>{departmentName}</td>
//                 <td style={metaTdStyle}>{courseName}</td>
//                 <td style={metaTdStyle}>{stream}</td>
//                 <td style={metaTdStyle}>{enrollment_number}</td>
//                 <td style={metaTdStyle}>{email}</td>
//                 <td style={metaTdStyle}>{phone_number}</td>
//                 <td style={metaTdStyle}>{date}</td>
//                 <td style={metaTdStyle}>{slot}</td>

//                 {flattenedHeaders.map((header, i) => {
//                   const value = calculateDynamicValue(
//                     marksMap,
//                     header,
//                     studentObj
//                   );

//                   const isCalculated =
//                     header.meta?.type === "group-total-max" ||
//                     header.meta?.type === "group-total-received" ||
//                     header.meta?.type === "group-percentage" ||
//                     header.meta?.type === "coding-total-max" ||
//                     header.meta?.type === "coding-total-received" ||
//                     header.meta?.type === "coding-percentage";

//                   const isViolation = header.meta?.isViolation;

//                   return (
//                     <td
//                       key={i}
//                       style={{
//                         textAlign: "center",
//                         borderBottom: "1px solid #e5e7eb",
//                         borderRight: "1px solid #eee",
//                         padding: "10px 22px",
//                         fontWeight: isCalculated || isViolation ? 700 : 400,
//                         background: isViolation
//                           ? "#fff7ed"
//                           : isCalculated
//                           ? "#f8fafc"
//                           : "#fff",
//                         color: isViolation ? "#9a3412" : "#27364e",
//                         minWidth: 140,
//                       }}
//                     >
//                       {value}
//                     </td>
//                   );
//                 })}
//               </tr>
//             );
//           })}
//         </tbody>
//       </table>
//     </div>
//   );
// };

// const studentThStyle = {
//   background: "#f3f6fa",
//   fontWeight: 700,
//   fontSize: 14,
//   minWidth: 180,
//   borderBottom: "1px solid #c2c5c9",
//   borderRight: "1px solid #e3e6e9",
//   position: "sticky",
//   left: 0,
//   zIndex: 2,
//   padding: "10px 18px",
//   textAlign: "left",
// };

// const studentTdStyle = {
//   fontWeight: 600,
//   background: "#f6f8fb",
//   borderBottom: "1px solid #e5e7eb",
//   borderRight: "1px solid #eee",
//   position: "sticky",
//   left: 0,
//   zIndex: 1,
//   padding: "10px 18px",
//   minWidth: 180,
//   textAlign: "left",
// };

// const metaThStyle = {
//   background: "#f9fafb",
//   fontWeight: 600,
//   fontSize: 13,
//   minWidth: 140,
//   borderBottom: "1px solid #e5e7eb",
//   borderRight: "1px solid #eee",
//   padding: "10px 12px",
// };

// const metaTdStyle = {
//   textAlign: "left",
//   borderBottom: "1px solid #e5e7eb",
//   borderRight: "1px solid #eee",
//   padding: "8px 12px",
//   fontSize: 13,
// };

// export default NestedMarksTable;

import React, { useEffect, useRef } from "react";
import * as XLSX from "xlsx";
import { fetchTraits } from "../../../api/psycometric/psycometricApi";

const NestedMarksTable = ({
  studentsData = [],
  filteredSectionNames = [],
  studentsMetaMap = {},
}) => {
  console.log("Rendering NestedMarksTable with studentsData:", studentsData);

  const tableRef = useRef(null);
  const [allTraits, setAllTraits] = React.useState([]);
  const [loading, setLoading] = React.useState(false);

  const normalizeValue = (value) =>
    value !== null && value !== undefined ? String(value) : "";

  const hasValue = (value) =>
    value !== null && value !== undefined && String(value) !== "";

  const getAnswerMaxMarks = (ans) => {
    const possibleFields = [
      ans.max_marks,
      ans.maximum_marks,
      ans.total_marks,
      ans.full_marks,
      ans.marks,
      ans.question_marks,
      ans.weightage,
    ];

    const found = possibleFields.find(
      (v) => v !== null && v !== undefined && v !== "" && !isNaN(Number(v))
    );

    return found !== undefined ? Number(found) : 100;
  };

  // ─── SLOT HELPERS ──────────────────────────────────────────────────────────
  const getStudentDate = (studentObj, metaFromMap = {}) => {
    const slotInfo = studentObj?.slot_info;

    if (slotInfo?.slot_start_time) {
      try {
        const d = new Date(slotInfo.slot_start_time);
        if (!isNaN(d.getTime())) {
          const dd   = String(d.getUTCDate()).padStart(2, "0");
          const mm   = String(d.getUTCMonth() + 1).padStart(2, "0");
          const yyyy = d.getUTCFullYear();
          return `${dd}.${mm}.${yyyy}`;
        }
      } catch (_) {}
    }

    return (
      metaFromMap.date ||
      metaFromMap.exam_date ||
      metaFromMap.schedule_date ||
      studentObj.date ||
      studentObj.exam_date ||
      studentObj.schedule_date ||
      studentObj.test_date ||
      "N/A"
    );
  };

  const getStudentSlot = (studentObj, metaFromMap = {}) => {
    const slotInfo = studentObj?.slot_info;

    if (slotInfo?.slot_start_time) {
      try {
        const d = new Date(slotInfo.slot_start_time);
        if (!isNaN(d.getTime())) {
          const hh  = String(d.getUTCHours()).padStart(2, "0");
          const min = String(d.getUTCMinutes()).padStart(2, "0");
          return `${hh}:${min}`;
        }
      } catch (_) {}
    }

    return (
      metaFromMap.slot ||
      metaFromMap.slot_time ||
      metaFromMap.exam_slot ||
      studentObj.slot ||
      studentObj.slot_time ||
      studentObj.exam_slot ||
      studentObj.schedule_slot ||
      "N/A"
    );
  };

  // ─── TIME SPENT HELPER ─────────────────────────────────────────────────────
  /**
   * Returns the top-level time_spent value in minutes.
   * The field is already in minutes on the student object.
   * Falls back to summing coding answer time_spent values (which are in
   * seconds) and converting, if the top-level field is absent.
   */
  const getTimeSpent = (studentObj) => {
    // Primary: top-level time_spent (minutes)
    const topLevel = studentObj?.time_spent;
    if (topLevel !== null && topLevel !== undefined && !isNaN(Number(topLevel))) {
      return Number(topLevel);
    }

    // Fallback: sum coding answer time_spent (seconds → minutes, rounded)
    let totalSeconds = 0;
    let found = false;
    (studentObj.responses || []).forEach((section) => {
      (section.answers || []).forEach((ans) => {
        if (ans.time_spent !== null && ans.time_spent !== undefined) {
          totalSeconds += Number(ans.time_spent || 0);
          found = true;
        }
      });
    });

    if (found) {
      return Math.round(totalSeconds / 60);
    }

    return "N/A";
  };
  // ──────────────────────────────────────────────────────────────────────────

  const getCopyPasteCount = (studentObj) => {
    const counts = studentObj?.violation_counts || {};
    return Number(counts.paste || 0);
  };

  const getTabSwitchCount = (studentObj) => {
    const counts = studentObj?.violation_counts || {};
    return Number(counts.tab_switch || 0);
  };

  const { headerStructure, codingQuestionsBySection } = React.useMemo(() => {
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

    filteredStudentsData.forEach((studentObj) => {
      (studentObj.responses || []).forEach((section) => {
        const sectionName = section.section_name;

        if (!structure[sectionName]) structure[sectionName] = {};

        (section.answers || []).forEach((ans) => {
          const hasAnyLevel =
            hasValue(ans.level1) ||
            hasValue(ans.level2) ||
            hasValue(ans.level3) ||
            hasValue(ans.level4);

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

          const l1 = normalizeValue(ans.level1);
          const l2 = normalizeValue(ans.level2);
          const l3 = normalizeValue(ans.level3);
          const l4 = normalizeValue(ans.level4);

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
    };
  }, [studentsData, filteredSectionNames]);

  const flattenedHeaders = React.useMemo(() => {
    const arr = [];

    const pushTotalReceivedPercentage = ({
      section,
      level1,
      level2 = "",
      level3 = "",
      targetLevel,
      sourceLevel1,
      sourceLevel2,
      sourceLevel3,
    }) => {
      const baseMeta = {
        targetLevel,
        sourceLevel1,
        sourceLevel2,
        sourceLevel3,
      };

      arr.push({
        section,
        level1,
        level2,
        level3,
        level4: "Total",
        meta: {
          type: "group-total-max",
          ...baseMeta,
        },
      });

      arr.push({
        section,
        level1,
        level2,
        level3,
        level4: "Received",
        meta: {
          type: "group-total-received",
          ...baseMeta,
        },
      });

      arr.push({
        section,
        level1,
        level2,
        level3,
        level4: "Percentage",
        meta: {
          type: "group-percentage",
          ...baseMeta,
        },
      });
    };

    Object.entries(headerStructure).forEach(([section, l1s]) => {
      Object.entries(l1s).forEach(([l1, l2s]) => {
        const level2Entries = Object.entries(l2s || {});

        const hasRealLevel3 = level2Entries.some(([, l3s]) =>
          Object.keys(l3s || {}).some((l3) => l3 !== "")
        );

        const hasRealLevel4 = level2Entries.some(([, l3s]) =>
          Object.values(l3s || {}).some((l4s) =>
            (l4s || []).some((l4) => l4 !== "")
          )
        );

        level2Entries.forEach(([l2, l3s]) => {
          const level3Entries = Object.entries(l3s || {});

          level3Entries.forEach(([l3, l4s]) => {
            const cleanL4s = Array.isArray(l4s) ? l4s : [];

            cleanL4s.forEach((l4) => {
              arr.push({
                section,
                level1: l1,
                level2: l2,
                level3: l3,
                level4: l4,
                meta: {
                  type: "marks",
                  coding: false,
                  remarks: false,
                },
              });
            });

            if (hasRealLevel4 && l3 !== "") {
              pushTotalReceivedPercentage({
                section,
                level1: l1,
                level2: l2,
                level3: `${l3} Summary`,
                targetLevel: "level3",
                sourceLevel1: l1,
                sourceLevel2: l2,
                sourceLevel3: l3,
              });
            }
          });

          if (hasRealLevel3 && !hasRealLevel4 && l2 !== "") {
            pushTotalReceivedPercentage({
              section,
              level1: l1,
              level2: `${l2} Summary`,
              level3: "",
              targetLevel: "level2",
              sourceLevel1: l1,
              sourceLevel2: l2,
            });
          }
        });

        if (!hasRealLevel3 && !hasRealLevel4) {
          pushTotalReceivedPercentage({
            section,
            level1: `${l1} Summary`,
            level2: "",
            level3: "",
            targetLevel: "level1",
            sourceLevel1: l1,
          });
        }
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
              type: "marks",
              coding: true,
              remarks: false,
              question_id: qid,
              qIndex: idx + 1,
            },
          });
        });

        arr.push({
          section,
          level1: "Coding Summary",
          level2: "",
          level3: "",
          level4: "Total",
          meta: {
            type: "coding-total-max",
          },
        });

        arr.push({
          section,
          level1: "Coding Summary",
          level2: "",
          level3: "",
          level4: "Received",
          meta: {
            type: "coding-total-received",
          },
        });

        arr.push({
          section,
          level1: "Coding Summary",
          level2: "",
          level3: "",
          level4: "Percentage",
          meta: {
            type: "coding-percentage",
          },
        });
      }

      arr.push({
        section,
        level1: "Remarks",
        level2: "",
        level3: "",
        level4: "",
        meta: {
          type: "remarks",
          coding: false,
          remarks: true,
        },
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
              type: "marks",
              coding: true,
              remarks: false,
              question_id: qid,
              qIndex: idx + 1,
            },
          });
        });

        arr.push({
          section,
          level1: "Coding Summary",
          level2: "",
          level3: "",
          level4: "Total",
          meta: {
            type: "coding-total-max",
          },
        });

        arr.push({
          section,
          level1: "Coding Summary",
          level2: "",
          level3: "",
          level4: "Received",
          meta: {
            type: "coding-total-received",
          },
        });

        arr.push({
          section,
          level1: "Coding Summary",
          level2: "",
          level3: "",
          level4: "Percentage",
          meta: {
            type: "coding-percentage",
          },
        });

        arr.push({
          section,
          level1: "Remarks",
          level2: "",
          level3: "",
          level4: "",
          meta: {
            type: "remarks",
            coding: false,
            remarks: true,
          },
        });
      }
    });

    arr.push({
      section: "Violation Logs",
      level1: "Copy/Paste",
      level2: "",
      level3: "",
      level4: "",
      meta: {
        type: "violation-copy-paste",
        isViolation: true,
      },
    });

    arr.push({
      section: "Violation Logs",
      level1: "Tab Switch",
      level2: "",
      level3: "",
      level4: "",
      meta: {
        type: "violation-tab-switch",
        isViolation: true,
      },
    });

    return arr;
  }, [headerStructure, codingQuestionsBySection]);

  const groupHeadersBy = (headers, key) => {
    const grouped = {};

    headers.forEach((h) => {
      const val = h[key] || "";
      grouped[val] = grouped[val] || [];
      grouped[val].push(h);
    });

    return grouped;
  };

  // ─── META COLUMNS DEFINITION ───────────────────────────────────────────────
  // Centralised so header rendering and Excel export stay in sync.
  const META_COLS = [
    "Student",
    "Dept",
    "Course",
    "Stream",
    "Enrollment",
    "Email",
    "Phone",
    "Date",
    "Slot",
    "Time Spent (in minutes)", // ← NEW
  ];
  // ──────────────────────────────────────────────────────────────────────────

  const renderHeaders = () => {
    const buildHeaderRow = (items, key) => {
      const grouped = groupHeadersBy(items, key);

      return Object.entries(grouped).map(([val, groupItems]) => {
        if (key === "level4") {
          return {
            name: val,
            colSpan: 1,
            meta: groupItems[0]?.meta || {},
          };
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
        const isViolation =
          val === "Violation Logs" ||
          groupItems.some((x) => x.meta?.isViolation);

        return {
          name: val,
          colSpan,
          children,
          meta: {
            isViolation,
          },
        };
      });
    };

    const rows = [[], [], [], [], []];
    const headerNodes = buildHeaderRow(flattenedHeaders, "section");

    function fillRows(nodes, level) {
      nodes.forEach((node, i) => {
        const isViolation = node.meta?.isViolation;

        rows[level].push(
          <th
            key={`${level}-${i}-${node.name}`}
            colSpan={node.colSpan}
            style={{
              fontWeight: 600,
              fontSize: 16,
              background: isViolation ? "#fff7ed" : "#f9fafb",
              color: isViolation ? "#9a3412" : "#111827",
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

    // rowSpan for the fixed meta columns — must match META_COLS.length order
    return (
      <>
        <tr>
          <th rowSpan={5} style={studentThStyle}>
            Student
          </th>
          <th rowSpan={5} style={metaThStyle}>
            Dept
          </th>
          <th rowSpan={5} style={metaThStyle}>
            Course
          </th>
          <th rowSpan={5} style={{ ...metaThStyle, minWidth: 120 }}>
            Stream
          </th>
          <th rowSpan={5} style={metaThStyle}>
            Enrollment
          </th>
          <th rowSpan={5} style={{ ...metaThStyle, minWidth: 180 }}>
            Email
          </th>
          <th rowSpan={5} style={metaThStyle}>
            Phone
          </th>
          <th rowSpan={5} style={metaThStyle}>
            Date
          </th>
          <th rowSpan={5} style={metaThStyle}>
            Slot
          </th>
          {/* ── NEW: Time Spent column ── */}
          <th rowSpan={5} style={{ ...metaThStyle, minWidth: 160 }}>
            Time Spent (in minutes)
          </th>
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
          hasValue(ans.level1) ||
          hasValue(ans.level2) ||
          hasValue(ans.level3) ||
          hasValue(ans.level4);

        if (!hasAnyLevel) {
          const qids = codingQuestionsBySection[sectionName] || [];
          const qid = ans.question_id ?? ans.id ?? null;
          const qIndex = qids.indexOf(qid);
          const qLabel = qIndex >= 0 ? `Q${qIndex + 1}` : `Q?`;
          const key = [sectionName, qLabel, "", "", ""].join("|");

          if (!marksMap[key]) {
            marksMap[key] = {
              obtained: 0,
              max: 0,
            };
          }

          marksMap[key].obtained += Number(ans.marks_obtained || 0);
          marksMap[key].max += getAnswerMaxMarks(ans);

          return;
        }

        const key = [
          sectionName,
          normalizeValue(ans.level1),
          normalizeValue(ans.level2),
          normalizeValue(ans.level3),
          normalizeValue(ans.level4),
        ].join("|");

        if (!marksMap[key]) {
          marksMap[key] = {
            obtained: 0,
            max: 0,
          };
        }

        marksMap[key].obtained += Number(ans.marks_obtained || 0);
        marksMap[key].max += getAnswerMaxMarks(ans);
      });
    });

    return marksMap;
  };

  const getGroupTotal = (marksMap, header) => {
    const { section, meta } = header;

    let obtained = 0;
    let max = 0;

    Object.entries(marksMap).forEach(([key, value]) => {
      const [s, l1, l2, l3] = key.split("|");

      if (s !== section) return;

      let matched = false;

      if (meta.targetLevel === "level1") {
        matched = l1 === meta.sourceLevel1;
      }

      if (meta.targetLevel === "level2") {
        matched = l1 === meta.sourceLevel1 && l2 === meta.sourceLevel2;
      }

      if (meta.targetLevel === "level3") {
        matched =
          l1 === meta.sourceLevel1 &&
          l2 === meta.sourceLevel2 &&
          l3 === meta.sourceLevel3;
      }

      if (matched) {
        obtained += Number(value?.obtained || 0);
        max += Number(value?.max || 0);
      }
    });

    return { obtained, max };
  };

  const getCodingTotal = (marksMap, section) => {
    let obtained = 0;
    let max = 0;

    Object.entries(marksMap).forEach(([key, value]) => {
      const [s, l1] = key.split("|");

      if (s === section && /^Q\d+$/.test(l1)) {
        obtained += Number(value?.obtained || 0);
        max += Number(value?.max || 0);
      }
    });

    return { obtained, max };
  };

  const calculateDynamicValue = (marksMap, header, studentObj) => {
    const { section, level1, level2, level3, level4, meta } = header;

    if (meta?.type === "remarks") return "";

    if (meta?.type === "violation-copy-paste") {
      return getCopyPasteCount(studentObj);
    }

    if (meta?.type === "violation-tab-switch") {
      return getTabSwitchCount(studentObj);
    }

    if (meta?.type === "group-total-max") {
      const { max } = getGroupTotal(marksMap, header);
      return max;
    }

    if (meta?.type === "group-total-received") {
      const { obtained } = getGroupTotal(marksMap, header);
      return obtained;
    }

    if (meta?.type === "group-percentage") {
      const { obtained, max } = getGroupTotal(marksMap, header);
      return max > 0 ? `${((obtained / max) * 100).toFixed(2)}%` : "0%";
    }

    if (meta?.type === "coding-total-max") {
      const { max } = getCodingTotal(marksMap, section);
      return max;
    }

    if (meta?.type === "coding-total-received") {
      const { obtained } = getCodingTotal(marksMap, section);
      return obtained;
    }

    if (meta?.type === "coding-percentage") {
      const { obtained, max } = getCodingTotal(marksMap, section);
      return max > 0 ? `${((obtained / max) * 100).toFixed(2)}%` : "0%";
    }

    const key = [section, level1, level2, level3, level4].join("|");
    return marksMap[key] !== undefined ? marksMap[key].obtained : "";
  };

  const exportTableToExcel = (filename = "nested_marks.xlsx") => {
    const wb = XLSX.utils.book_new();

    const totalCols = META_COLS.length + flattenedHeaders.length;

    const headerRows = Array.from({ length: 5 }, () =>
      Array(totalCols).fill("")
    );

    META_COLS.forEach((label, ci) => {
      headerRows[0][ci] = label;
    });

    const buildHeaderRow = (items, key) => {
      const grouped = groupHeadersBy(items, key);

      return Object.entries(grouped).map(([val, groupItems]) => {
        if (key === "level4") return { name: val, colSpan: 1 };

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
        const colSpan = children.reduce((s, c) => s + c.colSpan, 0);

        return { name: val, colSpan, children };
      });
    };

    const headerNodes = buildHeaderRow(flattenedHeaders, "section");

    let colCursor = META_COLS.length;

    const placeNode = (node, level) => {
      headerRows[level][colCursor] = node.name;

      if (node.children && node.children.length) {
        node.children.forEach((child) => placeNode(child, level + 1));
      } else {
        colCursor++;
      }
    };

    headerNodes.forEach((node) => placeNode(node, 0));

    const dataRows = studentsData.map((studentObj) => {
      const marksMap = getStudentMarksMap(studentObj);
      const metaFromMap = studentsMetaMap[studentObj.student] || {};

      const departmentName =
        metaFromMap.departmentName || studentObj.department || "-";
      const courseName = metaFromMap.courseName || studentObj.course || "-";
      const stream = metaFromMap.stream || studentObj.stream || "-";
      const enrollment =
        metaFromMap.enrollment_number || studentObj.enrollment_number || "-";
      const email = metaFromMap.email || studentObj.email || "-";
      const phone = metaFromMap.phone_number || studentObj.phone_number || "-";
      const date = getStudentDate(studentObj, metaFromMap);
      const slot = getStudentSlot(studentObj, metaFromMap);
      // ── NEW: time spent ──
      const timeSpent = getTimeSpent(studentObj);

      const row = [
        studentObj.student,
        departmentName,
        courseName,
        stream,
        enrollment,
        email,
        phone,
        date,
        slot,
        timeSpent, // ← NEW
      ];

      flattenedHeaders.forEach((header) => {
        row.push(calculateDynamicValue(marksMap, header, studentObj));
      });

      return row;
    });

    const wsData = [...headerRows, ...dataRows];
    const ws = XLSX.utils.aoa_to_sheet(wsData);

    const merges = [];

    META_COLS.forEach((_, ci) => {
      merges.push({ s: { r: 0, c: ci }, e: { r: 4, c: ci } });
    });

    const addMerges = (node, level, startCol) => {
      const endCol = startCol + node.colSpan - 1;

      if (endCol > startCol) {
        merges.push({
          s: { r: level, c: startCol },
          e: { r: level, c: endCol },
        });
      }

      if (node.children && node.children.length) {
        let cc = startCol;

        node.children.forEach((child) => {
          addMerges(child, level + 1, cc);
          cc += child.colSpan;
        });
      } else if (level < 4) {
        merges.push({
          s: { r: level, c: startCol },
          e: { r: 4, c: startCol },
        });
      }
    };

    let cc = META_COLS.length;

    headerNodes.forEach((node) => {
      addMerges(node, 0, cc);
      cc += node.colSpan;
    });

    ws["!merges"] = merges;
    ws["!cols"] = Array(totalCols).fill({ wch: 18 });

    XLSX.utils.book_append_sheet(wb, ws, "Marks");
    XLSX.writeFile(wb, filename);
  };

  const getTraitsFromAPI = async () => {
    try {
      setLoading(true);
      const response = await fetchTraits();

      if (response.success) {
        setAllTraits(response.data);
      } else {
        throw new Error(response.message);
      }
    } catch (err) {
      console.error("Failed to fetch traits:", err);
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

            const departmentName =
              metaFromMap.departmentName || department || "-";
            const courseName = metaFromMap.courseName || course || "-";
            const stream = metaFromMap.stream || directStream || "-";
            const enrollment_number =
              metaFromMap.enrollment_number || directEnroll || "-";
            const email = metaFromMap.email || directEmail || "-";
            const phone_number =
              metaFromMap.phone_number || directPhone || "-";
            const date = getStudentDate(studentObj, metaFromMap);
            const slot = getStudentSlot(studentObj, metaFromMap);
            // ── NEW: time spent ──
            const timeSpent = getTimeSpent(studentObj);

            return (
              <tr
                key={studentObj.student + "-" + idx}
                style={{
                  background: idx % 2 ? "#fbfcfd" : "#fff",
                  fontSize: 15,
                  color: "#27364e",
                }}
              >
                <td style={studentTdStyle}>{studentObj.student}</td>
                <td style={metaTdStyle}>{departmentName}</td>
                <td style={metaTdStyle}>{courseName}</td>
                <td style={metaTdStyle}>{stream}</td>
                <td style={metaTdStyle}>{enrollment_number}</td>
                <td style={metaTdStyle}>{email}</td>
                <td style={metaTdStyle}>{phone_number}</td>
                <td style={metaTdStyle}>{date}</td>
                <td style={metaTdStyle}>{slot}</td>
                {/* ── NEW: Time Spent cell ── */}
                <td style={{ ...metaTdStyle, textAlign: "center" }}>
                  {timeSpent}
                </td>

                {flattenedHeaders.map((header, i) => {
                  const value = calculateDynamicValue(
                    marksMap,
                    header,
                    studentObj
                  );

                  const isCalculated =
                    header.meta?.type === "group-total-max" ||
                    header.meta?.type === "group-total-received" ||
                    header.meta?.type === "group-percentage" ||
                    header.meta?.type === "coding-total-max" ||
                    header.meta?.type === "coding-total-received" ||
                    header.meta?.type === "coding-percentage";

                  const isViolation = header.meta?.isViolation;

                  return (
                    <td
                      key={i}
                      style={{
                        textAlign: "center",
                        borderBottom: "1px solid #e5e7eb",
                        borderRight: "1px solid #eee",
                        padding: "10px 22px",
                        fontWeight: isCalculated || isViolation ? 700 : 400,
                        background: isViolation
                          ? "#fff7ed"
                          : isCalculated
                          ? "#f8fafc"
                          : "#fff",
                        color: isViolation ? "#9a3412" : "#27364e",
                        minWidth: 140,
                      }}
                    >
                      {value}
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

const studentThStyle = {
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
};

const studentTdStyle = {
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
};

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