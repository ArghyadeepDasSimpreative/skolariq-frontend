// import React, { useEffect, useState } from 'react';
// import ReactDOM from 'react-dom';
// import Button from '../../../components/Button';
// import { FiPlusCircle, FiLink, FiCopy, FiRefreshCw, FiX, FiCheck, FiUserPlus } from 'react-icons/fi';
// import { MdDownload, MdUpload } from "react-icons/md";
// import Card from '../../../components/Card';
// import instituteImage from '../../../assets/card-img.png';
// import { useNavigate } from 'react-router-dom';
// import {
//     fetchInstitutes,
//     deleteInstitute,
//     upsertInstituteRegistrationLink,
//     viewInstituteRegistrationLink
// } from '../../../api/institute/instituteApi';
// import { createInstituteAdminUser } from '../../../api/admin-institute/adminInstituteApi';
// import { toast } from 'react-toastify';
// import ConfirmationModal from '../../../components/ConfirmationModal';
// import RootLayout from '../../../components/RootLayout';
// import BulkUpload from '../../../components/BulkUpload';
// import { uploadBulkInstitutes } from '../../../api/bulkUpload/bulkUploadApi';
// import ErrorComponent from '../../../components/ErrorComponent';
// import Spinner from '../../../components/Spinner';
// import { VITE_FILE_BASE_URL } from '../../../config/configuration';
// import ModalComponent from '../../../components/Modal';
// import InputField from '../../../components/InputField';
// import CustomSelect from '../../../components/Select';

// const labelStyle = {
//     display: 'block',
//     fontSize: '13px',
//     fontWeight: 600,
//     color: '#374151',
//     marginBottom: '6px',
// };

// const inputStyle = {
//     width: '100%',
//     padding: '10px 14px',
//     border: '1px solid #e2e8f0',
//     borderRadius: '10px',
//     fontSize: '14px',
//     color: '#1e293b',
//     outline: 'none',
//     boxSizing: 'border-box',
//     background: '#fff',
// };

// const cancelBtnStyle = {
//     padding: '9px 20px',
//     borderRadius: '10px',
//     border: '1px solid #e2e8f0',
//     background: '#fff',
//     fontSize: '14px',
//     fontWeight: 600,
//     color: '#475569',
//     cursor: 'pointer',
// };

// const saveBtnStyle = {
//     padding: '9px 24px',
//     borderRadius: '10px',
//     border: 'none',
//     background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
//     fontSize: '14px',
//     fontWeight: 600,
//     color: '#fff',
//     cursor: 'pointer',
//     display: 'flex',
//     alignItems: 'center',
//     gap: '6px',
// };

// const metaBadge = (color) => ({
//     fontSize: '11px',
//     fontWeight: 600,
//     color,
//     background: `${color}22`,
//     padding: '2px 8px',
//     borderRadius: '99px',
//     display: 'inline-flex',
//     alignItems: 'center',
// });

// function ToggleSwitch({ checked, onChange, activeColor = '#4f46e5' }) {
//     return (
//         <button
//             type="button"
//             onClick={onChange}
//             style={{
//                 width: '48px',
//                 height: '26px',
//                 borderRadius: '99px',
//                 border: 'none',
//                 cursor: 'pointer',
//                 position: 'relative',
//                 background: checked ? activeColor : '#cbd5e1',
//                 transition: 'background 0.25s',
//                 flexShrink: 0,
//             }}
//         >
//             <span
//                 style={{
//                     position: 'absolute',
//                     top: '3px',
//                     left: checked ? '24px' : '3px',
//                     width: '20px',
//                     height: '20px',
//                     background: '#fff',
//                     borderRadius: '50%',
//                     transition: 'left 0.25s',
//                     boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
//                 }}
//             />
//         </button>
//     );
// }

// function RegistrationLinkModal({ institute, onClose }) {
//     const [viewData, setViewData] = useState(null);
//     const [loadingView, setLoadingView] = useState(true);
//     const [saving, setSaving] = useState(false);
//     const [expiryDate, setExpiryDate] = useState('');
//     const [active, setActive] = useState(true);
//     const [regenerate, setRegenerate] = useState(false);
//     const [newLink, setNewLink] = useState(false);

//     const isEdit = !!viewData;

//     useEffect(() => {
//         const previousOverflow = document.body.style.overflow;
//         document.body.style.overflow = 'hidden';

//         return () => {
//             document.body.style.overflow = previousOverflow;
//         };
//     }, []);

//     useEffect(() => {
//         let isMounted = true;

//         const load = async () => {
//             try {
//                 const res = await viewInstituteRegistrationLink(institute.child_institute_id);

//                 if (!isMounted) return;

//                 if (res?.success && res?.data) {
//                     setViewData(res.data);
//                     setActive(res.data.active ?? true);

//                     if (res.data.expiry_date) {
//                         setExpiryDate(res.data.expiry_date.replace(' ', 'T').slice(0, 16));
//                     }
//                 }
//             } catch (_) {
//                 if (isMounted) setViewData(null);
//             } finally {
//                 if (isMounted) setLoadingView(false);
//             }
//         };

//         load();

//         return () => {
//             isMounted = false;
//         };
//     }, [institute.child_institute_id]);

//     const handleCopyUrl = () => {
//         if (!viewData?.registration_url) return;

//         navigator.clipboard.writeText(viewData.registration_url)
//             .then(() => toast.success('Registration URL copied to clipboard!'))
//             .catch(() => toast.error('Failed to copy URL.'));
//     };

//     const handleNewLinkToggle = () => {
//         setNewLink((prev) => {
//             const nextValue = !prev;
//             if (nextValue) setRegenerate(false);
//             return nextValue;
//         });
//     };

//     const handleRegenerateToggle = () => {
//         setRegenerate((prev) => {
//             const nextValue = !prev;
//             if (nextValue) setNewLink(false);
//             return nextValue;
//         });
//     };

//     const handleSave = async () => {
//         if (!expiryDate) {
//             toast.error('Expiry date is required.');
//             return;
//         }

//         const formattedExpiry = expiryDate.replace('T', ' ') + ':00';

//         const payload = {
//             child_institute_id: institute.child_institute_id,
//             expiry_date: formattedExpiry,
//             active,
//             regenerate_url_id: regenerate,
//             new: newLink,
//         };

//         try {
//             setSaving(true);

//             const res = await upsertInstituteRegistrationLink(payload);

//             if (res?.success) {
//                 toast.success(
//                     newLink
//                         ? 'New registration link created!'
//                         : isEdit
//                             ? 'Registration link updated!'
//                             : 'Registration link created!'
//                 );

//                 const fresh = await viewInstituteRegistrationLink(institute.child_institute_id);

//                 if (fresh?.success && fresh?.data) {
//                     setViewData(fresh.data);
//                     setActive(fresh.data.active ?? true);

//                     if (fresh.data.expiry_date) {
//                         setExpiryDate(fresh.data.expiry_date.replace(' ', 'T').slice(0, 16));
//                     }
//                 }

//                 setRegenerate(false);
//                 setNewLink(false);
//             } else {
//                 toast.error(res?.message || 'Operation failed.');
//             }
//         } catch (err) {
//             toast.error(err?.message || 'Something went wrong.');
//         } finally {
//             setSaving(false);
//         }
//     };

