// import { useEffect, useState } from "react";
// import { fetchInstitutes } from "../api/institute/instituteApi";
// import { toast } from "react-toastify";

// const ViewDetailsModal = ({ data, isOpen, onClose }) => {
//   const [institutes, setInstitutes] = useState([]);
//   const [loadingInstitutes, setLoadingInstitutes] = useState(false);

//   useEffect(() => {
//     if (!isOpen) return;
//     const fetchInstitutesData = async () => {
//       setLoadingInstitutes(true);
//       try {
//         const { data: res } = await fetchInstitutes();
//         setInstitutes(
//           res?.rows?.map((inst) => ({
//             id: inst.child_institute_id,
//             name: inst.name,
//           })) || []
//         );
//       } catch {
//         toast.error("Failed to fetch institutes.");
//       } finally {
//         setLoadingInstitutes(false);
//       }
//     };
//     fetchInstitutesData();
//   }, [isOpen, data]);

//   if (!isOpen) return null;

//   const handleOverlayClick = (e) => {
//     if (e.target === e.currentTarget) onClose();
//   };

//   const getInstituteNames = () => {
//     if (!data.institute_id) return "N/A";
//     if (loadingInstitutes) return "Loading...";
//     return data.institute_id
//       .toString()
//       .split(",")
//       .map((id) => {
//         const match = institutes.find(
//           (inst) => inst.id.toString() === id.trim()
//         );
//         return match ? match.name : `Unknown (ID: ${id.trim()})`;
//       })
//       .join(", ");
//   };

//   const formatDate = (dateStr) => {
//     if (!dateStr) return "N/A";
//     return new Date(dateStr).toLocaleDateString("en-GB", {
//       day: "numeric",
//       month: "short",
//       year: "numeric",
//     });
//   };

//   const initials =
//     `${data.first_name?.[0] || ""}${data.last_name?.[0] || ""}`.toUpperCase();

//   const add = data.student_additional_data;

//   const Section = ({ title, children }) => (
//     <div>
//       <p className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-2.5">
//         {title}
//       </p>
//       <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">{children}</div>
//     </div>
//   );

//   const Field = ({ label, value, span }) => (
//     <div
//       className={`bg-gray-50 rounded-lg px-3 py-2.5 ${
//         span === 2 ? "col-span-2" : span === 3 ? "col-span-3" : ""
//       }`}
//     >
//       <p className="text-[10px] text-gray-400 mb-0.5">{label}</p>
//       <p className="text-[13px] text-gray-800 leading-snug">{value || "N/A"}</p>
//     </div>
//   );

//   return (
//     <div
//       className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center px-4 py-8"
//       onClick={handleOverlayClick}
//     >
//       <div
//         className="bg-white rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden"
//         onClick={(e) => e.stopPropagation()}
//       >
//         {/* Header */}
//         <div className="flex items-center justify-between px-6 py-5 border-b border-gray-100">
//           <div className="flex items-center gap-3.5">
//             <div className="w-11 h-11 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-medium text-sm flex-shrink-0">
//               {initials}
//             </div>
//             <div>
//               <p className="text-[15px] font-medium text-gray-900 leading-tight">
//                 {data.first_name} {data.last_name}
//               </p>
//               <p className="text-[12px] text-gray-400">{data.email}</p>
//             </div>
//           </div>
//           <div className="flex items-center gap-2">
//             <span className="text-[11px] px-2.5 py-0.5 rounded-full bg-green-50 text-green-600 font-medium">
//               Active
//             </span>
//             <button
//               onClick={onClose}
//               className="text-gray-300 hover:text-red-500 text-2xl leading-none px-2 transition-colors cursor-pointer"
//             >
//               &times;
//             </button>
//           </div>
//         </div>

//         {/* Body */}
//         <div className="px-6 py-5 flex flex-col gap-5 max-h-[70vh] overflow-y-auto">

//           {/* Personal Information */}
//           <Section title="Personal information">
//             <Field label="Phone" value={data.phone_number} />
//             <Field label="Gender" value={data.gender} />
//             <Field label="Address" value={data.address} />
//           </Section>

