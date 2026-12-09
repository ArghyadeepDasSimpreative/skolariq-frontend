import React, { useState, useEffect } from 'react';
import { fetchLevel } from '../../../api/level/levelApi';
import MultiLevelSubjectSelect from './MultiLevelSubjectSelect';
import { toast } from 'react-toastify';
import Button from '../../../components/Button';
import { uploadBulkQuestion } from '../../../api/question/questionApi';
import Spinner from '../../../components/Spinner';
import CustomSelect from '../../../components/Select';

export default function BulkUploadModal({ onClose }) {
    const [levelTree, setLevelTree] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedLevels, setSelectedLevels] = useState({});
    const [uploadLoading, setUploadLoading] = useState(false);
    const [file, setFile] = useState(null);
    const [error, setError] = useState("");
    // const [institutes, setInstitutes] = useState([]);
    // const [selectedInstitute, setSelectedInstitute] = useState("")

    const config = { label: 'name', key: 'child_institute_id' };

    const fetchInitialData = async () => {
        try {
            setLoading(true);
            const [levelResponse] = await Promise.all([
                
                fetchLevel(),
            ]);

            // if (instituteResponse.success) {
            //     setInstitutes([{ child_institute_id: 0, name: "Global" }, ...instituteResponse.data.rows]);
            // }

            if (levelResponse.success) {
                setLevelTree(levelResponse.data.tree);
            }

        } catch (err) {
            setError(err.message);
            console.error('Error fetching initial data:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleFileChange = (e) => {
        const selectedFile = e.target.files[0];
        if (selectedFile && selectedFile.type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
            setFile(selectedFile);
        } else {
            toast.error("Please upload a valid .docx file");
        }
    };

    const uploadBulkQuestionWithAPI = async () => {
        if (!file) {
            toast.error("Please upload a file");
            return;
        }

        try {
            setUploadLoading(true);
            const payload = new FormData();

            Object.keys(selectedLevels).forEach(key => {
                payload.append(key, selectedLevels[key]);
            });

            payload.append("docxFile", file);
            payload.append("institute_id", JSON.parse(localStorage.getItem("userData")).selectedInstituteId);
            console.log("Payload ready:", payload);
            const response = await uploadBulkQuestion(payload);
            console.log(Object.keys(response.data));

            console.log(response?.data.count)

            toast.success("Questions uplaoded successfully. Question uploaded : " + response?.data.count);

        } catch (err) {
            console.log(err)
            toast.error("Upload failed");
        } finally {
            setUploadLoading(false);
        }
    };

    // const handleInstituteSelect = (institute) => {
    //     setSelectedInstitute(institute);
    // };

    useEffect(() => {
        fetchInitialData();
    }, []);

    return (
        <div className="w-full bg-white p-6 rounded-lg min-w-[500px] space-y-4">
            {
                loading ? <Spinner /> :
                    <>
                        <header>Upload Bulk Question</header>
                        {/* <div className="flex flex-col justify-between gap-3 items-start">
                            <CustomSelect data={institutes} config={config} label={"Select an Institute"} onSelect={handleInstituteSelect} />
                            {selectedInstitute && (
                                <div className='flex flex-col gap-2 items-start my-2'>
                                    <span className='text-sm'>Adding questions for</span>
                                    <span className="bg-blue-500 text-white px-3 py-1 rounded-md text-sm">
                                        {selectedInstitute.label}
                                    </span>
                                </div>
                            )}
                        </div> */}
                        <div className="flex flex-wrap gap-4">
                            <MultiLevelSubjectSelect levelTree={levelTree} onChange={setSelectedLevels} />
                        </div>

                        {Object.keys(selectedLevels).length > 1 && (
                            <div className="space-y-4 mt-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Upload .docx File</label>
                                    <input
                                        type="file"
                                        accept=".docx"
                                        onChange={handleFileChange}
                                        className="block w-full text-sm text-gray-900 bg-gray-100 rounded-lg border border-gray-300 cursor-pointer focus:outline-none p-2"
                                    />
                                    {file && <p className="text-green-600 text-sm mt-1">Selected: {file.name}</p>}
                                </div>

                                <Button onClick={uploadBulkQuestionWithAPI} disabled={uploadLoading} isLoading={uploadLoading}
                                    label="Upload Questions"
                                />
                                {uploadLoading && <p className='text-red-600 text-md'>Please wait. This may take a while.</p>}
                            </div>
                        )}
                    </>
            }

        </div>
    );
}