//     const modal = (
//         <div
//             style={{
//                 position: 'fixed',
//                 inset: 0,
//                 background: 'rgba(15, 23, 42, 0.38)',
//                 zIndex: 99999,
//                 display: 'flex',
//                 alignItems: 'center',
//                 justifyContent: 'center',
//                 padding: '16px',
//             }}
//             onClick={onClose}
//         >
//             <div
//                 style={{
//                     background: '#fff',
//                     borderRadius: '16px',
//                     width: '100%',
//                     maxWidth: '520px',
//                     maxHeight: '90vh',
//                     overflowY: 'auto',
//                     boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
//                 }}
//                 onClick={(e) => e.stopPropagation()}
//             >
//                 <div
//                     style={{
//                         background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
//                         padding: '20px 24px',
//                         display: 'flex',
//                         alignItems: 'center',
//                         justifyContent: 'space-between',
//                         borderRadius: '16px 16px 0 0',
//                         position: 'sticky',
//                         top: 0,
//                         zIndex: 1,
//                     }}
//                 >
//                     <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
//                         <FiLink size={20} color="#fff" />
//                         <div>
//                             <div style={{ color: '#fff', fontWeight: 700, fontSize: '16px' }}>
//                                 Registration Link
//                             </div>
//                             <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: '12px', marginTop: '2px' }}>
//                                 {institute.name}
//                             </div>
//                         </div>
//                     </div>

//                     <button
//                         onClick={onClose}
//                         type="button"
//                         style={{
//                             background: 'rgba(255,255,255,0.15)',
//                             border: 'none',
//                             borderRadius: '8px',
//                             padding: '6px',
//                             cursor: 'pointer',
//                             display: 'flex',
//                             alignItems: 'center',
//                             color: '#fff',
//                         }}
//                     >
//                         <FiX size={18} />
//                     </button>
//                 </div>

//                 <div style={{ padding: '24px' }}>
//                     {loadingView ? (
//                         <div style={{ display: 'flex', justifyContent: 'center', padding: '32px 0' }}>
//                             <Spinner />
//                         </div>
//                     ) : (
//                         <>
//                             <div style={{ marginBottom: '20px' }}>
//                                 <span
//                                     style={{
//                                         display: 'inline-flex',
//                                         alignItems: 'center',
//                                         gap: '6px',
//                                         padding: '4px 12px',
//                                         borderRadius: '99px',
//                                         fontSize: '12px',
//                                         fontWeight: 600,
//                                         background: isEdit ? '#dcfce7' : '#fef9c3',
//                                         color: isEdit ? '#16a34a' : '#854d0e',
//                                     }}
//                                 >
//                                     {isEdit ? <FiCheck size={12} /> : <FiLink size={12} />}
//                                     {isEdit ? 'Link exists — editing' : 'No link yet — creating new'}
//                                 </span>
//                             </div>

//                             {isEdit && viewData?.registration_url && (
//                                 <div style={{ marginBottom: '20px' }}>
//                                     <label style={labelStyle}>Current Registration URL</label>

//                                     <div
//                                         style={{
//                                             display: 'flex',
//                                             alignItems: 'flex-start',
//                                             gap: '8px',
//                                             background: '#f8fafc',
//                                             border: '1px solid #e2e8f0',
//                                             borderRadius: '10px',
//                                             padding: '10px 14px',
//                                         }}
//                                     >
//                                         <span
//                                             style={{
//                                                 flex: 1,
//                                                 fontSize: '13px',
//                                                 color: '#475569',
//                                                 wordBreak: 'break-all',
//                                                 lineHeight: '1.6',
//                                             }}
//                                         >
//                                             {viewData.registration_url}
//                                         </span>

//                                         <button
//                                             onClick={handleCopyUrl}
//                                             title="Copy URL"
//                                             type="button"
//                                             style={{
//                                                 flexShrink: 0,
//                                                 background: '#4f46e5',
//                                                 border: 'none',
//                                                 borderRadius: '8px',
//                                                 padding: '7px 10px',
//                                                 cursor: 'pointer',
//                                                 display: 'flex',
//                                                 alignItems: 'center',
//                                                 color: '#fff',
//                                             }}
//                                         >
//                                             <FiCopy size={15} />
//                                         </button>
//                                     </div>

//                                     <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
//                                         <span style={metaBadge(viewData.active ? '#4f46e5' : '#94a3b8')}>
//                                             {viewData.active ? '● Active' : '● Inactive'}
//                                         </span>

//                                         {viewData.expiry_date && (
//                                             <span style={metaBadge('#64748b')}>
//                                                 Expires: {new Date(viewData.expiry_date).toLocaleString()}
//                                             </span>
//                                         )}
//                                     </div>
//                                 </div>
//                             )}

//                             <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
//                                 <div>
//                                     <label style={labelStyle}>
//                                         Expiry Date & Time <span style={{ color: '#ef4444' }}>*</span>
//                                     </label>

//                                     <input
//                                         type="datetime-local"
//                                         value={expiryDate}
//                                         onChange={(e) => setExpiryDate(e.target.value)}
//                                         min={new Date().toISOString().slice(0, 16)}
//                                         style={inputStyle}
//                                     />
//                                 </div>

//                                 <div
//                                     style={{
//                                         display: 'flex',
//                                         alignItems: 'center',
//                                         justifyContent: 'space-between',
//                                         padding: '12px 14px',
//                                         background: '#f8fafc',
//                                         borderRadius: '10px',
//                                         border: '1px solid #e2e8f0',
//                                     }}
//                                 >
//                                     <div>
//                                         <div style={{ fontWeight: 600, fontSize: '14px', color: '#1e293b' }}>
//                                             Active Status
//                                         </div>
//                                         <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
//                                             Whether this link accepts new registrations
//                                         </div>
//                                     </div>

//                                     <ToggleSwitch
//                                         checked={active}
//                                         onChange={() => setActive((a) => !a)}
//                                     />
//                                 </div>

//                                 <div
//                                     style={{
//                                         display: 'flex',
//                                         alignItems: 'flex-start',
//                                         justifyContent: 'space-between',
//                                         gap: '12px',
//                                         padding: '12px 14px',
//                                         background: newLink ? '#eef2ff' : '#f8fafc',
//                                         borderRadius: '10px',
//                                         border: `1px solid ${newLink ? '#818cf8' : '#e2e8f0'}`,
//                                     }}
//                                 >
//                                     <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
//                                         <FiLink
//                                             size={16}
//                                             color={newLink ? '#4f46e5' : '#64748b'}
//                                             style={{ marginTop: '2px', flexShrink: 0 }}
//                                         />

//                                         <div>
//                                             <div style={{ fontWeight: 600, fontSize: '14px', color: '#1e293b' }}>
//                                                 Create New Link
//                                             </div>
//                                             <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px', lineHeight: '1.5' }}>
//                                                 Creates a complete new registration link row using the payload key <b>new: true</b>.
//                                             </div>
//                                         </div>
//                                     </div>

//                                     <ToggleSwitch
//                                         checked={newLink}
//                                         onChange={handleNewLinkToggle}
//                                     />
//                                 </div>

//                                 {isEdit && (
//                                     <div
//                                         style={{
//                                             display: 'flex',
//                                             alignItems: 'flex-start',
//                                             justifyContent: 'space-between',
//                                             gap: '12px',
//                                             padding: '12px 14px',
//                                             background: regenerate ? '#fffbeb' : '#f8fafc',
//                                             borderRadius: '10px',
//                                             border: `1px solid ${regenerate ? '#fbbf24' : '#e2e8f0'}`,
//                                             transition: 'all 0.2s',
//                                         }}
//                                     >
//                                         <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
//                                             <FiRefreshCw
//                                                 size={16}
//                                                 color={regenerate ? '#d97706' : '#64748b'}
//                                                 style={{ marginTop: '2px', flexShrink: 0 }}
//                                             />

//                                             <div>
//                                                 <div style={{ fontWeight: 600, fontSize: '14px', color: '#1e293b' }}>
//                                                     Regenerate Existing URL
//                                                 </div>
//                                                 <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px', lineHeight: '1.5' }}>
//                                                     Updates the current link row with a new URL ID using <b>regenerate_url_id: true</b>.
//                                                 </div>
//                                             </div>
//                                         </div>