//           {/* Academic Information */}
//           <Section title="Academic information">
//             <Field label="Course" value={add?.course?.name} span={2} />
//             <Field label="Department" value={add?.department?.name} />
//             <Field label="Stream" value={add?.stream} />
//             <Field label="Enrollment no." value={add?.enrollment_number} />
//             <Field label="Admission year" value={add?.admission_year} />
//             <Field label="Passing out year" value={add?.passing_out_year} />
//             <Field
//               label="Secondary institution"
//               value={add?.secondary_institute_name}
//               span={2}
//             />
//           </Section>

//           {/* Subscription */}
//           <Section title="Subscription">
//             <Field label="Plan ID" value={`#${data.subscription_id}`} />
//             <Field label="Start date" value={formatDate(data.start_date)} />
//             <Field label="End date" value={formatDate(data.end_date)} />
//           </Section>

//           {/* Associated Institutions */}
//           <div>
//             <p className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-2.5">
//               Associated institutions
//             </p>
//             <div className="bg-gray-50 rounded-lg px-3 py-2.5 text-[13px] text-gray-800">
//               {loadingInstitutes ? (
//                 <span className="text-gray-400">Loading institutes...</span>
//               ) : (
//                 getInstituteNames()
//               )}
//             </div>
//           </div>

//           {/* Profile Summary */}
//           <div className="border-t border-gray-100 pt-4">
//             <p className="text-[10px] font-medium text-gray-400 uppercase tracking-widest mb-2">
//               Profile summary
//             </p>
//             <p className="text-[13px] text-gray-500 leading-relaxed">
//               {data.profile_summary || "No summary provided."}
//             </p>
//           </div>

//         </div>
//       </div>
//     </div>
//   );
// };

// export default ViewDetailsModal;

import { useEffect, useState } from "react";
import { fetchInstitutes } from "../api/institute/instituteApi";
import { toast } from "react-toastify";

