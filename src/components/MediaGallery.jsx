import React from 'react';
import { FaCopy } from 'react-icons/fa';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { VITE_IMG_BASE_URL } from '../config/configuration';

const MediaGallery = ({ files, onClose }) => {
  const baseUrl = VITE_IMG_BASE_URL;

  const handleCopy = async (file) => {
    // console.log("file is ", file)
    const fullPath = `${baseUrl}${file.path}`;
    try {
      await navigator.clipboard.writeText(file.type == 2 ? `<audio controls="" src="${fullPath}" class="w-full"></audio>` : fullPath);
      toast.success("File copied");
      onClose();
    } catch (err) {
      toast.error("Failed to copy file path");
    }
  };

  return (
    <div className="w-full p-4">
      <h2 className="text-xl font-semibold mb-4 text-gray-700">Media Gallery</h2>

      {files.length === 0 ? (
        <p className="text-center text-gray-500 italic">No files uploaded yet</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 gap-4 max-h-[80vh] overflow-scroll">
          {files.map((file, index) => (
            <div
              key={index}
              className="relative border border-slate-300 rounded-lg p-3 shadow hover:shadow-md transition"
            >
              <button onClick={() => handleCopy(file)} className="absolute top-2 right-2 bg-white rounded-md p-1 hover:bg-gray-100 cursor-pointer shadow">
                {/* Optional: add icon here if needed */}
              </button>

              <div className="cursor-pointer">
                {file.type === 3 ? (
                  <video
                    controls
                    src={`${baseUrl}${file.path}`}
                    className="w-full h-48 object-cover rounded"
                  />
                ) : file.type === 2 ? (
                  <audio
                    controls
                    src={`${baseUrl}${file.path}`}
                    className="w-full"
                  />
                ) : (
                  <p className="text-red-500">Unsupported file type</p>
                )}
              </div>

              <div className='flex gap-2 border-[3px] bg-gray-300 border-slate-500 rounded-md mt-3 p-2'>
                {
                  file.type == 3 ? <p className='text-xs break-all'>{baseUrl + file.path}</p>
                    :
                    <p className='text-xs break-all'>{`<audio controls="" src="${baseUrl + file.path}" class="w-full"></audio>`}</p>
                }

                <div className="relative group">
                  <button
                    className="right-2 bg-white rounded-md p-1 hover:bg-gray-100 cursor-pointer shadow border border-gray-500 h-[30px]"
                    onClick={() => handleCopy(file)}
                  >
                    <FaCopy size={20} className='text-slate-500' />
                  </button>
                  <span className="absolute bottom-full mb-1 left-1/2 -translate-x-1/2 scale-0 group-hover:scale-100 transition-transform duration-200 bg-black text-white text-xs rounded py-1 px-2 whitespace-nowrap z-10">
                    Copy to clipboard
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MediaGallery;