//                                         <ToggleSwitch
//                                             checked={regenerate}
//                                             onChange={handleRegenerateToggle}
//                                             activeColor="#f59e0b"
//                                         />
//                                     </div>
//                                 )}
//                             </div>
//                         </>
//                     )}
//                 </div>

//                 {!loadingView && (
//                     <div
//                         style={{
//                             padding: '16px 24px',
//                             borderTop: '1px solid #f1f5f9',
//                             display: 'flex',
//                             justifyContent: 'flex-end',
//                             gap: '12px',
//                             background: '#fafafa',
//                             borderRadius: '0 0 16px 16px',
//                             position: 'sticky',
//                             bottom: 0,
//                         }}
//                     >
//                         <button onClick={onClose} type="button" style={cancelBtnStyle}>
//                             Cancel
//                         </button>

//                         <button
//                             onClick={handleSave}
//                             type="button"
//                             disabled={saving}
//                             style={{
//                                 ...saveBtnStyle,
//                                 opacity: saving ? 0.7 : 1,
//                                 cursor: saving ? 'not-allowed' : 'pointer',
//                             }}
//                         >
//                             {saving
//                                 ? 'Saving…'
//                                 : newLink
//                                     ? 'Create New Link'
//                                     : isEdit
//                                         ? 'Update Link'
//                                         : 'Create Link'}
//                         </button>
//                     </div>
//                 )}
//             </div>
//         </div>
//     );

//     return ReactDOM.createPortal(modal, document.body);
// }

// function AddInstituteAdminModal({ institute, isOpen, onClose }) {
//     const initialForm = {
//         first_name: '',
//         last_name: '',
//         email: '',
//         password: '',
//         phone_number: '',
//         gender: 'Male',
//     };

//     const [formData, setFormData] = useState(initialForm);
//     const [errors, setErrors] = useState({});
//     const [saving, setSaving] = useState(false);

//     useEffect(() => {
//         if (isOpen) {
//             setFormData(initialForm);
//             setErrors({});
//             setSaving(false);
//         }
//     }, [isOpen, institute?.child_institute_id]);

//     const genderOptions = [
//         { id: 'Male', name: 'Male' },
//         { id: 'Female', name: 'Female' },
//         { id: 'Unisex', name: 'Unisex' },
//     ];

//     const handleChange = (e) => {
//         const { name, value } = e.target;

//         setFormData((prev) => ({
//             ...prev,
//             [name]: value,
//         }));

//         setErrors((prev) => ({
//             ...prev,
//             [name]: '',
//         }));
//     };

//     const handleGenderSelect = (selected) => {
//         setFormData((prev) => ({
//             ...prev,
//             gender: selected?.value || 'Male',
//         }));

//         setErrors((prev) => ({
//             ...prev,
//             gender: '',
//         }));
//     };

//     const validate = () => {
//         const nextErrors = {};

//         if (!formData.first_name.trim()) {
//             nextErrors.first_name = 'First name is required.';
//         }

//         if (!formData.last_name.trim()) {
//             nextErrors.last_name = 'Last name is required.';
//         }

//         if (!formData.email.trim()) {
//             nextErrors.email = 'Email is required.';
//         } else if (!/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
//             nextErrors.email = 'Please enter a valid email.';
//         }

//         if (!formData.password.trim()) {
//             nextErrors.password = 'Password is required.';
//         } else if (formData.password.trim().length < 6) {
//             nextErrors.password = 'Password must be at least 6 characters.';
//         }

//         if (!formData.gender) {
//             nextErrors.gender = 'Gender is required.';
//         }

//         setErrors(nextErrors);

//         return Object.keys(nextErrors).length === 0;
//     };

//     const handleSubmit = async () => {
//         if (!institute?.child_institute_id) {
//             toast.error('Institute is missing.');
//             return;
//         }

//         if (!validate()) return;

//         const payload = {
//             first_name: formData.first_name.trim(),
//             last_name: formData.last_name.trim(),
//             email: formData.email.trim().toLowerCase(),
//             password: formData.password,
//             phone_number: formData.phone_number ? formData.phone_number.trim() : null,
//             gender: formData.gender || 'Male',
//             institute_id: institute.child_institute_id,
//         };

//         try {
//             setSaving(true);

//             const res = await createInstituteAdminUser(payload);

//             if (res?.success) {
//                 toast.success(res?.message || 'Institute admin created successfully.');
//                 onClose();
//             } else {
//                 toast.error(res?.message || 'Failed to create institute admin.');
//             }
//         } catch (error) {
//             toast.error(error?.message || 'Failed to create institute admin.');
//         } finally {
//             setSaving(false);
//         }
//     };

//     if (!isOpen || !institute) return null;

//     return (
//         <ModalComponent isOpen={isOpen} onClose={onClose} allowOverlayClick={!saving}>
//             <div className="w-[520px] max-w-[75vw]">
//                 <div className="mb-5">
//                     <div className="flex items-center gap-2">
//                         <div className="h-9 w-9 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center">
//                             <FiUserPlus size={18} />
//                         </div>

//                         <div>
//                             <h2 className="text-lg font-bold text-gray-900">
//                                 Add Institute Admin
//                             </h2>
//                             <p className="text-xs text-gray-500 mt-0.5">
//                                 {institute.name}
//                             </p>
//                         </div>
//                     </div>

//                     {/* <p className="text-sm text-gray-600 mt-3">
//                         Create an institute admin account for this institute.
//                     </p> */}
//                 </div>

//                 <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
//                     <InputField
//                         name="first_name"
//                         label="First Name"
//                         placeholder="Enter first name"
//                         value={formData.first_name}
//                         onChange={handleChange}
//                         error={errors.first_name}
//                         size="small"
//                     />

//                     <InputField
//                         name="last_name"
//                         label="Last Name"
//                         placeholder="Enter last name"
//                         value={formData.last_name}
//                         onChange={handleChange}
//                         error={errors.last_name}
//                         size="small"
//                     />

//                     <div className="sm:col-span-2">
//                         <InputField
//                             name="email"
//                             type="email"
//                             label="Email"
//                             placeholder="Enter admin email"
//                             value={formData.email}
//                             onChange={handleChange}
//                             error={errors.email}
//                             size="small"
//                         />
//                     </div>

//                     <InputField
//                         name="phone_number"
//                         label="Phone Number"
//                         placeholder="Enter phone number"
//                         value={formData.phone_number}
//                         onChange={handleChange}
//                         error={errors.phone_number}
//                         size="small"
//                     />

//                     <CustomSelect
//                         data={genderOptions}
//                         config={{
//                             key: 'id',
//                             label: 'name',
//                         }}
//                         label="Gender"
//                         value={{ value: formData.gender }}
//                         onSelect={handleGenderSelect}
//                         size="small"
//                     />

//                     <div className="sm:col-span-2">
//                         <InputField
//                             name="password"
//                             type="password"
//                             label="Password"
//                             placeholder="Enter password"
//                             value={formData.password}
//                             onChange={handleChange}
//                             error={errors.password}
//                             size="small"
//                         />
//                     </div>
//                 </div>

//                 <div className="mt-6 flex justify-end gap-3 border-t border-gray-100 pt-4">
//                     <button
//                         type="button"
//                         onClick={onClose}
//                         disabled={saving}
//                         className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
//                     >
//                         Cancel
//                     </button>

//                     <button
//                         type="button"
//                         onClick={handleSubmit}
//                         disabled={saving}
//                         className="px-5 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
//                     >
//                         {saving ? 'Creating…' : 'Create Admin'}
//                     </button>
//                 </div>
//             </div>
//         </ModalComponent>
//     );
// }

// function AllInstitutions() {
//     const navigate = useNavigate();

