import { useState } from "react";
import { FiCopy } from "react-icons/fi";
import { toast } from "react-toastify";
import { VITE_SITE_URL } from "../config/configuration";

export default function CopyFieldDisplay({ password, url }) {
    const [copiedField, setCopiedField] = useState(null);

    const handleCopy = async (value, label) => {
        try {
            await navigator.clipboard.writeText(value);
            setCopiedField(label);
            toast.success(`${label} copied to clipboard`);
            setTimeout(() => setCopiedField(null), 2000);
        } catch (err) {
            toast.error("Failed to copy");
        }
    };

    const RenderItem = ({ label, value }) => (
        <>
            <span className="text-slate-600">{label}:</span>
            <div className="flex items-center justify-between p-3 rounded border border-gray-300 bg-white shadow-sm">
                <div className="text-slate-800 text-base font-medium break-all flex-1">
                    {value}
                </div>
                <FiCopy
                    onClick={() => handleCopy(value, label)}
                    className={`cursor-pointer text-[20px] ml-3 flex-shrink-0 ${copiedField === label ? "text-green-600" : "text-[#333]"}`}
                    title="Copy"
                />
            </div>
        </>
    );

    const formattedURL = `${VITE_SITE_URL}/report-generate?callback-url=${url}`;

    return (
        <div className="space-y-3">
            <RenderItem label="URL" value={formattedURL} />
            <RenderItem label="Password" value={password} />
        </div>
    );
}
