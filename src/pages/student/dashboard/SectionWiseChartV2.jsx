import React, { useMemo, useState, useEffect } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from "recharts";
import CustomSelect from "../../../components/Select";

const SectionWiseChartV2 = ({ data = [] }) => {

  const [selectedExams, setSelectedExams] = useState([]);

  // 🔥 Prepare dropdown data
  const examOptions = useMemo(() => {
    return data.map(item => ({
      id: item.name,
      name: item.name
    }));
  }, [data]);

  // 🔥 Default select all exams when data loads
  useEffect(() => {
    if (data?.length) {
      setSelectedExams(
        data.map(item => ({
          value: item.name,
          label: item.name
        }))
      );
    }
  }, [data]);

  // 🔥 Filter exams based on selected exams
  const filteredData = useMemo(() => {
    if (!selectedExams.length) return [];

    const selectedNames = selectedExams.map(e => e.value);
    return data.filter(item => selectedNames.includes(item.name));
  }, [data, selectedExams]);

  // 1️⃣ Transform nested → flat for recharts
  const transformedData = useMemo(() => {
    if (!filteredData?.length) return [];

    return filteredData.map(item => {
      const flat = {
        assessment: item.name,
        schedule_start: item.schedule_start,
        schedule_end: item.schedule_end
      };

      item.marks?.forEach(section => {
        flat[section.name] = section.marks;
      });

      return flat;
    });
  }, [filteredData]);

  // 2️⃣ Extract all unique sections dynamically
  const allSections = useMemo(() => {
    const set = new Set();
    filteredData.forEach(item => {
      item.marks?.forEach(section => {
        if (section?.name) set.add(section.name);
      });
    });
    return [...set];
  }, [filteredData]);

  const colorPalette = [
    "#3B82F6",
    "#EF4444",
    "#10B981",
    "#F59E0B",
    "#8B5CF6",
    "#EC4899",
    "#14B8A6",
    "#F97316",
    "#6366F1",
    "#22C55E"
  ];

  return (
    <div className="w-full flex flex-col gap-6 mt-4">

      {/* 🔥 Multi Select Dropdown */}
      <CustomSelect
        data={examOptions}
        config={{ key: "id", label: "name" }}
        label="Select Assessments to Compare"
        isMulti
        value={selectedExams}
        onSelect={(selected) => {
          if (selected && selected.length > 0) {
            setSelectedExams(selected);
          } else {
            setSelectedExams([]);
          }
        }}
        width="100%"
      />

      {/* 🔥 If nothing selected */}
      {transformedData.length === 0 ? (
        <div className="text-center text-gray-400 py-10">
          Please select at least one assessment to display
        </div>
      ) : (
        <div style={{ width: "100%", height: 500 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={transformedData}
              margin={{ top: 20, right: 30, left: 50, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" />

              <XAxis
                dataKey="assessment"
                padding={{ left: 50, right: 20 }} // 🔥 space before first exam
              />

              <YAxis />

              <Tooltip
                formatter={(value, name) => [`${value}`, name]}
                labelFormatter={(label) => `Exam: ${label}`}
              />

              <Legend />

              {allSections.map((section, index) => (
                <Line
                  key={section}
                  type="linear"
                  dataKey={section}
                  stroke={colorPalette[index % colorPalette.length]}
                  strokeWidth={2}
                  dot={{ r: 4 }}
                  activeDot={{ r: 6 }}
                  connectNulls
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default SectionWiseChartV2;