//     const [showConfirmModal, setShowConfirmModal] = useState(false);
//     const [selectedInstituteId, setSelectedInstituteId] = useState(null);
//     const [loading, setLoading] = useState(true);
//     const [search, setSearch] = useState('');
//     const [sortBy, setSortBy] = useState('A-Z');
//     const [AllInstitutions, setAllInstitutions] = useState([]);
//     const [bulkUploadOpen, setBulkUploadOpen] = useState(false);
//     const [error, setError] = useState('');
//     const [linkModalInstitute, setLinkModalInstitute] = useState(null);
//     const [adminModalInstitute, setAdminModalInstitute] = useState(null);

//     const fetchData = async () => {
//         try {
//             setError('');
//             setLoading(true);

//             const data = await fetchInstitutes();

//             setAllInstitutions(
//                 data?.data?.rows?.filter((inst) => inst.is_personal_subscription !== true) || []
//             );
//         } catch (error) {
//             console.log(error);
//             setError(error.message);
//             toast.error('Failed to fetch institutes');
//         } finally {
//             setLoading(false);
//         }
//     };

//     useEffect(() => {
//         fetchData();
//     }, []);

//     const filteredInstitutions = AllInstitutions.filter((institute) =>
//         String(institute?.name || '').toLowerCase().includes(search.toLowerCase())
//     );

//     const sortedInstitutes = [...filteredInstitutions].sort((a, b) => {
//         if (sortBy === 'A-Z') return String(a?.name || '').localeCompare(String(b?.name || ''));
//         return String(b?.name || '').localeCompare(String(a?.name || ''));
//     });

//     const handleDeleteClick = (id) => {
//         setSelectedInstituteId(id);
//         setShowConfirmModal(true);
//     };

//     const confirmDelete = () => {
//         deleteInstitute(selectedInstituteId)
//             .then(() => {
//                 toast.success('Institute deleted successfully');

//                 setAllInstitutions((prev) =>
//                     prev.filter((institute) => institute.child_institute_id !== selectedInstituteId)
//                 );

//                 setShowConfirmModal(false);
//             })
//             .catch((error) => {
//                 console.error('Error deleting institute:', error.message);
//                 toast.error(error.message || 'Failed to delete institute.');
//                 setShowConfirmModal(false);
//             });
//     };

//     const handleBulkInstituteUpload = async (file) => {
//         if (!file) return { success: false, message: 'No file selected.' };

//         try {
//             const response = await uploadBulkInstitutes(file);

//             if (response.success) {
//                 return {
//                     success: true,
//                     message: response.message,
//                     missingFields: response.missingFields || [],
//                 };
//             }

//             return {
//                 success: false,
//                 message: response.message || 'Failed to upload bulk institute.',
//                 missingFields: response.missingFields || [],
//             };
//         } catch (error) {
//             return {
//                 success: false,
//                 message: error?.message || 'An error occurred!',
//                 missingFields: error?.missingFields || [],
//             };
//         } finally {
//             fetchData();
//         }
//     };

//     const handleDownload = async () => {
//         toast.info('Starting to download the institute bulk upload template...');

//         const fileUrl = `${VITE_FILE_BASE_URL}institute_bulk_upload_template.xlsx`;

//         try {
//             const response = await fetch(fileUrl);

//             if (!response.ok) throw new Error('Failed to fetch file');

//             const blob = await response.blob();
//             const link = document.createElement('a');

//             link.href = window.URL.createObjectURL(blob);
//             link.setAttribute('download', 'institute_bulk_upload_template.xlsx');

//             document.body.appendChild(link);
//             link.click();
//             link.remove();

//             toast.success('Template downloaded successfully!');
//         } catch {
//             toast.error('Failed to download template. Please try again.');
//         }
//     };

//     return (
//         <RootLayout title="All Institutions">
//             {error ? (
//                 <ErrorComponent message={error} />
//             ) : (
//                 <>
//                     <div className="flex items-center justify-between c-filter-sec">
//                         <div className="flex items-center gap-4">
//                             <Button
//                                 type="button"
//                                 label="Add Institute"
//                                 variant="secondary"
//                                 icon={<FiPlusCircle size={24} />}
//                                 className="c-add-teacher-btn"
//                                 onClick={() => navigate('/admin/add-institute')}
//                             />

//                             <Button
//                                 type="button"
//                                 label="Institute Bulk Upload"
//                                 variant="secondary"
//                                 icon={<MdUpload size={24} />}
//                                 className="c-add-teacher-btn"
//                                 onClick={() => setBulkUploadOpen(true)}
//                             />

//                             <Button
//                                 type="button"
//                                 label="Institute Bulk Upload Template"
//                                 variant="tertiary"
//                                 icon={<MdDownload size={24} />}
//                                 className="c-add-teacher-btn"
//                                 onClick={handleDownload}
//                             />
//                         </div>

//                         <div className="c-filter-area flex items-center gap-4">
//                             <input
//                                 type="text"
//                                 value={search}
//                                 onChange={(e) => setSearch(e.target.value)}
//                                 placeholder="Search by name..."
//                                 className="form-control w-[220px]"
//                                 style={{ backgroundImage: 'none' }}
//                             />

//                             <select
//                                 className="form-control w-[160px]"
//                                 value={sortBy}
//                                 onChange={(e) => setSortBy(e.target.value)}
//                             >
//                                 <option value="A-Z">Sort by A–Z</option>
//                                 <option value="Z-A">Sort by Z–A</option>
//                             </select>
//                         </div>
//                     </div>

//                     {loading ? (
//                         <div className="w-screen h-[40vh] flex justify-between items-center">
//                             <Spinner />
//                         </div>
//                     ) : (
//                         <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-6 w-full">
//                             {sortedInstitutes.length > 0 ? (
//                                 sortedInstitutes.map((institute) => (
//                                     <div
//                                         key={institute.child_institute_id}
//                                         style={{
//                                             display: 'flex',
//                                             flexDirection: 'column',
//                                         }}
//                                     >
//                                         <div style={{ flex: 1 }}>
//                                             <Card
//                                                 image={instituteImage}
//                                                 name={institute.name}
//                                                 status={institute.status == '1' ? 'Active' : 'Inactive'}
//                                                 showButton={false}
//                                                 isActions={true}
//                                                 onDelete={() => handleDeleteClick(institute.child_institute_id)}
//                                                 onEdit={() => navigate(`/admin/edit-institute/${institute.child_institute_id}`)}
//                                             />
//                                         </div>

//                                         <button
//                                             type="button"
//                                             onClick={() => setLinkModalInstitute(institute)}
//                                             title="Manage Registration Link"
//                                             style={{
//                                                 display: 'flex',
//                                                 alignItems: 'center',
//                                                 justifyContent: 'center',
//                                                 gap: '6px',
//                                                 width: '100%',
//                                                 marginTop: '8px',
//                                                 padding: '8px 0',
//                                                 borderRadius: '8px',
//                                                 border: '1px solid #e0e7ff',
//                                                 background: 'linear-gradient(135deg, #eef2ff 0%, #f5f3ff 100%)',
//                                                 color: '#4f46e5',
//                                                 fontSize: '13px',
//                                                 fontWeight: 600,
//                                                 cursor: 'pointer',
//                                                 transition: 'all 0.2s',
//                                                 flexShrink: 0,
//                                             }}
//                                             onMouseEnter={(e) => {
//                                                 e.currentTarget.style.background = 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)';
//                                                 e.currentTarget.style.color = '#fff';
//                                                 e.currentTarget.style.borderColor = 'transparent';
//                                             }}
//                                             onMouseLeave={(e) => {
//                                                 e.currentTarget.style.background = 'linear-gradient(135deg, #eef2ff 0%, #f5f3ff 100%)';
//                                                 e.currentTarget.style.color = '#4f46e5';
//                                                 e.currentTarget.style.borderColor = '#e0e7ff';
//                                             }}
//                                         >
//                                             <FiLink size={14} />
//                                             Registration Link
//                                         </button>

