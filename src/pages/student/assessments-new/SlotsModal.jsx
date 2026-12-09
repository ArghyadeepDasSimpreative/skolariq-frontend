import { useState } from 'react';
import { format } from 'date-fns';
import { FaClock } from 'react-icons/fa';
import { chooseExamSlot } from '../../../api/exam/examApi';
import Button from '../../../components/Button';
import { toast } from 'react-toastify';

export default function SlotsModal({ allSlots = [], closeModal, is_resuming = false }) {
  const [selectedSlotId, setSelectedSlotId] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSelect = (slot) => {
    const now = new Date();
    const slotEnd = new Date(slot.slot_end_time);

    if (slot.isSelected) return;
    if (slotEnd <= now) return; // prevent selecting expired slot

    setSelectedSlotId(slot.id);
  };

  const handleConfirm = async () => {
    if (!selectedSlotId) return;
    try {
      setSubmitting(true);
      await chooseExamSlot({ slot_id: selectedSlotId });
      toast.success('Slot chosen successfully.');
      closeModal();
    } catch (e) {
      console.error('Error choosing slot:', e);
    } finally {
      setSubmitting(false);
    }
  };

  const formatTimeRange = (start, end) => {
    const s = new Date(start);
    const e = new Date(end);
    return `${format(s, 'hh:mm a')} – ${format(e, 'hh:mm a')}`;
  };

  const now = new Date();

  return (
    <div className="w-full max-w-lg bg-white rounded-xl shadow-md p-4">
      <h2 className="text-lg font-semibold text-gray-800 mb-3">
        Choose an exam slot
      </h2>

      <div className="space-y-2 max-h-72 overflow-y-auto">
        {allSlots.map((slot) => {
          const slotEnd = new Date(slot.slot_end_time);
          const isExpired = slotEnd <= now;
          const isAlreadySelected = !!slot.isSelected;
          const isActive = selectedSlotId === slot.id;
          const isDisabled = isAlreadySelected || isExpired;

          return (
            <button
              key={slot.id}
              type="button"
              onClick={() => handleSelect(slot)}
              disabled={isDisabled}
              className={[
                'w-full flex items-center justify-between rounded-lg border px-3 py-2 text-sm transition-colors',
                isDisabled
                  ? 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed'
                  : isActive
                    ? 'border-blue-500 bg-blue-50 text-blue-700 cursor-pointer'
                    : 'border-gray-200 bg-white text-gray-800 hover:border-blue-400 hover:bg-gray-50 cursor-pointer',
              ].join(' ')}
            >
              <div className="flex items-center gap-2">
                <FaClock className="w-4 h-4 text-gray-500" />
                <span>
                  {formatTimeRange(slot.slot_start_time, slot.slot_end_time)}
                </span>
              </div>
              {isAlreadySelected && (
                <span className="text-xs font-medium text-gray-500">
                  Already chosen
                </span>
              )}
              {isExpired && !isAlreadySelected && (
                <span className="text-xs font-medium text-gray-400">
                  Expired
                </span>
              )}
              {isActive && !isAlreadySelected && !isExpired && (
                <span className="text-xs font-medium text-blue-600">
                  Selected
                </span>
              )}
            </button>
          );
        })}

        {allSlots.length === 0 && (
          <p className="text-sm text-gray-500">No slots available.</p>
        )}
      </div>

      <div className="mt-4 flex justify-end">
        <Button
          label="Confirm Slot"
          isLoading={submitting}
          disabled={!selectedSlotId || submitting}
          onClick={handleConfirm}
        />
      </div>
    </div>
  );
}