const ViewDetailsModal = ({ data, isOpen, onClose }) => {
  console.log("ViewDetailsModal data:", data); // Debugging line
  const [institutes, setInstitutes] = useState([]);
  const [loadingInstitutes, setLoadingInstitutes] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    const fetchInstitutesData = async () => {
      setLoadingInstitutes(true);

      try {
        const { data: res } = await fetchInstitutes();

        setInstitutes(
          res?.rows?.map((inst) => ({
            id: inst.child_institute_id,
            name: inst.name,
          })) || []
        );
      } catch {
        toast.error("Failed to fetch institutes.");
      } finally {
        setLoadingInstitutes(false);
      }
    };

    fetchInstitutesData();
  }, [isOpen, data]);

  if (!isOpen) return null;

  const handleOverlayClick = (e) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const displayValue = (value) => {
    if (
      value === null ||
      value === undefined ||
      value === "" ||
      String(value).trim() === ""
    ) {
      return "N/A";
    }

    return value;
  };

  const getSubscriptionId = () => {
    if (
      data?.subscription_id === null ||
      data?.subscription_id === undefined ||
      data?.subscription_id === ""
    ) {
      return "N/A";
    }

    return `#${data.subscription_id}`;
  };

  const getInstituteNames = () => {
    if (
      data?.institute_id === null ||
      data?.institute_id === undefined ||
      data?.institute_id === ""
    ) {
      return "N/A";
    }

    if (loadingInstitutes) {
      return "Loading...";
    }

    return data.institute_id
      .toString()
      .split(",")
      .map((id) => {
        const trimmedId = id.trim();

        const match = institutes.find(
          (inst) =>
            String(inst.id) === trimmedId
        );

        return match
          ? match.name
          : `Unknown (ID: ${trimmedId})`;
      })
      .join(", ");
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return "N/A";

    const date = new Date(dateStr);

    if (Number.isNaN(date.getTime())) {
      return "N/A";
    }

    return date.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  const initials = `${data?.first_name?.[0] || ""}${data?.last_name?.[0] || ""
    }`.toUpperCase();

  const fullName =
    [data?.first_name, data?.last_name]
      .filter(Boolean)
      .join(" ") || "Student";

  const add = data?.student_additional_data;

  const Section = ({ title, children }) => (
    <div>
      <div className="flex items-center gap-3 mb-3">
        <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.15em] whitespace-nowrap">
          {title}
        </p>

        <div className="h-px bg-gray-100 flex-1" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
        {children}
      </div>
    </div>
  );

  const Field = ({ label, value, span }) => {
    const spanClass =
      span === 3
        ? "sm:col-span-2 md:col-span-3"
        : span === 2
          ? "sm:col-span-2 md:col-span-2"
          : "";

    return (
      <div
        className={`group bg-gray-50/80 border border-gray-100 rounded-xl px-3.5 py-3 min-h-[66px] transition-all duration-200 hover:bg-white hover:border-gray-200 hover:shadow-sm ${spanClass}`}
      >
        <p className="text-[10px] font-medium text-gray-400 uppercase tracking-wide mb-1">
          {label}
        </p>

        <p className="text-[13px] font-medium text-gray-800 leading-snug break-words">
          {displayValue(value)}
        </p>
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center px-4 py-8"
      onClick={handleOverlayClick}
    >
      <div
        className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden border border-gray-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative px-6 py-5 border-b border-gray-100 bg-gradient-to-r from-white via-slate-50/70 to-blue-50/50">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 min-w-0">
              <div className="w-12 h-12 rounded-xl bg-blue-600 text-white flex items-center justify-center font-semibold text-sm flex-shrink-0 shadow-sm">
                {initials || "ST"}
              </div>

              <div className="min-w-0">
                <p className="text-[16px] font-semibold text-gray-900 leading-tight truncate">
                  {fullName}
                </p>

                <p className="text-[12px] text-gray-500 mt-1 truncate">
                  {displayValue(data?.email)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="inline-flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Active
              </span>

              <button
                type="button"
                onClick={onClose}
                className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors text-2xl leading-none cursor-pointer"
                aria-label="Close"
              >
                &times;
              </button>
            </div>
          </div>
        </div>

        <div className="px-6 py-5 flex flex-col gap-6 max-h-[72vh] overflow-y-auto">
          <Section title="Personal information">
            <Field
              label="Phone"
              value={data?.phone_number}
            />

            <Field
              label="Gender"
              value={data?.gender}
            />

            <Field
              label="Address"
              value={data?.address}
            />
          </Section>

          <Section title="Academic information">
            <Field
              label="Course"
              value={add?.course?.name}
              span={2}
            />

            <Field
              label="Department"
              value={add?.department?.name}
            />

            <Field
              label="Stream"
              value={add?.stream}
            />

            <Field
              label="Enrollment no."
              value={add?.enrollment_number}
            />

            <Field
              label="Admission year"
              value={add?.admission_year}
            />

            <Field
              label="Passing out year"
              value={add?.passing_out_year}
            />

            <Field
              label="Secondary institution"
              value={add?.secondary_institute_name}
              span={2}
            />
          </Section>

          <Section title="Subscription">
            <Field
              label="Plan ID"
              value={getSubscriptionId()}
            />

            <Field
              label="Start date"
              value={formatDate(data?.start_date)}
            />

            <Field
              label="End date"
              value={formatDate(data?.end_date)}
            />
          </Section>

          <div>
            <div className="flex items-center gap-3 mb-3">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.15em] whitespace-nowrap">
                Associated institutions
              </p>

              <div className="h-px bg-gray-100 flex-1" />
            </div>

            <div className="bg-blue-50/40 border border-blue-100 rounded-xl px-4 py-3.5 text-[13px] text-gray-800 leading-relaxed">
              {loadingInstitutes ? (
                <div className="flex items-center gap-2 text-gray-400">
                  <span className="w-3.5 h-3.5 border-2 border-gray-300 border-t-blue-500 rounded-full animate-spin" />
                  <span>
                    Loading institutes...
                  </span>
                </div>
              ) : (
                <span>
                  {getInstituteNames()}
                </span>
              )}
            </div>
          </div>

          <div className="border-t border-gray-100 pt-5">
            <div className="flex items-center gap-3 mb-3">
              <p className="text-[10px] font-semibold text-gray-400 uppercase tracking-[0.15em] whitespace-nowrap">
                Profile summary
              </p>

              <div className="h-px bg-gray-100 flex-1" />
            </div>

            <div className="bg-gray-50/70 border border-gray-100 rounded-xl px-4 py-3.5">
              <p className="text-[13px] text-gray-600 leading-relaxed whitespace-pre-wrap">
                {displayValue(
                  data?.profile_summary
                ) === "N/A"
                  ? "No summary provided."
                  : data.profile_summary}
              </p>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-gray-100 bg-gray-50/60 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-gray-900 text-white text-[12px] font-medium hover:bg-gray-800 transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default ViewDetailsModal;