//                                         <button
//                                             type="button"
//                                             onClick={() => setAdminModalInstitute(institute)}
//                                             title="Add Institute Admin"
//                                             style={{
//                                                 display: 'flex',
//                                                 alignItems: 'center',
//                                                 justifyContent: 'center',
//                                                 gap: '6px',
//                                                 width: '100%',
//                                                 marginTop: '8px',
//                                                 padding: '8px 0',
//                                                 borderRadius: '8px',
//                                                 border: '1px solid #dcfce7',
//                                                 background: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)',
//                                                 color: '#16a34a',
//                                                 fontSize: '13px',
//                                                 fontWeight: 600,
//                                                 cursor: 'pointer',
//                                                 transition: 'all 0.2s',
//                                                 flexShrink: 0,
//                                             }}
//                                             onMouseEnter={(e) => {
//                                                 e.currentTarget.style.background = 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)';
//                                                 e.currentTarget.style.color = '#fff';
//                                                 e.currentTarget.style.borderColor = 'transparent';
//                                             }}
//                                             onMouseLeave={(e) => {
//                                                 e.currentTarget.style.background = 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)';
//                                                 e.currentTarget.style.color = '#16a34a';
//                                                 e.currentTarget.style.borderColor = '#dcfce7';
//                                             }}
//                                         >
//                                             <FiUserPlus size={14} />
//                                             Add Institute Admin
//                                         </button>
//                                     </div>
//                                 ))
//                             ) : (
//                                 <div className="text-gray-500 col-span-full text-center py-10">
//                                     No Institutes found.
//                                 </div>
//                             )}
//                         </div>
//                     )}

//                     <ConfirmationModal
//                         isOpen={showConfirmModal}
//                         title="Delete Institute"
//                         message="Are you sure you want to delete this institute?"
//                         onConfirm={confirmDelete}
//                         onCancel={() => setShowConfirmModal(false)}
//                     />

//                     {bulkUploadOpen && (
//                         <BulkUpload
//                             type="institute"
//                             isOpen={bulkUploadOpen}
//                             onClose={() => setBulkUploadOpen(false)}
//                             onFileUpload={handleBulkInstituteUpload}
//                         />
//                     )}

//                     {linkModalInstitute && (
//                         <RegistrationLinkModal
//                             institute={linkModalInstitute}
//                             onClose={() => setLinkModalInstitute(null)}
//                         />
//                     )}

//                     {adminModalInstitute && (
//                         <AddInstituteAdminModal
//                             institute={adminModalInstitute}
//                             isOpen={!!adminModalInstitute}
//                             onClose={() => setAdminModalInstitute(null)}
//                         />
//                     )}
//                 </>
//             )}
//         </RootLayout>
//     );
// }

// export default AllInstitutions;

import React, { useEffect, useState } from 'react';
import ReactDOM from 'react-dom';
import Button from '../../../components/Button';
import { FiPlusCircle, FiLink, FiCopy, FiRefreshCw, FiX, FiCheck, FiUserPlus } from 'react-icons/fi';
import { MdDownload, MdUpload } from "react-icons/md";
import Card from '../../../components/Card';
import instituteImage from '../../../assets/card-img.png';
import { useNavigate } from 'react-router-dom';
import {
    fetchInstitutes,
    deleteInstitute,
    upsertInstituteRegistrationLink,
    viewInstituteRegistrationLink
} from '../../../api/institute/instituteApi';
import { createInstituteAdminUser } from '../../../api/admin-institute/adminInstituteApi';
import { toast } from 'react-toastify';
import ConfirmationModal from '../../../components/ConfirmationModal';
import RootLayout from '../../../components/RootLayout';
import BulkUpload from '../../../components/BulkUpload';
import { uploadBulkInstitutes } from '../../../api/bulkUpload/bulkUploadApi';
import ErrorComponent from '../../../components/ErrorComponent';
import Spinner from '../../../components/Spinner';
import { VITE_FILE_BASE_URL } from '../../../config/configuration';
import ModalComponent from '../../../components/Modal';
import InputField from '../../../components/InputField';
import CustomSelect from '../../../components/Select';

const labelStyle = {
    display: 'block',
    fontSize: '13px',
    fontWeight: 600,
    color: '#374151',
    marginBottom: '6px',
};

const inputStyle = {
    width: '100%',
    padding: '10px 14px',
    border: '1px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '14px',
    color: '#1e293b',
    outline: 'none',
    boxSizing: 'border-box',
    background: '#fff',
};

const cancelBtnStyle = {
    padding: '9px 20px',
    borderRadius: '10px',
    border: '1px solid #e2e8f0',
    background: '#fff',
    fontSize: '14px',
    fontWeight: 600,
    color: '#475569',
    cursor: 'pointer',
};

const saveBtnStyle = {
    padding: '9px 24px',
    borderRadius: '10px',
    border: 'none',
    background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
    fontSize: '14px',
    fontWeight: 600,
    color: '#fff',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
};

const metaBadge = (color) => ({
    fontSize: '11px',
    fontWeight: 600,
    color,
    background: `${color}22`,
    padding: '2px 8px',
    borderRadius: '99px',
    display: 'inline-flex',
    alignItems: 'center',
});

function ToggleSwitch({ checked, onChange, activeColor = '#4f46e5' }) {
    return (
        <button
            type="button"
            onClick={onChange}
            style={{
                width: '48px',
                height: '26px',
                borderRadius: '99px',
                border: 'none',
                cursor: 'pointer',
                position: 'relative',
                background: checked ? activeColor : '#cbd5e1',
                transition: 'background 0.25s',
                flexShrink: 0,
            }}
        >
            <span
                style={{
                    position: 'absolute',
                    top: '3px',
                    left: checked ? '24px' : '3px',
                    width: '20px',
                    height: '20px',
                    background: '#fff',
                    borderRadius: '50%',
                    transition: 'left 0.25s',
                    boxShadow: '0 1px 4px rgba(0,0,0,0.2)',
                }}
            />
        </button>
    );
}

// Parses expiry_date from the view API response.
// The view API returns ISO UTC strings (e.g. "2026-06-15T08:30:00.000Z")
// but the value stored in DB is the literal local time the admin typed.
// Stripping the Z and timezone info gives us the literal datetime as stored.
const parseLiteralExpiryDate = (rawDate) => {
    if (!rawDate) return null;
    // Strip Z or any timezone offset to treat the datetime as a literal local value
    // e.g. "2026-06-15T08:30:00.000Z" → "2026-06-15T08:30:00"
    return rawDate.replace('Z', '').replace(/\+[\d:]+$/, '').slice(0, 19);
};

// Formats the literal datetime string for display in the badge
// Input: "2026-06-15T08:30:00" or "2026-06-15 08:30:00"
const formatLiteralExpiryDisplay = (rawDate) => {
    if (!rawDate) return null;
    // Normalise to "YYYY-MM-DDTHH:mm:ss" then parse as local
    const normalised = rawDate.replace(' ', 'T').replace('Z', '').replace(/\+[\d:]+$/, '').slice(0, 19);
    const d = new Date(normalised); // parsed as LOCAL time — no UTC shift
    if (isNaN(d.getTime())) return rawDate;
    return d.toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    });
};

