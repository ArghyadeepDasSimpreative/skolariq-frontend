// import React, { useState, useEffect } from 'react';
// import { fetchLevel } from '../../../api/level/levelApi';
// import MultiLevelSubjectSelect from '../../../components/MultiLevelSubjectSelect';
// import { toast } from 'react-toastify';
// import Button from '../../../components/Button';
// import { createQuestionInBulk, uploadBulkQuestion } from '../../../api/question/questionApi';
// import Spinner from '../../../components/Spinner';
// import { fetchInstitutes } from '../../../api/institute/instituteApi';
// import CustomSelect from '../../../components/Select';

// export default function BulkUploadModal({ onClose }) {
//     const [levelTree, setLevelTree] = useState([]);
//     const [loading, setLoading] = useState(true);
//     const [selectedLevels, setSelectedLevels] = useState({});
//     const [uploadLoading, setUploadLoading] = useState(false);
//     const [file, setFile] = useState(null);
//     const [error, setError] = useState("");
//     const [institutes, setInstitutes] = useState([]);
//     const [selectedInstitute, setSelectedInstitute] = useState("")

//     const config = { label: 'name', key: 'child_institute_id' };

//     const fetchInitialData = async () => {
//         try {
//             setLoading(true);
//             const [instituteResponse, levelResponse] = await Promise.all([
//                 fetchInstitutes(),
//                 fetchLevel(),
//             ]);

//             if (instituteResponse.success) {
//                 setInstitutes([{ child_institute_id: 0, name: "Global" }, ...instituteResponse.data.rows]);
//             }

//             if (levelResponse.success) {
//                 setLevelTree(levelResponse.data.tree);
//             }

//         } catch (err) {
//             setError(err.message);
//             console.error('Error fetching initial data:', err);
//         } finally {
//             setLoading(false);
//         }
//     };

//     const handleFileChange = (e) => {
//         const selectedFile = e.target.files[0];
//         if (selectedFile && selectedFile.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
//             setFile(selectedFile);
//         } else {
//             toast.error("Please upload a valid .docx file");
//         }
//     };

//     const uploadBulkQuestionWithAPI = async () => {
//         if (!file) {
//             toast.error("Please upload a file");
//             return;
//         }

//         try {
//             console.log(selectedInstitute)
//             setUploadLoading(true);
//             const payload = new FormData();

//             Object.keys(selectedLevels).forEach(key => {
//                 payload.append(key, selectedLevels[key]);
//             });

//             payload.append("file", file);
//             payload.append("institute_id", selectedInstitute.value);
//             console.log("Payload ready:", payload);
//             const response = await createQuestionInBulk(payload);
//             console.log("response is ", response)
//             console.log(Object.keys(response.data));

//             console.log(response?.data.count)

//             toast.success("Questions uplaoded successfully. Question uploaded : " + response?.data.count);
//         } catch (err) {
//             console.log(err)
//             toast.error(err.message || "Upload failed");
//         } finally {
//             setUploadLoading(false);
//             setTimeout(function() {
//                 //  onClose();
//             }, 500)
//         }
//     };

//     const handleInstituteSelect = (institute) => {
//         setSelectedInstitute(institute);
//     };

//     useEffect(() => {
//         fetchInitialData();
//     }, []);

//     return (
//         <div className="w-full bg-white p-6 rounded-lg min-w-[500px] space-y-4">
//             {
//                 loading ? <div className='w-full flex justify-center items-center'><Spinner /></div> :
//                     <>
//                         <header>Upload Bulk Question</header>
//                         <div className="flex flex-col justify-between gap-3 items-start">
//                             <CustomSelect data={institutes} config={config} label={"Select an Institute"} onSelect={handleInstituteSelect} />
//                             {selectedInstitute && (
//                                 <div className='flex flex-col gap-2 items-start my-2'>
//                                     <span className='text-sm'>Adding questions for</span>
//                                     <span className="bg-blue-500 text-white px-3 py-1 rounded-md text-sm">
//                                         {selectedInstitute.label}
//                                     </span>
//                                 </div>
//                             )}
//                         </div>
//                         <div className="flex flex-wrap gap-4">
//                             <MultiLevelSubjectSelect levelTree={levelTree} onChange={setSelectedLevels} />
//                         </div>

//                         {Object.keys(selectedLevels).length > 1 && (
//                             <div className="space-y-4 mt-4">
//                                 <div>
//                                     <label className="block text-sm font-medium text-gray-700 mb-2">Upload .docx File</label>
//                                     <input
//                                         type="file"
//                                         accept=".docx"
//                                         onChange={handleFileChange}
//                                         className="block w-full text-sm text-gray-900 bg-gray-100 rounded-lg border border-gray-300 cursor-pointer focus:outline-none p-2"
//                                     />
//                                     {file && <p className="text-green-600 text-sm mt-1">Selected: {file.name}</p>}
//                                 </div>

