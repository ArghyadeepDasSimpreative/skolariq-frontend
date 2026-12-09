import React from "react";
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

const PointGraphDummy = () => {

  // 🔹 Dummy Data (Nested Format)
  const assessmentData = [
    {
      name: "Assessment 1",
      marks: [
        { name: "Aptitude", marks: 18 },
        { name: "Coding", marks: 12 },
        { name: "English", marks: 15 }
      ]
    },
    {
      name: "Assessment 2",
      marks: [
        { name: "Aptitude", marks: 20 },
        { name: "English", marks: 17 }
      ]
    },
    {
      name: "Assessment 3",
      marks: [
        { name: "Coding", marks: 14 },
        { name: "English", marks: 18 },
        { name: "Physics", marks: 12 }
      ]
    },
    {
      name: "Assessment 4",
      marks: [
        { name: "Aptitude", marks: 22 },
        { name: "Coding", marks: 15 }
      ]
    },
    {
      name: "Assessment 5",
      marks: [
        { name: "Aptitude", marks: 19 },
        { name: "English", marks: 16 },
        { name: "Chemistry", marks: 13 }
      ]
    },
    {
      name: "Assessment 6",
      marks: [
        { name: "Coding", marks: 13 },
        { name: "English", marks: 19 }
      ]
    },
    {
      name: "Assessment 7",
      marks: [
        { name: "Aptitude", marks: 17 },
        { name: "Math", marks: 20 }
      ]
    },
    {
      name: "Assessment 8",
      marks: [
        { name: "Aptitude", marks: 23 },
        { name: "Coding", marks: 14 },
        { name: "English", marks: 17 }
      ]
    },
    {
      name: "Assessment 9",
      marks: [
        { name: "Coding", marks: 18 },
        { name: "English", marks: 16 },
        { name: "Physics", marks: 14 }
      ]
    },
    {
      name: "Assessment 10",
      marks: [
        { name: "Aptitude", marks: 24 },
        { name: "Coding", marks: 19 },
        { name: "Physics", marks: 15 },
        { name: "Biology", marks: 18 }
      ]
    }
  ];

  // 🔹 Transform nested data to flat structure
  const transformData = (data) => {
    return data.map(item => {
      const flat = { assessment: item.name };

      item.marks.forEach(subject => {
        flat[subject.name] = subject.marks;
      });

      return flat;
    });
  };

  // 🔹 Extract all unique subjects dynamically
  const getAllSubjects = (data) => {
    return [
      ...new Set(
        data.flatMap(item => item.marks.map(m => m.name))
      )
    ];
  };

  const transformedData = transformData(assessmentData);
  const subjects = getAllSubjects(assessmentData);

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
    <div style={{ width: "100%", height: 500 }}>
      <ResponsiveContainer>
        <LineChart
          data={transformedData}
          margin={{ top: 20, right: 30, left: 20, bottom: 10 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="assessment" />
          <YAxis />
          <Tooltip />
          <Legend />

          {subjects.map((subject, index) => (
            <Line
              key={subject}
              type="linear"
              dataKey={subject}
              stroke={colorPalette[index % colorPalette.length]}
              strokeWidth={2}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
              connectNulls   // 🔥 Allows line to continue if subject missing in some assessments
            />
          ))}
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
};

export default PointGraphDummy;