function RegistrationLinkModal({ institute, onClose }) {
    const [viewData, setViewData] = useState(null);
    const [loadingView, setLoadingView] = useState(true);
    const [saving, setSaving] = useState(false);
    const [expiryDate, setExpiryDate] = useState('');
    const [active, setActive] = useState(true);
    const [newLink, setNewLink] = useState(false);

    const isEdit = !!viewData;

    useEffect(() => {
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, []);

    useEffect(() => {
        let isMounted = true;

        const load = async () => {
            try {
                const res = await viewInstituteRegistrationLink(institute.child_institute_id);
                if (!isMounted) return;
                if (res?.success && res?.data) {
                    setViewData(res.data);
                    setActive(res.data.active ?? true);
                    if (res.data.expiry_date) {
                        // parseLiteralExpiryDate strips the Z so the datetime-local
                        // input shows the literal stored time, not a UTC-shifted value
                        const literal = parseLiteralExpiryDate(res.data.expiry_date);
                        setExpiryDate(literal.slice(0, 16)); // "YYYY-MM-DDTHH:mm"
                    }
                }
            } catch (_) {
                if (isMounted) setViewData(null);
            } finally {
                if (isMounted) setLoadingView(false);
            }
        };

        load();

        return () => { isMounted = false; };
    }, [institute.child_institute_id]);

    const handleCopyUrl = () => {
        if (!viewData?.registration_url) return;
        navigator.clipboard.writeText(viewData.registration_url)
            .then(() => toast.success('Registration URL copied to clipboard!'))
            .catch(() => toast.error('Failed to copy URL.'));
    };

    const handleSave = async () => {
        if (!expiryDate) {
            toast.error('Expiry date is required.');
            return;
        }

        const formattedExpiry = expiryDate.replace('T', ' ') + ':00';

        const payload = {
            child_institute_id: institute.child_institute_id,
            expiry_date: formattedExpiry,
            active,
            regenerate_url_id: false,
            new: newLink,
        };

        try {
            setSaving(true);

            const res = await upsertInstituteRegistrationLink(payload);

            if (res?.success) {
                toast.success(
                    newLink
                        ? 'New registration link created!'
                        : isEdit
                            ? 'Registration link updated!'
                            : 'Registration link created!'
                );

                const fresh = await viewInstituteRegistrationLink(institute.child_institute_id);

                if (fresh?.success && fresh?.data) {
                    setViewData(fresh.data);
                    setActive(fresh.data.active ?? true);
                    if (fresh.data.expiry_date) {
                        const literal = parseLiteralExpiryDate(fresh.data.expiry_date);
                        setExpiryDate(literal.slice(0, 16));
                    }
                }

                setNewLink(false);
            } else {
                toast.error(res?.message || 'Operation failed.');
            }
        } catch (err) {
            toast.error(err?.message || 'Something went wrong.');
        } finally {
            setSaving(false);
        }
    };

    const modal = (
        <div
            style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(15, 23, 42, 0.38)',
                zIndex: 99999,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px',
            }}
            onClick={onClose}
        >
            <div
                style={{
                    background: '#fff',
                    borderRadius: '16px',
                    width: '100%',
                    maxWidth: '520px',
                    maxHeight: '90vh',
                    overflowY: 'auto',
                    boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
                }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div
                    style={{
                        background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                        padding: '20px 24px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        borderRadius: '16px 16px 0 0',
                        position: 'sticky',
                        top: 0,
                        zIndex: 1,
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                        <FiLink size={20} color="#fff" />
                        <div>
                            <div style={{ color: '#fff', fontWeight: 700, fontSize: '16px' }}>
                                Registration Link
                            </div>
                            <div style={{ color: 'rgba(255,255,255,0.75)', fontSize: '12px', marginTop: '2px' }}>
                                {institute.name}
                            </div>
                        </div>
                    </div>

                    <button
                        onClick={onClose}
                        type="button"
                        style={{
                            background: 'rgba(255,255,255,0.15)',
                            border: 'none',
                            borderRadius: '8px',
                            padding: '6px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            color: '#fff',
                        }}
                    >
                        <FiX size={18} />
                    </button>
                </div>

                {/* Body */}
                <div style={{ padding: '24px' }}>
                    {loadingView ? (
                        <div style={{ display: 'flex', justifyContent: 'center', padding: '32px 0' }}>
                            <Spinner />
                        </div>
                    ) : (
                        <>
                            {/* Status badge */}
                            <div style={{ marginBottom: '20px' }}>
                                <span
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        padding: '4px 12px',
                                        borderRadius: '99px',
                                        fontSize: '12px',
                                        fontWeight: 600,
                                        background: isEdit ? '#dcfce7' : '#fef9c3',
                                        color: isEdit ? '#16a34a' : '#854d0e',
                                    }}
                                >
                                    {isEdit ? <FiCheck size={12} /> : <FiLink size={12} />}
                                    {isEdit ? 'Link exists — editing' : 'No link yet — creating new'}
                                </span>
                            </div>

                            {/* Current URL display */}
                            {isEdit && viewData?.registration_url && (
                                <div style={{ marginBottom: '20px' }}>
                                    <label style={labelStyle}>Current Registration URL</label>

                                    <div
                                        style={{
                                            display: 'flex',
                                            alignItems: 'flex-start',
                                            gap: '8px',
                                            background: '#f8fafc',
                                            border: '1px solid #e2e8f0',
                                            borderRadius: '10px',
                                            padding: '10px 14px',
                                        }}
                                    >
                                        <span
                                            style={{
                                                flex: 1,
                                                fontSize: '13px',
                                                color: '#475569',
                                                wordBreak: 'break-all',
                                                lineHeight: '1.6',
                                            }}
                                        >
                                            {viewData.registration_url}
                                        </span>

                                        <button
                                            onClick={handleCopyUrl}
                                            title="Copy URL"
                                            type="button"
                                            style={{
                                                flexShrink: 0,
                                                background: '#4f46e5',
                                                border: 'none',
                                                borderRadius: '8px',
                                                padding: '7px 10px',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                color: '#fff',
                                            }}
                                        >
                                            <FiCopy size={15} />
                                        </button>
                                    </div>

                                    {/* Meta badges */}
                                    <div style={{ display: 'flex', gap: '8px', marginTop: '8px', flexWrap: 'wrap' }}>
                                        <span style={metaBadge(viewData.active ? '#4f46e5' : '#94a3b8')}>
                                            {viewData.active ? '● Active' : '● Inactive'}
                                        </span>

                                        {viewData.expiry_date && (
                                            <span style={metaBadge('#64748b')}>
                                                Expires: {formatLiteralExpiryDisplay(viewData.expiry_date)}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            )}

                            <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>
                                {/* Expiry date input */}
                                <div>
                                    <label style={labelStyle}>
                                        Expiry Date & Time <span style={{ color: '#ef4444' }}>*</span>
                                    </label>

                                    <input
                                        type="datetime-local"
                                        value={expiryDate}
                                        onChange={(e) => setExpiryDate(e.target.value)}
                                        min={new Date().toISOString().slice(0, 16)}
                                        style={inputStyle}
                                    />
                                </div>

                                {/* Accept registrations toggle */}
                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        padding: '12px 14px',
                                        background: '#f8fafc',
                                        borderRadius: '10px',
                                        border: '1px solid #e2e8f0',
                                    }}
                                >
                                    <div>
                                        <div style={{ fontWeight: 600, fontSize: '14px', color: '#1e293b' }}>
                                            Accept Registrations
                                        </div>
                                        <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px' }}>
                                            Turn off to temporarily stop new students from registering
                                        </div>
                                    </div>

                                    <ToggleSwitch
                                        checked={active}
                                        onChange={() => setActive((a) => !a)}
                                    />
                                </div>

                                {/* Generate new link toggle */}
                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        justifyContent: 'space-between',
                                        gap: '12px',
                                        padding: '12px 14px',
                                        background: newLink ? '#fffbeb' : '#f8fafc',
                                        borderRadius: '10px',
                                        border: `1px solid ${newLink ? '#fbbf24' : '#e2e8f0'}`,
                                        transition: 'all 0.2s',
                                    }}
                                >
                                    <div style={{ display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
                                        <FiRefreshCw
                                            size={16}
                                            color={newLink ? '#d97706' : '#64748b'}
                                            style={{ marginTop: '2px', flexShrink: 0 }}
                                        />

                                        <div>
                                            <div style={{ fontWeight: 600, fontSize: '14px', color: '#1e293b' }}>
                                                Generate a New Registration Link
                                            </div>
                                            <div style={{ fontSize: '12px', color: '#64748b', marginTop: '2px', lineHeight: '1.5' }}>
                                                Creates a brand new link and invalidates the current one. Share the new link with students.
                                            </div>
                                        </div>
                                    </div>

                                    <ToggleSwitch
                                        checked={newLink}
                                        onChange={() => setNewLink((prev) => !prev)}
                                        activeColor="#f59e0b"
                                    />
                                </div>
                            </div>
                        </>
                    )}
                </div>

                {/* Footer */}
                {!loadingView && (
                    <div
                        style={{
                            padding: '16px 24px',
                            borderTop: '1px solid #f1f5f9',
                            display: 'flex',
                            justifyContent: 'flex-end',
                            gap: '12px',
                            background: '#fafafa',
                            borderRadius: '0 0 16px 16px',
                            position: 'sticky',
                            bottom: 0,
                        }}
                    >
                        <button onClick={onClose} type="button" style={cancelBtnStyle}>
                            Cancel
                        </button>

                        <button
                            onClick={handleSave}
                            type="button"
                            disabled={saving}
                            style={{
                                ...saveBtnStyle,
                                opacity: saving ? 0.7 : 1,
                                cursor: saving ? 'not-allowed' : 'pointer',
                            }}
                        >
                            {saving
                                ? 'Saving…'
                                : newLink
                                    ? 'Generate New Link'
                                    : isEdit
                                        ? 'Save Changes'
                                        : 'Create Link'}
                        </button>
                    </div>
                )}
            </div>
        </div>
    );

    return ReactDOM.createPortal(modal, document.body);
}

