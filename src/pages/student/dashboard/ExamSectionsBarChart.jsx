import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
  CartesianGrid,
  LabelList,
} from "recharts";

const TRUNCATE_LIMIT = 20;

const truncate = (text) => {
  if (text.length <= TRUNCATE_LIMIT) return text;
  return text.substring(0, TRUNCATE_LIMIT - 3) + "...";
};

const ExamSectionsBarChart = ({ exams }) => {
  // Prepare data for chart as before
  const data = exams.map(({ test_name, schedule_id, sections }) => {
    const aptitudeMarks =
      sections.aptitude.reduce((sum, sec) => sum + (sec.total_marks || 0), 0) || 0;
    const codingMarks =
      sections.coding.reduce((sum, sec) => sum + (sec.total_marks || 0), 0) || 0;

    return {
      // Full label for dropdown, truncated for x-axis with truncate function
      fullName: `${test_name} (Sched ${schedule_id})`,
      name: truncate(`${test_name} (Sched ${schedule_id})`),
      aptitude: aptitudeMarks,
      coding: codingMarks,
    };
  });

  return (
    <ResponsiveContainer width="100%" height={350}>
      <BarChart
        data={data}
        margin={{ top: 20, right: 30, left: 20, bottom: 60 }}
        barGap={5}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" interval={0} angle={-45} textAnchor="end" height={60} />
        <YAxis />
        <Tooltip
          formatter={(value) => value}
          labelFormatter={(label) => {
            // Show full label in tooltip
            const item = data.find((d) => d.name === label);
            return item ? item.fullName : label;
          }}
        />
        <Legend verticalAlign="top" />
        <Bar dataKey="aptitude" fill="#8884d8" name="Aptitude Marks">
          <LabelList dataKey="aptitude" position="top" />
        </Bar>
        <Bar dataKey="coding" fill="#82ca9d" name="Coding Marks">
          <LabelList dataKey="coding" position="top" />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
};

export default ExamSectionsBarChart;
