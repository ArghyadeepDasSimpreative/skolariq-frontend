import { useState, useEffect } from 'react';
import { uploadImage } from '../api/imageUpload/imageUpload'; // adjust the path as needed
import { toast } from 'react-toastify';

const ImageUploader = ({ onUploadSuccess, initialImageUrl, showUploaded = false }) => {
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(initialImageUrl || null);
    const [uploading, setUploading] = useState(false);

    // If initialImageUrl changes, update previewUrl
    useEffect(() => {
        if (initialImageUrl) {
            setPreviewUrl(initialImageUrl);
        }
    }, [initialImageUrl]);

    const handleImageChange = async (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file)); // Show preview

            // Automatically upload after selecting the file
            await handleUpload(file);
        }
    };

    const handleUpload = async (file) => {
        setUploading(true);
        try {
            const response = await uploadImage(file);
            if (response?.success === true) {
                onUploadSuccess(response.data); // Notify parent with uploaded image
                if (showUploaded) {
                    return
                }
                // reset
                else {

                    setSelectedFile(null);
                    setPreviewUrl(null);
                }
            }
        } catch (err) {
            console.error('Upload error:', err);
            toast.error('Image upload failed. Please try again.');
        } finally {
            setUploading(false);
        }
    };

    return (
        <div className="flex flex-col md:flex-row items-start gap-6">
            <div>
                {previewUrl ? (
                    <img
                        src={previewUrl}
                        alt="Preview"
                        className="w-32 h-32 object-cover rounded-lg border border-gray-300 shadow-sm"
                    />
                ) : (
                    <div className="w-32 h-32 flex items-center justify-center border border-dashed border-gray-300 rounded-lg text-gray-400 text-sm">
                        No Image
                    </div>
                )}
            </div>
            <div>
                <label className="block mb-2 font-medium">Upload Profile Picture</label>
                <label className="inline-block bg-blue-600 text-white text-sm px-4 py-2 rounded cursor-pointer hover:bg-blue-700 transition duration-200">
                    Choose File
                    <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                </label>
                {selectedFile && (
                    <p className="text-sm text-gray-500 mt-2">Selected: {selectedFile.name}</p>
                )}
                {uploading && (
                    <div className="flex items-center mt-2">
                        <svg aria-hidden="true" className="w-5 h-5 text-gray-200 animate-spin dark:text-gray-600 fill-blue-600 mr-2" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor" />
                            <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill" />
                        </svg>
                        Uploading...
                    </div>
                )}
            </div>
        </div>
    );
};

export default ImageUploader;