function AddInstituteAdminModal({ institute, isOpen, onClose }) {
    const initialForm = {
        first_name: '',
        last_name: '',
        email: '',
        password: '',
        phone_number: '',
        gender: 'Male',
    };

    const [formData, setFormData] = useState(initialForm);
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setFormData(initialForm);
            setErrors({});
            setSaving(false);
        }
    }, [isOpen, institute?.child_institute_id]);

    const genderOptions = [
        { id: 'Male', name: 'Male' },
        { id: 'Female', name: 'Female' },
        { id: 'Unisex', name: 'Unisex' },
    ];

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
        setErrors((prev) => ({ ...prev, [name]: '' }));
    };

    const handleGenderSelect = (selected) => {
        setFormData((prev) => ({ ...prev, gender: selected?.value || 'Male' }));
        setErrors((prev) => ({ ...prev, gender: '' }));
    };

    const validate = () => {
        const nextErrors = {};

        if (!formData.first_name.trim()) nextErrors.first_name = 'First name is required.';
        if (!formData.last_name.trim()) nextErrors.last_name = 'Last name is required.';

        if (!formData.email.trim()) {
            nextErrors.email = 'Email is required.';
        } else if (!/^\S+@\S+\.\S+$/.test(formData.email.trim())) {
            nextErrors.email = 'Please enter a valid email.';
        }

        if (!formData.password.trim()) {
            nextErrors.password = 'Password is required.';
        } else if (formData.password.trim().length < 6) {
            nextErrors.password = 'Password must be at least 6 characters.';
        }

        if (!formData.gender) nextErrors.gender = 'Gender is required.';

        setErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (!institute?.child_institute_id) {
            toast.error('Institute is missing.');
            return;
        }

        if (!validate()) return;

        const payload = {
            first_name: formData.first_name.trim(),
            last_name: formData.last_name.trim(),
            email: formData.email.trim().toLowerCase(),
            password: formData.password,
            phone_number: formData.phone_number ? formData.phone_number.trim() : null,
            gender: formData.gender || 'Male',
            institute_id: institute.child_institute_id,
        };

        try {
            setSaving(true);
            const res = await createInstituteAdminUser(payload);
            if (res?.success) {
                toast.success(res?.message || 'Institute admin created successfully.');
                onClose();
            } else {
                toast.error(res?.message || 'Failed to create institute admin.');
            }
        } catch (error) {
            toast.error(error?.message || 'Failed to create institute admin.');
        } finally {
            setSaving(false);
        }
    };

    if (!isOpen || !institute) return null;

    return (
        <ModalComponent isOpen={isOpen} onClose={onClose} allowOverlayClick={!saving}>
            <div className="w-[520px] max-w-[75vw]">
                <div className="mb-5">
                    <div className="flex items-center gap-2">
                        <div className="h-9 w-9 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center">
                            <FiUserPlus size={18} />
                        </div>

                        <div>
                            <h2 className="text-lg font-bold text-gray-900">
                                Add Institute Admin
                            </h2>
                            <p className="text-xs text-gray-500 mt-0.5">
                                {institute.name}
                            </p>
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField
                        name="first_name"
                        label="First Name"
                        placeholder="Enter first name"
                        value={formData.first_name}
                        onChange={handleChange}
                        error={errors.first_name}
                        size="small"
                    />

                    <InputField
                        name="last_name"
                        label="Last Name"
                        placeholder="Enter last name"
                        value={formData.last_name}
                        onChange={handleChange}
                        error={errors.last_name}
                        size="small"
                    />

                    <div className="sm:col-span-2">
                        <InputField
                            name="email"
                            type="email"
                            label="Email"
                            placeholder="Enter admin email"
                            value={formData.email}
                            onChange={handleChange}
                            error={errors.email}
                            size="small"
                        />
                    </div>

                    <InputField
                        name="phone_number"
                        label="Phone Number"
                        placeholder="Enter phone number"
                        value={formData.phone_number}
                        onChange={handleChange}
                        error={errors.phone_number}
                        size="small"
                    />

                    <CustomSelect
                        data={genderOptions}
                        config={{ key: 'id', label: 'name' }}
                        label="Gender"
                        value={{ value: formData.gender }}
                        onSelect={handleGenderSelect}
                        size="small"
                    />

                    <div className="sm:col-span-2">
                        <InputField
                            name="password"
                            type="password"
                            label="Password"
                            placeholder="Enter password"
                            value={formData.password}
                            onChange={handleChange}
                            error={errors.password}
                            size="small"
                        />
                    </div>
                </div>

                <div className="mt-6 flex justify-end gap-3 border-t border-gray-100 pt-4">
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={saving}
                        className="px-4 py-2 rounded-lg border border-gray-300 text-sm font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-60"
                    >
                        Cancel
                    </button>

                    <button
                        type="button"
                        onClick={handleSubmit}
                        disabled={saving}
                        className="px-5 py-2 rounded-lg bg-indigo-600 text-white text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        {saving ? 'Creating…' : 'Create Admin'}
                    </button>
                </div>
            </div>
        </ModalComponent>
    );
}

