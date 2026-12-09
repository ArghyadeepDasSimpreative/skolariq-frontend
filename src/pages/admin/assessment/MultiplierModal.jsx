const MULTIPLIER_OPTIONS = [0.1, 0.2, 0.5, 1, 2, 3, 4, 5, 10];

import { useEffect, useState } from 'react';
import { FiX, FiCheckCircle } from 'react-icons/fi';
import { toast } from 'react-toastify';
import { upsertTestCaseMultiplier } from '../../../api/exam/examApi';

function MultiplierModal({ test, onClose }) {
  const getInitialMultiplier = () => {
    const possibleValue =
      test?.multiplier ??
      test?.test_case_multiplier ??
      test?.test_case_mark_multiplier ??
      test?.coding_test_case_multiplier ??
      test?.test_case_mark_multiplier?.multiplier ??
      null;

    if (possibleValue === null || possibleValue === undefined || possibleValue === '') {
      return null;
    }

    const numericValue = Number(possibleValue);

    if (!Number.isFinite(numericValue)) {
      return null;
    }

    const matchedOption = MULTIPLIER_OPTIONS.find(
      (option) => Number(option) === numericValue
    );

    return matchedOption ?? numericValue;
  };

  const getInitialRemarks = () => {
    return (
      test?.remarks ??
      test?.test_case_multiplier_remarks ??
      test?.test_case_mark_multiplier?.remarks ??
      ''
    );
  };

  const [selected, setSelected] = useState(getInitialMultiplier);
  const [remarks, setRemarks] = useState(getInitialRemarks);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setSelected(getInitialMultiplier());
    setRemarks(getInitialRemarks());
  }, [test]);

  const handleSubmit = async () => {
    if (selected === null || selected === undefined || selected === '') {
      toast.error('Please select a multiplier value.');
      return;
    }

    const numericSelected = Number(selected);

    if (!Number.isFinite(numericSelected)) {
      toast.error('Please select a valid multiplier value.');
      return;
    }

    setSubmitting(true);

    try {
      const response = await upsertTestCaseMultiplier({
        exam_id: test?.test_id,
        multiplier: numericSelected,
        remarks: remarks.trim(),
        is_active: true,
      });

      if (response?.success) {
        toast.success(
          `Multiplier ×${numericSelected} set for "${test?.name || 'this exam'}" successfully!`
        );
        onClose?.();
      } else {
        toast.error(
          response?.message || 'Could not save the multiplier. Please try again.'
        );
      }
    } catch (err) {
      console.error('Multiplier upsert error:', err);
      toast.error(
        err?.message || 'Something went wrong while saving the multiplier.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="p-6 w-full max-w-md">
      {/* Header */}
      <div className="flex items-start justify-between mb-5">
        <div>
          <h2 className="text-base font-semibold text-slate-800 leading-tight">
            Set Test-Case Multiplier
          </h2>

          <p
            className="text-xs text-slate-500 mt-0.5 line-clamp-1"
            title={test?.name || ''}
          >
            {test?.name || 'Selected exam'}
          </p>
        </div>

       
      </div>

      {/* Multiplier grid */}
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">
        Select multiplier
      </p>

      <div className="grid grid-cols-5 gap-2 mb-5">
        {MULTIPLIER_OPTIONS.map((val) => {
          const isSelected = Number(selected) === Number(val);

          return (
            <button
              type="button"
              key={val}
              onClick={() => setSelected(val)}
              className={`
                relative h-12 rounded-xl text-sm font-semibold border-2 transition-all duration-150
                focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-indigo-400
                ${
                  isSelected
                    ? 'bg-indigo-600 border-indigo-600 text-white shadow-md scale-105'
                    : 'bg-white border-slate-200 text-slate-700 hover:border-indigo-300 hover:bg-indigo-50'
                }
              `}
            >
              {isSelected && (
                <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-emerald-500 rounded-full flex items-center justify-center">
                  <FiCheckCircle
                    size={10}
                    className="text-white"
                    strokeWidth={3}
                  />
                </span>
              )}

              ×{val}
            </button>
          );
        })}
      </div>

      {/* Remarks */}
      <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-1.5">
        Remarks{' '}
        <span className="normal-case font-normal text-slate-400">
          (optional)
        </span>
      </p>

      <textarea
        rows={3}
        placeholder="e.g. Partial credit for output matching..."
        value={remarks}
        onChange={(e) => setRemarks(e.target.value)}
        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 placeholder-slate-400 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:border-transparent transition"
      />

      {/* Footer */}
      <div className="flex items-center gap-3 mt-5">
        <button
          type="button"
          onClick={onClose}
          className="flex-1 py-2.5 rounded-xl border border-slate-200 text-sm font-medium text-slate-600 hover:bg-slate-50 transition"
        >
          Cancel
        </button>

        <button
          type="button"
          onClick={handleSubmit}
          disabled={
            submitting ||
            selected === null ||
            selected === undefined ||
            selected === ''
          }
          className="flex-1 py-2.5 rounded-xl bg-indigo-600 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition shadow-sm"
        >
          {submitting ? 'Saving…' : 'Save Multiplier'}
        </button>
      </div>
    </div>
  );
}

export default MultiplierModal;