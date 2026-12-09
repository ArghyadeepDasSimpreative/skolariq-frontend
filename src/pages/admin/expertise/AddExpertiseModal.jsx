import { useState } from "react";
import { toast } from "react-toastify";
import { addNewExpertise } from "../../../api/expertise/expertiseApi";
import Button from "../../../components/Button";

export default function AddExpertiseModal({ parentNodes = [], onClose }) {
  const MAX_LEVEL = 4;
  const [newName, setNewName] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSave = async () => {
    if (!newName.trim()) {
      toast.error("Name cannot be empty");
      return;
    }

    const expertisePayload = {};
    for (let i = 0; i < parentNodes.length; i++) {
      expertisePayload[`expertise${i + 1}`] = parentNodes[i];
    }

    if (parentNodes.length < MAX_LEVEL) {
      expertisePayload[`expertise${parentNodes.length + 1}`] = newName;
    }

    try {
      setIsSubmitting(true);
      const res = await addNewExpertise(expertisePayload);
      if (res.success) {
        toast.success("Expertise added successfully");
        onClose();
      } else {
        toast.error(res.message || "Something went wrong");
      }
    } catch (err) {
      toast.error("Error while saving expertise");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-500 bg-opacity-50 flex justify-center items-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-96">
        <h2 className="text-xl font-semibold mb-4">Add Expertise</h2>

        {[...Array(MAX_LEVEL)].map((_, i) => {
          const level = i + 1;
          const isDisabled = level <= parentNodes.length;
          const value = isDisabled ? parentNodes[i] : newName;

          return (
            <div key={level} className="mb-3">
              <label className="block text-sm font-medium mb-1">{`Expertise ${level}`}</label>
              <input
                type="text"
                value={value}
                onChange={(e) => !isDisabled && setNewName(e.target.value)}
                readOnly={isDisabled}
                className={`w-full border px-3 py-2 rounded ${
                  isDisabled ? "bg-gray-100 text-gray-600" : "bg-white"
                }`}
              />
            </div>
          );
        })}

        <div className="mt-4 flex justify-end gap-4">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
          >
            Cancel
          </button>
          <Button isLoading={isSubmitting} onClick={handleSave} label={"Save"} />
        </div>
      </div>
    </div>
  );
}