function AllInstitutions() {
    const navigate = useNavigate();

    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [selectedInstituteId, setSelectedInstituteId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [sortBy, setSortBy] = useState('A-Z');
    const [AllInstitutions, setAllInstitutions] = useState([]);
    const [bulkUploadOpen, setBulkUploadOpen] = useState(false);
    const [error, setError] = useState('');
    const [linkModalInstitute, setLinkModalInstitute] = useState(null);
    const [adminModalInstitute, setAdminModalInstitute] = useState(null);

    const fetchData = async () => {
        try {
            setError('');
            setLoading(true);
            const data = await fetchInstitutes();
            setAllInstitutions(
                data?.data?.rows?.filter((inst) => inst.is_personal_subscription !== true) || []
            );
        } catch (error) {
            console.log(error);
            setError(error.message);
            toast.error('Failed to fetch institutes');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const filteredInstitutions = AllInstitutions.filter((institute) =>
        String(institute?.name || '').toLowerCase().includes(search.toLowerCase())
    );

    const sortedInstitutes = [...filteredInstitutions].sort((a, b) => {
        if (sortBy === 'A-Z') return String(a?.name || '').localeCompare(String(b?.name || ''));
        return String(b?.name || '').localeCompare(String(a?.name || ''));
    });

    const handleDeleteClick = (id) => {
        setSelectedInstituteId(id);
        setShowConfirmModal(true);
    };

    const confirmDelete = () => {
        deleteInstitute(selectedInstituteId)
            .then(() => {
                toast.success('Institute deleted successfully');
                setAllInstitutions((prev) =>
                    prev.filter((institute) => institute.child_institute_id !== selectedInstituteId)
                );
                setShowConfirmModal(false);
            })
            .catch((error) => {
                console.error('Error deleting institute:', error.message);
                toast.error(error.message || 'Failed to delete institute.');
                setShowConfirmModal(false);
            });
    };

    const handleBulkInstituteUpload = async (file) => {
        if (!file) return { success: false, message: 'No file selected.' };

        try {
            const response = await uploadBulkInstitutes(file);
            if (response.success) {
                return {
                    success: true,
                    message: response.message,
                    missingFields: response.missingFields || [],
                };
            }
            return {
                success: false,
                message: response.message || 'Failed to upload bulk institute.',
                missingFields: response.missingFields || [],
            };
        } catch (error) {
            return {
                success: false,
                message: error?.message || 'An error occurred!',
                missingFields: error?.missingFields || [],
            };
        } finally {
            fetchData();
        }
    };

    const handleDownload = async () => {
        toast.info('Starting to download the institute bulk upload template...');

        const fileUrl = `${VITE_FILE_BASE_URL}institute_bulk_upload_template.xlsx`;

        try {
            const response = await fetch(fileUrl);
            if (!response.ok) throw new Error('Failed to fetch file');

            const blob = await response.blob();
            const link = document.createElement('a');

            link.href = window.URL.createObjectURL(blob);
            link.setAttribute('download', 'institute_bulk_upload_template.xlsx');
            document.body.appendChild(link);
            link.click();
            link.remove();

            toast.success('Template downloaded successfully!');
        } catch {
            toast.error('Failed to download template. Please try again.');
        }
    };

    return (
        <RootLayout title="All Institutions">
            {error ? (
                <ErrorComponent message={error} />
            ) : (
                <>
                    <div className="flex items-center justify-between c-filter-sec">
                        <div className="flex items-center gap-4">
                            <Button
                                type="button"
                                label="Add Institute"
                                variant="secondary"
                                icon={<FiPlusCircle size={24} />}
                                className="c-add-teacher-btn"
                                onClick={() => navigate('/admin/add-institute')}
                            />

                            <Button
                                type="button"
                                label="Institute Bulk Upload"
                                variant="secondary"
                                icon={<MdUpload size={24} />}
                                className="c-add-teacher-btn"
                                onClick={() => setBulkUploadOpen(true)}
                            />

                            <Button
                                type="button"
                                label="Institute Bulk Upload Template"
                                variant="tertiary"
                                icon={<MdDownload size={24} />}
                                className="c-add-teacher-btn"
                                onClick={handleDownload}
                            />
                        </div>

                        <div className="c-filter-area flex items-center gap-4">
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search by name..."
                                className="form-control w-[220px]"
                                style={{ backgroundImage: 'none' }}
                            />

                            <select
                                className="form-control w-[160px]"
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                            >
                                <option value="A-Z">Sort by A–Z</option>
                                <option value="Z-A">Sort by Z–A</option>
                            </select>
                        </div>
                    </div>

                    {loading ? (
                        <div className="w-screen h-[40vh] flex justify-between items-center">
                            <Spinner />
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-8 gap-y-6 w-full">
                            {sortedInstitutes.length > 0 ? (
                                sortedInstitutes.map((institute) => (
                                    <div
                                        key={institute.child_institute_id}
                                        style={{ display: 'flex', flexDirection: 'column' }}
                                    >
                                        <div style={{ flex: 1 }}>
                                            <Card
                                                image={instituteImage}
                                                name={institute.name}
                                                status={institute.status == '1' ? 'Active' : 'Inactive'}
                                                showButton={false}
                                                isActions={true}
                                                onDelete={() => handleDeleteClick(institute.child_institute_id)}
                                                onEdit={() => navigate(`/admin/edit-institute/${institute.child_institute_id}`)}
                                            />
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setLinkModalInstitute(institute)}
                                            title="Manage Registration Link"
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '6px',
                                                width: '100%',
                                                marginTop: '8px',
                                                padding: '8px 0',
                                                borderRadius: '8px',
                                                border: '1px solid #e0e7ff',
                                                background: 'linear-gradient(135deg, #eef2ff 0%, #f5f3ff 100%)',
                                                color: '#4f46e5',
                                                fontSize: '13px',
                                                fontWeight: 600,
                                                cursor: 'pointer',
                                                transition: 'all 0.2s',
                                                flexShrink: 0,
                                            }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.background = 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)';
                                                e.currentTarget.style.color = '#fff';
                                                e.currentTarget.style.borderColor = 'transparent';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.background = 'linear-gradient(135deg, #eef2ff 0%, #f5f3ff 100%)';
                                                e.currentTarget.style.color = '#4f46e5';
                                                e.currentTarget.style.borderColor = '#e0e7ff';
                                            }}
                                        >
                                            <FiLink size={14} />
                                            Registration Link
                                        </button>

                                        <button
                                            type="button"
                                            onClick={() => setAdminModalInstitute(institute)}
                                            title="Add Institute Admin"
                                            style={{
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                gap: '6px',
                                                width: '100%',
                                                marginTop: '8px',
                                                padding: '8px 0',
                                                borderRadius: '8px',
                                                border: '1px solid #dcfce7',
                                                background: 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)',
                                                color: '#16a34a',
                                                fontSize: '13px',
                                                fontWeight: 600,
                                                cursor: 'pointer',
                                                transition: 'all 0.2s',
                                                flexShrink: 0,
                                            }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.background = 'linear-gradient(135deg, #16a34a 0%, #15803d 100%)';
                                                e.currentTarget.style.color = '#fff';
                                                e.currentTarget.style.borderColor = 'transparent';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.background = 'linear-gradient(135deg, #f0fdf4 0%, #ecfdf5 100%)';
                                                e.currentTarget.style.color = '#16a34a';
                                                e.currentTarget.style.borderColor = '#dcfce7';
                                            }}
                                        >
                                            <FiUserPlus size={14} />
                                            Add Institute Admin
                                        </button>
                                    </div>
                                ))
                            ) : (
                                <div className="text-gray-500 col-span-full text-center py-10">
                                    No Institutes found.
                                </div>
                            )}
                        </div>
                    )}

                    <ConfirmationModal
                        isOpen={showConfirmModal}
                        title="Delete Institute"
                        message="Are you sure you want to delete this institute?"
                        onConfirm={confirmDelete}
                        onCancel={() => setShowConfirmModal(false)}
                    />

                    {bulkUploadOpen && (
                        <BulkUpload
                            type="institute"
                            isOpen={bulkUploadOpen}
                            onClose={() => setBulkUploadOpen(false)}
                            onFileUpload={handleBulkInstituteUpload}
                        />
                    )}

                    {linkModalInstitute && (
                        <RegistrationLinkModal
                            institute={linkModalInstitute}
                            onClose={() => setLinkModalInstitute(null)}
                        />
                    )}

                    {adminModalInstitute && (
                        <AddInstituteAdminModal
                            institute={adminModalInstitute}
                            isOpen={!!adminModalInstitute}
                            onClose={() => setAdminModalInstitute(null)}
                        />
                    )}
                </>
            )}
        </RootLayout>
    );
}

export default AllInstitutions;