import React, { useEffect, useMemo, useState } from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import CustomSelect from "../../../components/Select";

const NewExamChartSection = ({ exams, sectionAverageList }) => {
  const [selectedExams, setSelectedExams] = useState([]);

  const examOptions = useMemo(() => {
    return exams.map((exam) => ({
      value: exam.schedule_id,
      label: exam.test_name,
    }));
  }, [exams]);

  const chartData = useMemo(() => {
    if (!selectedExams.length) return [];

    const sectionMap = new Map(); // section_name → { yourMarks: [], avgMarks: [] }

    selectedExams.forEach((selectedExam) => {
      const exam = exams.find((e) => e.schedule_id === selectedExam.value);
      if (!exam) return;

      Object.values(exam.sections).forEach((sectionList) => {
        sectionList.forEach((section) => {
          const { section_name, total_marks } = section;

          if (!sectionMap.has(section_name)) {
            sectionMap.set(section_name, { yourMarks: [], avgMarks: [] });
          }

          const row = sectionMap.get(section_name);
          row.yourMarks.push(total_marks);

          // Find average; default 0 if not present
          const avgObj = sectionAverageList.find((a) => a.section_name === section_name);
          row.avgMarks.push(avgObj ? avgObj.average_marks : 0);
        });
      });
    });

    // Flatten into one row per section
    const data = [];
    for (const [sectionName, { yourMarks, avgMarks }] of sectionMap.entries()) {
      data.push({
        section: sectionName,
        yourMarks: yourMarks.length > 0 ? yourMarks[0] : 0,
        avgMarks: avgMarks.length > 0 ? avgMarks[0] : 0,
      });
    }

    return data;
  }, [selectedExams, exams, sectionAverageList]);

  const handleSelect = (selected) => {
    console.log("Selected exams in NewExamChartSection:", selected);
    setSelectedExams(Array.isArray(selected) ? selected : [selected]);
  };

  const isEmpty = !chartData.length;

  useEffect(() => {
    console.log("Rendering NewExamChartSection with exams:", exams);
  }, []);

  return (
    <div className="p-4 rounded-lg bg-white shadow-sm w-full">
      <h3 className="text-lg font-semibold mb-3">Section‑wise Performance</h3>

      {/* Exam selector */}
      <div className="mb-4">
        <CustomSelect
          data={examOptions}
          config={{ key: "value", label: "label" }}
          label="Select Exams"
          onSelect={handleSelect}
          value={selectedExams}
          isMulti={true}
          width="100%"
        />
      </div>

      {/* Chart or placeholder */}
      {isEmpty ? (
        <div className="flex items-center justify-center h-64 text-gray-500 border border-dashed rounded-lg">
          No data yet
        </div>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 40 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="section" interval={0} angle={-45} textAnchor="end" height={60} />
            <YAxis domain={[0, "dataMax + 1"]} />
            <Tooltip />
            <Legend />
            <Bar dataKey="yourMarks" name="Your Marks" fill="#3b82f6" />
            <Bar dataKey="avgMarks" name="Section Average" fill="#6b7280" />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
};

export default NewExamChartSection;
