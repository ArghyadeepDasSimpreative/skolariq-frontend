import {
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend, LabelList, ResponsiveContainer,
  LineChart, Line, CartesianGrid
} from 'recharts';

// Helper to flatten exam-section pairs into single data series for x axis
function getOrderedSectionPairs(exams) {
  // Returns [{exam, section}] in display order
  const pairs = [];
  exams.forEach(exam => {
    exam.sections.aptitude.forEach(sec => pairs.push({
      exam: exam.test_name,
      section: sec.section_name
    }));
    exam.sections.coding.forEach(sec => pairs.push({
      exam: exam.test_name,
      section: sec.section_name
    }));
  });
  return pairs;
}

// Helper for bar data (grouped by exam)
function getGroupedBarData(exams) {
  return exams.map(exam => {
    const row = { exam: exam.test_name };
    exam.sections.aptitude.forEach(sec => row[sec.section_name] = Math.max(0, Number(sec.total_marks)));
    exam.sections.coding.forEach(sec => row[sec.section_name] = Math.max(0, Number(sec.total_marks)));
    return row;
  });
}

// Helper for combined line data: x axis = exam-section string, y1 = student, y2 = avg
function getComparisonLineData(exams, sectionAverageList, codingSectionAverages) {
  // Lookup for averages
  const avgMap = {};
  [...sectionAverageList, ...codingSectionAverages].forEach(s => {
    avgMap[s.section_name] = Number(s.average_marks);
  });

  const lineData = [];
  exams.forEach(exam => {
    [...exam.sections.aptitude, ...exam.sections.coding].forEach(sec => {
      lineData.push({
        x: `${exam.test_name} - ${sec.section_name}`,
        exam: exam.test_name,
        section: sec.section_name,
        student: Number(sec.total_marks),
        average: avgMap[sec.section_name] ?? null
      });
    });
  });
  return lineData;
}

const blue = "#1976d2";
const green = "#13c380";
const barColors = [blue, green, "#faad14", "#f06595", "#845ef7", "#495057"];

function SectionDetailsDualGraph({ exams, sectionAverageList, codingSectionAverages }) {
  // Defensive checks for required iterable props
  const invalidProps = [];
  if (!Array.isArray(exams)) invalidProps.push("exams");
  if (!Array.isArray(sectionAverageList)) invalidProps.push("sectionAverageList");
  if (!Array.isArray(codingSectionAverages)) invalidProps.push("codingSectionAverages");

  if (invalidProps.length > 0) {
    return (
      <div className="text-red-600 bg-red-100 p-6 rounded-lg font-bold">
        <p>Error: The following required data are not iterable arrays:</p>
        <ul className="mt-2 list-disc ml-6">
          {invalidProps.map(p => (
            <li key={p}>{p}</li>
          ))}
        </ul>
        <p className="mt-4">Please check your data source or API response.</p>
      </div>
    );
  }

  // BAR DATA
  const barData = getGroupedBarData(exams);
  const allSectionNames = new Set();
  exams.forEach(exam => {
    exam.sections.aptitude.forEach(sec => allSectionNames.add(sec.section_name));
    exam.sections.coding.forEach(sec => allSectionNames.add(sec.section_name));
  });
  const sectionNamesArr = Array.from(allSectionNames);

  // LINE DATA
  const lineData = getComparisonLineData(exams, sectionAverageList, codingSectionAverages);

  return (
    <div className='flex flex-row w-full gap-8'>
      {/* 1. BAR CHART: Exams on X, bars per section */}
      <div className='flex-1'>
        <h3 className='font-bold mb-2'>Section-wise Marks per Exam</h3>
        <ResponsiveContainer width="100%" height={360}>
          <BarChart data={barData} margin={{ top: 20, right: 20, left: 10, bottom: 60 }}>
            <XAxis dataKey="exam" angle={-25} textAnchor="end" />
            <YAxis />
            <Tooltip />
            <Legend />
            {sectionNamesArr.map((section, i) => (
              <Bar
                key={section}
                dataKey={section}
                name={section}
                fill={barColors[i % barColors.length]}
                maxBarSize={50}
                radius={[12, 12, 0, 0]}
              >
                <LabelList dataKey={section} position="top" />
              </Bar>
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
      {/* 2. LINE CHART: x axis = exam-section, two lines */}
      <div className='flex-1'>
        <h3 className='font-bold mb-2'>Overall Section Progress vs Average</h3>
        <ResponsiveContainer width="100%" height={360}>
          <LineChart data={lineData} margin={{ top: 20, right: 20, left: 10, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="x" angle={-35} textAnchor="end" interval={0} height={70} />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="student"
              name="This Student"
              stroke={blue}
              strokeWidth={3}
              dot={{ r: 5, fill: blue }}
              connectNulls
            />
            <Line
              type="monotone"
              dataKey="average"
              name="Section Average"
              stroke={green}
              strokeWidth={3}
              dot={{ r: 5, fill: green }}
              connectNulls
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default SectionDetailsDualGraph;
