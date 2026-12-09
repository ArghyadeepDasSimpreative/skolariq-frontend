import { useState } from 'react';
import { uploadImage } from '../api/imageUpload/imageUpload'; // adjust this path
import { toast } from 'react-toastify';
import { FaCopy } from 'react-icons/fa';
import { VITE_IMG_BASE_URL } from '../config/configuration';

const MediaUploader = ({ type = 'video', onUploadSuccess, label }) => {
    const [previewUrl, setPreviewUrl] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [uploadedPath, setUploadedPath] = useState(null);

    const baseUrl = VITE_IMG_BASE_URL;

    const handleChange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (type === 'video' && !file.type.startsWith('video')) {
            toast.error('Please select a valid video file.');
            return;
        }

        if (type === 'audio' && !file.type.startsWith('audio')) {
            toast.error('Please select a valid audio file.');
            return;
        }

        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(file));
        await upload(file);
    };

    const upload = async (file) => {
        setUploading(true);
        try {
            const res = await uploadImage(file, type === "video" ? 3 : 2);
            if (res?.success) {
                onUploadSuccess(res.data);
                setUploadedPath(res.data.path);
            } else {
                toast.error('Upload failed');
            }
        } catch (error) {
            console.error(error);
            toast.error('Upload failed');
        } finally {
            setUploading(false);
        }
    };

    const handleCopy = async () => {
        try {
            const fullPath = `${baseUrl}${uploadedPath}`;
            await navigator.clipboard.writeText(fullPath);
            toast.success("File path copied to clipboard");
        } catch (err) {
            toast.error("Failed to copy file path");
        }
    };

    const renderPreview = () => {
        if (!previewUrl) return null;

        if (type === 'video') {
            return (
                <video
                    src={previewUrl}
                    controls
                    className="w-64 h-36 object-cover rounded border border-gray-300 mb-2"
                />
            );
        }

        if (type === 'audio') {
            return (
                <audio
                    src={previewUrl}
                    controls
                    className="w-full max-w-xs mb-2"
                />
            );
        }

        return null;
    };

    return (
        <div className="flex flex-col items-start gap-2">
            <header className='font-semibold mb-3'>{label}</header>
            {renderPreview()}
            <label className="inline-block bg-blue-600 text-white text-sm px-4 py-2 rounded cursor-pointer hover:bg-blue-700">
                Upload {type} file
                <input
                    type="file"
                    accept={type + '/*'}
                    onChange={handleChange}
                    className="hidden"
                />
            </label>
            {uploading && <p className="text-sm text-gray-500">Uploading...</p>}
            {selectedFile && !uploading && (
                <p className="text-sm text-gray-600">Selected: {selectedFile.name}</p>
            )}

            {uploadedPath && (
                <div className="flex items-center gap-2 mt-2 bg-gray-200 px-2 py-1 rounded border border-gray-400">
                    <p className="text-xs break-all">{baseUrl + uploadedPath}</p>
                    <div className="relative group">
                        <button
                            onClick={handleCopy}
                            className="p-1 hover:bg-gray-100 rounded border border-gray-500 shadow cursor-pointer"
                        >
                            <FaCopy size={16} className="text-slate-600" />
                        </button>
                        <span className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 scale-0 group-hover:scale-100 transition-transform duration-200 bg-black text-white text-xs rounded py-1 px-2 whitespace-nowrap z-10">
                            Copy to clipboard
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
};

export default MediaUploader;