//                                 <Button onClick={uploadBulkQuestionWithAPI} disabled={uploadLoading} isLoading={uploadLoading}
//                                     label="Upload Questions"
//                                 />
//                                 {uploadLoading && <p className='text-red-600 text-sm font-semibold'>Please wait. This may take a while.</p>}
//                             </div>
//                         )}
//                     </>
//             }

//         </div>
//     );
// }

import React, { useState } from 'react';
import { toast } from 'react-toastify';
import Button from '../../../components/Button';
import { uploadBulkQuestion } from '../../../api/question/questionApi';
import Spinner from '../../../components/Spinner';

// Error display component
function BulkUploadErrors({ errors }) {
  if (!errors || errors.length === 0) return null;

  return (
    <div className="max-h-56 overflow-y-auto rounded-md bg-white px-3 py-2 mt-2 border border-red-200 shadow"
         style={{minHeight: 0}}>
      <h4 className="text-base font-semibold text-red-600 mb-2 pl-1">
        Upload Errors
      </h4>
      <div className="space-y-2">
        {errors.map((err, idx) => (
          <div
            key={idx}
            className="p-2 bg-red-50 border border-red-200 rounded flex flex-col gap-1"
          >
            <div className="flex items-center gap-1 mb-1">
              <span className="font-bold text-red-700 text-xs">Q{err.questionNum}</span>
              <span className="rounded bg-red-200 px-1 py-[1px] text-[10px] text-red-700 ml-1">Error</span>
            </div>
            <ul className="list-disc pl-3 text-red-700 text-xs space-y-0.5">
              {err.errors.map((msg, i) => (
                <li key={i}>{msg}</li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}


export default function BulkDocxUpload({onClose}) {
  const [file, setFile] = useState(null);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadErrors, setUploadErrors] = useState([]);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (
      selectedFile &&
      selectedFile.type ===
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ) {
      setFile(selectedFile);
    } else {
      toast.error('Please upload a valid .docx file');
    }
  };

  const uploadBulkQuestionWithAPI = async () => {
    if (!file) {
      toast.error('Please upload a file');
      return;
    }
    try {
      setUploadLoading(true);
      setUploadErrors([]);
      const payload = new FormData();
      // KEY: use 'docxFile'
      payload.append('docxFile', file);

      const response = await uploadBulkQuestion(payload);

      // If back-end validation failed, show errors
      if (response?.data?.success === false && response?.data?.errors) {
        setUploadErrors(response.data.errors);
        toast.error("Some questions failed validation. See error list below.");
        return;
      }

      toast.success(
        'Questions uploaded successfully. Uploaded count: ' +
        (response?.data?.questions?.length ?? response?.count ?? '-')
      );
      setFile(null);
      onClose();
    } catch (err) {
      setUploadErrors(err.errors)
      console.log(err)
      toast.error(
        err?.message ||
        err?.response?.data?.message ||
        'Upload failed. Please check the file and try again.'
      );
    } finally {
      setUploadLoading(false);
    }
  };

  const clearFile = () => {
    setFile(null);
    toast.info("Upload file selection cleared.");
  };

  return (
    <div className="max-w-md mx-auto bg-white p-8 rounded-lg shadow-lg flex flex-col gap-6">
      <h2 className="text-2xl font-bold text-blue-800 text-center">
        Bulk Question Upload
      </h2>
      <div>
        <label className="block font-medium mb-2 text-gray-700">
          Select .docx File
        </label>
        <input
          type="file"
          accept=".docx"
          onChange={handleFileChange}
          className="block w-full text-sm text-gray-900 bg-gray-100 rounded-lg border border-gray-300 cursor-pointer focus:outline-none p-2"
        />
        {file && (
          <>
            <p className="text-green-600 text-sm mt-2">
              Selected: {file.name}
            </p>
            <button
              onClick={clearFile}
              className="mt-2 px-3 py-1 rounded bg-red-500 text-white text-sm hover:bg-red-700 transition-colors"
            >
              Clear Uploaded File
            </button>
          </>
        )}
      </div>
      {/* Error Display */}
      <BulkUploadErrors errors={uploadErrors} />

      <Button
        onClick={uploadBulkQuestionWithAPI}
        disabled={uploadLoading}
        isLoading={uploadLoading}
        label="Upload Questions"
        className="mt-4 w-full"
      />
      {uploadLoading && (
        <div className="flex justify-center items-center mt-2">
          <span className="ml-2 text-blue-700 font-semibold">
            Uploading, this may take a while...
          </span>
        </div>
      )}
    </div>
  );
}
