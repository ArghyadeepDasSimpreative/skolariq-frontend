import StudentResultsTable from "./Dummy";
import NestedMarksTable from "./NestedMarksTable";

export default function ExecelPreviewTable({resultDisplayData, allSection, aptitudeResults}) {
    console.log("resultDisplayData, allSection", aptitudeResults);
  return (
   <NestedMarksTable studentsData={aptitudeResults} />
  )
}
