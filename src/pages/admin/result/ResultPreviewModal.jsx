import { useMemo } from "react";

const ResultPreviewModal = ({ studentsResults, selectedSections }) => {
  if (!selectedSections) return <div>Loading preview...</div>;

  const formattedData = useMemo(() => {
    return studentsResults.map((stu, index) => {
      const baseInfo = {
        slNo: index + 1,
        fullName: `${stu.student.first_name} ${stu.student.last_name}`,
        email: stu.student.email,
        department: stu.student.department,
        course: "", // Placeholder
        enrollment: stu.student.enrollment_number || "",
        scheduleStart: new Date(stu.schedule_info.schedule_start).toLocaleString(),
        scheduleEnd: new Date(stu.schedule_info.schedule_end).toLocaleString(),
      };

      const aptitudeData = {};
      selectedSections.aptitude?.forEach(sectionName => {
        const secData = stu.aptitudeResultsGrouped?.find(s => s.section_name === sectionName);
        if (!secData) return;
        aptitudeData[sectionName] = secData.answers || [];
      });

      const codingData = {};
      selectedSections.coding?.forEach(sectionName => {
        const secData = stu.codingResultsGrouped?.find(s => s.section_name === sectionName);
        if (!secData) return;
        codingData[sectionName] = secData.answers || [];
      });

      const psychometricData = {};
      selectedSections.psychometric?.forEach(sectionName => {
        const secData = stu.psychometricResultsGrouped?.find(s => s.section_name === sectionName);
        if (!secData) return;
        psychometricData[sectionName] = secData.answers || [];
      });

      return { baseInfo, aptitudeData, codingData, psychometricData };
    });
  }, [studentsResults, selectedSections]);

  return (
    <div className="w-[90vw] max-h-[80vh] overflow-auto p-4 bg-white">
      <h2 className="text-lg font-semibold text-[#0E529F] mb-4">Result Preview</h2>

      {formattedData.map((stu, idx) => (
        <div key={idx} className="mb-8">
          <h3 className="font-medium mb-2">{stu.baseInfo.fullName}</h3>
          <table className="min-w-full border border-slate-200 text-xs">
            <thead>
              <tr className="bg-gray-100 text-gray-700">
                <th className="py-1 px-2 border">Sl No</th>
                <th className="py-1 px-2 border">Name</th>
                <th className="py-1 px-2 border">Email</th>
                <th className="py-1 px-2 border">Dept</th>
                <th className="py-1 px-2 border">Course</th>
                <th className="py-1 px-2 border">Enrollment</th>
                <th className="py-1 px-2 border">Schedule Start</th>
                <th className="py-1 px-2 border">Schedule End</th>
                {/* Columns for sections will be generated below */}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="py-1 px-2 border">{stu.baseInfo.slNo}</td>
                <td className="py-1 px-2 border">{stu.baseInfo.fullName}</td>
                <td className="py-1 px-2 border">{stu.baseInfo.email}</td>
                <td className="py-1 px-2 border">{stu.baseInfo.department}</td>
                <td className="py-1 px-2 border">{stu.baseInfo.course}</td>
                <td className="py-1 px-2 border">{stu.baseInfo.enrollment}</td>
                <td className="py-1 px-2 border">{stu.baseInfo.scheduleStart}</td>
                <td className="py-1 px-2 border">{stu.baseInfo.scheduleEnd}</td>
              </tr>
            </tbody>
          </table>
          {/* TODO: Generate section tables hierarchically as described */}
        </div>
      ))}
    </div>
  );
};

export default ResultPreviewModal;
