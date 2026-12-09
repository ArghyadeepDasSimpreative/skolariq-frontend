import React, { useEffect, useState } from 'react';
import Button from '../../../components/Button';
import InputField from '../../../components/InputField';
import RootLayout from '../../../components/RootLayout';
import { createTraits, fetchTraits } from '../../../api/psycometric/psycometricApi';
import { toast } from 'react-toastify';
import Spinner from '../../../components/Spinner';
import { FiTrash2 } from 'react-icons/fi';
import ModalComponent from '../../../components/Modal';
import { upsertPsychometricTraitsRemarks, getRemarksById } from '../../../api/psycometric/psycometricApi';

export default function CreateTraits() {
  const [rows, setRows] = useState([{ model: '', trait: '' }]);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');
  const [payloadDuplicates, setPayloadDuplicates] = useState([]);
  const [dbDuplicates, setDbDuplicates] = useState([]);

  const [traits, setTraits] = useState([]);
  const [traitsLoading, setTraitsLoading] = useState(false);
  const [traitsError, setTraitsError] = useState('');

  // Trait remarks modal state
  const [remarksModalOpen, setRemarksModalOpen] = useState(false);
  const [activeTrait, setActiveTrait] = useState(null); // { id, parameter, model }
  const [remarksForm, setRemarksForm] = useState(['', '', '', '', '']);
  const [remarksLoading, setRemarksLoading] = useState(false);
  const [remarksSaving, setRemarksSaving] = useState(false);

  const handleChange = (index, field, e) => {
    const value = e.target.value;
    setRows(prev => {
      const copy = [...prev];
      copy[index] = { ...copy[index], [field]: value };
      return copy;
    });
  };

  const handleAddRow = () => {
    setRows(prev => [...prev, { model: '', trait: '' }]);
  };

  const handleRemoveRow = index => {
    setRows(prev => prev.filter((_, i) => i !== index));
  };

  const loadTraits = async () => {
    try {
      setTraitsLoading(true);
      setTraitsError('');
      const res = await fetchTraits();
      if (!res || !res.success) {
        const msg = (res && res.message) || 'Failed to fetch traits';
        setTraitsError(msg);
        toast.error(msg);
        return;
      }
      setTraits(res.rows || []);
    } catch (err) {
      const msg = (err && err.message) || 'Failed to fetch traits';
      setTraitsError(msg);
      toast.error(msg);
    } finally {
      setTraitsLoading(false);
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setApiError('');
    setPayloadDuplicates([]);
    setDbDuplicates([]);

    const cleaned = rows
      .map(r => ({
        model: r.model.trim(),
        trait: r.trait.trim()
      }))
      .filter(r => r.model.length > 0 && r.trait.length > 0);

    if (cleaned.length === 0) {
      setApiError('Please enter at least one (model, trait) pair with non-empty values');
      return;
    }

    try {
      setLoading(true);
      const res = await createTraits({ items: cleaned });

      if (!res || !res.success) {
        const msg = (res && res.message) || 'Failed to create traits';
        setApiError(msg);

        if (res && Array.isArray(res.duplicate_in_payload)) {
          setPayloadDuplicates(res.duplicate_in_payload);
        }
        if (res && Array.isArray(res.duplicate_in_db)) {
          setDbDuplicates(res.duplicate_in_db);
        }

        toast.error(msg);
        return;
      }

      const inserted = res.inserted || [];
      const payloadDups = res.duplicate_in_payload || [];
      const dbDups = res.duplicate_in_db || [];

      setPayloadDuplicates(payloadDups);
      setDbDuplicates(dbDups);

      if (inserted.length > 0) {
        toast.success('Successfully added ' + inserted.length + ' trait pair(s)');
      }
      if (payloadDups.length > 0 || dbDups.length > 0) {
        toast.error('Skipped ' + (payloadDups.length + dbDups.length) + ' duplicate pair(s)');
      }

      if (inserted.length > 0) {
        setRows([{ model: '', trait: '' }]);
        await loadTraits();
      }
    } catch (err) {
      const msg = (err && err.message) || 'Unexpected error while creating traits';
      setApiError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTraits();
  }, []);

  // ===== Trait remarks handlers =====

  const handleOpenRemarksModal = async trait => {
    if (!trait || !trait.id) return;

    setActiveTrait({
      id: trait.id,
      parameter: trait.parameter,
      model: trait.model
    });
    setRemarksForm(['', '', '', '', '']);
    setRemarksModalOpen(true);
    setRemarksLoading(true);

    try {
      const res = await getRemarksById(trait.id);
      if (res && res.success && res.data && Array.isArray(res.data.remarks)) {
        const filled = ['', '', '', '', ''];
        res.data.remarks.forEach((item, index) => {
          if (item && typeof item.remarks === 'string' && index >= 0 && index < 5) {
            filled[index] = item.remarks;
          }
        });
        setRemarksForm(filled);
      } else {
        setRemarksForm(['', '', '', '', '']);
      }
    } catch (err) {
      console.error('Error fetching trait remarks:', err);
      toast.error('Failed to load trait remarks');
      setRemarksForm(['', '', '', '', '']);
    } finally {
      setRemarksLoading(false);
    }
  };

  const handleCloseRemarksModal = () => {
    if (remarksSaving) return; // prevent accidental close while saving
    setRemarksModalOpen(false);
    setActiveTrait(null);
    setRemarksForm(['', '', '', '', '']);
    setRemarksLoading(false);
  };

  const handleRemarkChange = (index, value) => {
    setRemarksForm(prev => {
      const copy = [...prev];
      copy[index] = value;
      return copy;
    });
  };

  const handleUpdateRemarks = async () => {
    if (!activeTrait) return;

    const payload = [
      {
        trait_id: activeTrait.id,
        remarks: remarksForm
      }
    ];

    try {
      setRemarksSaving(true);
      const res = await upsertPsychometricTraitsRemarks(payload);
      if (res && res.success) {
        toast.success('Trait remarks updated successfully');
        handleCloseRemarksModal();
      } else {
        const msg = (res && res.message) || 'Failed to update trait remarks';
        toast.error(msg);
      }
    } catch (err) {
      console.error('Error updating trait remarks:', err);
      toast.error('Something went wrong while updating remarks');
    } finally {
      setRemarksSaving(false);
    }
  };

  // ===== JSX =====

  return (
    <RootLayout title={'Create Psychometric Traits'}>
      <div className="max-w-2xl bg-white shadow-md rounded-lg p-6 mt-4">
        <h1 className="text-xl font-semibold text-gray-800 mb-4">
          Add Psychometric Model–Trait Pairs
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-3">
            <p className="text-sm font-medium text-gray-700">
              Model / Trait pairs
            </p>
            {rows.map((row, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="flex-1">
                  <InputField
                    name={'model_' + index}
                    label={index === 0 ? 'Model' : ''}
                    placeholder="e.g. Big Five, DSM-5, Custom Model"
                    value={row.model}
                    onChange={e => handleChange(index, 'model', e)}
                  />
                </div>
                <div className="flex-1">
                  <InputField
                    name={'trait_' + index}
                    label={index === 0 ? 'Trait' : ''}
                    placeholder="e.g. Extraversion, Anxiety"
                    value={row.trait}
                    onChange={e => handleChange(index, 'trait', e)}
                  />
                </div>
                {rows.length > 1 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveRow(index)}
                    className="mt-7 inline-flex items-center justify-center p-2 rounded-full text-red-500 hover:text-red-700 hover:bg-red-50 transition-colors"
                    aria-label="Remove row"
                  >
                    <FiTrash2 size={16} />
                  </button>
                )}
              </div>
            ))}

            <button
              type="button"
              onClick={handleAddRow}
              className="text-sm text-blue-600 hover:text-blue-700 font-medium"
            >
              + Add another pair
            </button>
          </div>

          {apiError && (
            <div className="mt-2 rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
              {apiError}
            </div>
          )}

          {payloadDuplicates.length > 0 && (
            <div className="mt-2 rounded border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-800">
              <p className="font-semibold mb-1">
                Duplicate pairs in this request (not processed):
              </p>
              <ul className="list-disc ml-5">
                {payloadDuplicates.map((p, i) => (
                  <li key={i}>
                    Model: <span className="font-medium">{p.model}</span>, Trait:{' '}
                    <span className="font-medium">{p.trait}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {dbDuplicates.length > 0 && (
            <div className="mt-2 rounded border border-yellow-400 bg-yellow-50 px-3 py-2 text-sm text-yellow-800">
              <p className="font-semibold mb-1">
                Existing pairs in database (not added again):
              </p>
              <ul className="list-disc ml-5">
                {dbDuplicates.map((p, i) => (
                  <li key={i}>
                    Model: <span className="font-medium">{p.model}</span>, Trait:{' '}
                    <span className="font-medium">{p.trait}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="pt-2">
            <Button
              onClick={handleSubmit}
              isLoading={loading}
              disabled={loading}
              label={loading ? 'Saving...' : 'Save Pairs'}
              className="bg-green-600 hover:bg-green-700 w-full"
            />
          </div>
        </form>

        {/* Traits list / spinner */}
        <div className="mt-8">
          <h2 className="text-lg font-semibold text-gray-800 mb-3">
            Existing Traits
          </h2>

          {traitsLoading ? (
            <div className="flex justify-center mt-10">
              <div className="translate-y-[-40px]">
                <Spinner />
              </div>
            </div>
          ) : traitsError ? (
            <div className="rounded border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-700">
              {traitsError}
            </div>
          ) : traits.length === 0 ? (
            <div className="text-sm text-gray-500">
              No traits found.
            </div>
          ) : (
            <div className="border border-gray-200 rounded-lg divide-y divide-gray-100">
              {traits.map(t => (
                <div
                  key={t.id}
                  className="px-3 py-2 flex justify-between items-center hover:bg-gray-50 transition"
                >
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {t.parameter}
                    </div>
                    <div className="text-xs text-gray-500">
                      Model: {t.model}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      title="View and edit trait remarks"
                      onClick={() => handleOpenRemarksModal(t)}
                      className="text-xs px-3 py-1 rounded bg-indigo-600 text-white hover:bg-indigo-700 transition-colors"
                    >
                      View remarks
                    </button>
                    <div className="text-[10px] text-gray-400">
                      ID: {t.id}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Trait Remarks Modal */}
      <ModalComponent
        isOpen={remarksModalOpen}
        onClose={handleCloseRemarksModal}
        allowOverlayClick={!remarksSaving}
      >
        {activeTrait && (
          <div className="flex flex-col gap-4 max-h-[70vh] overflow-y-scroll">
            <div className="border-b pb-3 mb-2 flex flex-col gap-1">
              <h2 className="text-lg font-semibold text-gray-800">
                Trait remarks
              </h2>
              <p className="text-sm text-gray-600">
                Trait:{' '}
                <span className="font-medium">
                  {activeTrait.parameter}
                </span>
              </p>
              {activeTrait.model && (
                <p className="text-xs text-gray-500">
                  Model: {activeTrait.model}
                </p>
              )}
              <p className="text-xs text-gray-500">
                Each input corresponds to a specific marks level. The first box is for marks 1, the second for marks 2, and so on up to marks 5.
              </p>
            </div>

            {remarksLoading ? (
              <div className="flex w-full h-[120px] justify-center items-center">
                <Spinner />
              </div>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {remarksForm.map((value, idx) => (
                    <div key={idx} className="flex flex-col gap-1">
                      <label
                        className="text-sm font-medium text-gray-700"
                        htmlFor={'remark-' + idx}
                      >
                        Remark for marks {idx + 1}
                      </label>
                      <textarea
                        id={'remark-' + idx}
                        className="w-full min-h-[90px] rounded border border-gray-300 px-3 py-2 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-y"
                        value={value}
                        onChange={e => handleRemarkChange(idx, e.target.value)}
                        placeholder={'Enter description for marks ' + (idx + 1) + ' (optional)'}
                      />
                      <span className="text-[11px] text-gray-400">
                        Leave empty if you don’t want to define this level.
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end gap-3 mt-4 pt-2 border-t">
                  <button
                    type="button"
                    className="px-4 py-2 text-sm rounded border border-gray-300 text-gray-700 hover:bg-gray-50"
                    onClick={handleCloseRemarksModal}
                    disabled={remarksSaving}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="px-4 py-2 text-sm rounded bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
                    onClick={handleUpdateRemarks}
                    disabled={remarksSaving}
                    title="Save or update trait remarks"
                  >
                    {remarksSaving ? (
                      <>
                        <Spinner size={16} />
                        <span>Updating...</span>
                      </>
                    ) : (
                      <span>Update remarks</span>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </ModalComponent>
    </RootLayout>
  );
}