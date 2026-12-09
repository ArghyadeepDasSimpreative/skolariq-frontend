// import { useState, useEffect } from "react";
// import Button from "../../../components/Button";

// const ResultExcelGenerationModal = ({ sections, setResultDisplayData, onClose, aptitudeSections }) => {

//   const [selectedSections, setSelectedSections] = useState({ aptitude: {}, coding: {}, psychometric: {} });

//   useEffect(() => {
//     const initSelections = {};
//     Object.entries(sections).forEach(([key, sectionObj]) => {
//       initSelections[key] = {};
//       Object.keys(sectionObj).forEach(sectionName => {
//         initSelections[key][sectionName] = true;
//       });
//     });
//     setSelectedSections(initSelections);
//   }, [sections]);

//   const toggleSection = (type, name) => {
//     setSelectedSections(prev => ({
//       ...prev,
//       [type]: { ...prev[type], [name]: !prev[type][name] }
//     }));
//   };

//   const handleGenerate = () => {
//     const selected = {};
//     Object.entries(selectedSections).forEach(([type, secMap]) => {
//       selected[type] = Object.entries(secMap)
//         .filter(([, isSelected]) => isSelected)
//         .map(([secName]) => secName);
//     });
//     setResultDisplayData(selected);
//     onClose();
//   };

//   return (
//     <div className="w-[480px] max-h-[70vh] overflow-auto p-4">
//       <h2 className="text-lg font-semibold text-[#0E529F] mb-4">Select Sections For Excel Export</h2>

//       {Object.entries(sections).map(([typeKey, sectionsObj]) => (
//         <div key={typeKey} className="mb-4">
//           <h3 className="font-medium text-md mb-2 capitalize">{typeKey.replace(/Sections$/, "")} Sections</h3>
//           <div className="flex flex-col max-h-[150px] overflow-y-auto border border-slate-100 p-3 rounded bg-gray-50">
//             {Object.keys(sectionsObj).map(sectionName => (
//               <label key={sectionName} className="inline-flex items-center space-x-2 cursor-pointer mb-1">
//                 <input
//                   type="checkbox"
//                   checked={selectedSections[typeKey]?.[sectionName] ?? false}
//                   onChange={() => toggleSection(typeKey, sectionName)}
//                   className="form-checkbox h-4 w-4 text-blue-600"
//                 />
//                 <span className="text-sm">{sectionName}</span>
//               </label>
//             ))}
//             {
//               Object.keys(sectionsObj).length === 0 && (
//                 <p className="text-sm text-gray-500">No sections available.</p>
//               )
//             }
//           </div>
//         </div>
//       ))}

//       <div className="flex justify-end gap-3 mt-6">
//         <Button label="Cancel" variant="outlined" onClick={onClose} />
//         <Button label="Generate" onClick={handleGenerate} />
//       </div>
//     </div>
//   );
// };

// export default ResultExcelGenerationModal;

import { useState, useEffect } from "react";
import Button from "../../../components/Button";

const ResultExcelGenerationModal = ({ sections, setResultDisplayData, onClose, aptitudeSections }) => {
  console.log("sections in modal", sections);
  const [selectedSections, setSelectedSections] = useState({});

  useEffect(() => {
    const initSelections = {};
    Object.entries(sections).forEach(([type, sectionObj]) => {
      Object.keys(sectionObj).forEach(sectionName => {
        initSelections[sectionName] = true;
      });
    });
    setSelectedSections(initSelections);
  }, [sections]);

  const toggleSection = (name) => {
    setSelectedSections(prev => ({
      ...prev,
      [name]: !prev[name],
    }));
  };

  const handleGenerate = () => {
    const selected = Object.entries(selectedSections)
      .filter(([, isSelected]) => isSelected)
      .map(([sectionName]) => sectionName);

    setResultDisplayData(selected);
    onClose();
  };

  return (
    <div className="w-[480px] max-h-[70vh] overflow-auto p-4">
      <h2 className="text-lg font-semibold text-[#0E529F] mb-4">Select Sections For Excel Export</h2>

      {Object.entries(sections).map(([typeKey, sectionsObj]) => (
        <div key={typeKey} className="mb-4">
          <h3 className="font-medium text-md mb-2 capitalize">
            {typeKey.replace(/Sections$/, "")} Sections
          </h3>
          <div className="flex flex-col max-h-[150px] overflow-y-auto border border-slate-100 p-3 rounded bg-gray-50">
            {Object.keys(sectionsObj).map(sectionName => (
              <label key={sectionName} className="inline-flex items-center space-x-2 cursor-pointer mb-1">
                <input
                  type="checkbox"
                  checked={selectedSections[sectionName] ?? false}
                  onChange={() => toggleSection(sectionName)}
                  className="form-checkbox h-4 w-4 text-blue-600"
                />
                <span className="text-sm">{sectionName}</span>
              </label>
            ))}
            {Object.keys(sectionsObj).length === 0 && (
              <p className="text-sm text-gray-500">No sections available.</p>
            )}
          </div>
        </div>
      ))}

      <div className="flex justify-end gap-3 mt-6">
        <Button label="Cancel" variant="outlined" onClick={onClose} />
        <Button label="Generate" onClick={handleGenerate} />
      </div>
    </div>
  );
};

export default ResultExcelGenerationModal;

