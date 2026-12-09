import React, { useState, useEffect } from 'react';
import Button from '../../../components/Button';
import InputField from '../../../components/InputField';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { createInstitute, updateInstitute, fetchInstituteById } from '../../../api/institute/instituteApi';
import RootLayout from '../../../components/RootLayout';

function AddInstitute() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = Boolean(id);
  const [dataFatching, setDataFatching] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    institute_name: '',
    expiry_date: '',
    status: '1',
    contact_person_name: '',
    contact_person_designation: '',
    contact_person_phone: '',
    contact_person_email: ''
  });

  useEffect(() => {
    if (isEditMode) {
      setDataFatching(true);
      fetchInstituteById(id)
        .then((data) => {
          setFormData({
            institute_name: data?.data.name || '',
            expiry_date: data?.data.expiry_date ? data.data.expiry_date.slice(0, 10) : '',
            status: data?.data.status?.toString() || '1',
            contact_person_name: data?.data.contact_person_name || '',
            contact_person_designation: data?.data.contact_person_designation || '',
            contact_person_phone: data?.data.contact_person_phone || '',
            contact_person_email: data?.data.contact_person_email || ''
          });
          setDataFatching(false);
        })
        .catch((err) => {
          toast.error('Failed to load institute data');
          setDataFatching(false);
        });
    }
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const validateForm = () => {
    const { institute_name, expiry_date } = formData;
    if (!institute_name.trim()) {
      toast.error('Institute name is required.');
      return false;
    }
    if (!expiry_date) {
      toast.error('Expiry date is required.');
      return false;
    }
    // Optionally add more validation for contact fields here.
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setIsLoading(true);

    try {
      if (isEditMode) {
        const payload = {
          child_institute_id: id,
          institute_name: formData.institute_name,
          expiry_date: formData.expiry_date,
          status: formData.status,
          contact_person_name: formData.contact_person_name,
          contact_person_designation: formData.contact_person_designation,
          contact_person_phone: formData.contact_person_phone,
          contact_person_email: formData.contact_person_email
        };
        await updateInstitute(payload);
        toast.success('Institute updated successfully!');
      } else {
        await createInstitute(formData);
        toast.success('Institute created successfully!');
      }
      navigate('/admin/institutions');
    } catch (error) {
      toast.error(error?.message || 'Something went wrong');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <RootLayout title={isEditMode ? "Edit Institute" : "Add Institute"}>
      <div className='flex items-center justify-between c-filter-sec'>
        <Button
          type="button"
          label="Go Back"
          variant="secondary"
          className='c-add-teacher-btn'
          onClick={() => navigate(-1)}
        />
      </div>
      {dataFatching && (
        <div role="status" className="flex items-center justify-center col-span-full py-10">
          {/* loading spinner */}
          <svg aria-hidden="true" className="w-8 h-8 text-gray-200 animate-spin dark:text-gray-600 fill-blue-600" viewBox="0 0 100 101">
            {/* svg paths... */}
          </svg>
          <span className="sr-only">Loading...</span>
        </div>
      )}
      {!dataFatching && (
        <form onSubmit={handleSubmit} className="w-full mx-auto bg-white p-6 rounded-lg shadow mt-6 space-y-6">
          <div className="grid grid-cols-3 gap-6">
            <InputField
              label="Institute Name"
              name="institute_name"
              placeholder="Enter institute name"
              value={formData.institute_name}
              onChange={handleChange}
            />
            <div className="c-input-fld__wrapper">
              <label className="c-input-label">Expiry Date</label>
              <input
                type="date"
                name="expiry_date"
                value={formData.expiry_date}
                onChange={handleChange}
                className="c-input-fld outline-none"
              />
            </div>
            {/* {isEditMode && (
              <div className="c-input-fld__wrapper">
                <label className="c-input-label">Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleChange}
                  className="c-input-fld outline-none"
                >
                  <option value="1">Active</option>
                  <option value="0">Inactive</option>
                </select>
              </div>
            )} */}
            {/* New fields */}
            <InputField
              label="Contact Person Name"
              name="contact_person_name"
              placeholder="Enter contact person name"
              value={formData.contact_person_name}
              onChange={handleChange}
            />
            <InputField
              label="Contact Person Designation"
              name="contact_person_designation"
              placeholder="Enter designation"
              value={formData.contact_person_designation}
              onChange={handleChange}
            />
            <InputField
              label="Contact Person Phone"
              name="contact_person_phone"
              placeholder="Enter phone number"
              value={formData.contact_person_phone}
              onChange={handleChange}
            />
            <InputField
              label="Contact Person Email"
              name="contact_person_email"
              placeholder="Enter email"
              value={formData.contact_person_email}
              onChange={handleChange}
              type="email"
            />
          </div>
          <div className="text-right">
            <Button
              type="submit"
              label={isLoading ? (isEditMode ? 'Updating...' : 'Saving...') : (isEditMode ? 'Update Institute' : 'Save Institute')}
              disabled={isLoading}
              variant="primary"
              className="w-[200px]"
            />
          </div>
        </form>
      )}
    </RootLayout>
  );
}

export default AddInstitute;
