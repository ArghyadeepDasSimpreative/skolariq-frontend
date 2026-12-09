import React, { useState, useEffect } from "react";
import { MdVisibility } from "react-icons/md";
import RootLayout from "../../../components/RootLayout";
import { getComplainsAdmin, getComplaintById } from "../../../api/contact-us";
import TableAdmin from "../../../components/TableAdmin";
import Spinner from "../../../components/Spinner";
import ModalComponent from "../../../components/Modal";
import ErrorComponent from "../../../components/ErrorComponent";


const AdminComplaintList = () => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [itemsPerPage] = useState(10);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState(null);


  const fetchComplaints = async (page = 1) => {
    setLoading(true);
    setError(null);
    try {
      const response = await getComplainsAdmin({ page, limit: itemsPerPage });
      if (response.success) {
        setComplaints(response.data || []);
        setTotalItems(response.pagination?.total_records || 0);
        setCurrentPage(response.pagination?.current_page || page);
      } else {
        setError(response.message || "Failed to fetch complaints");
        setComplaints([]);
      }
    } catch (err) {
      setError("Failed to fetch complaints. Please try again.");
      setComplaints([]);
    } finally {
      setLoading(false);
    }
  };


  const fetchComplaintDetails = async (complaintId) => {
    setModalLoading(true);
    setModalError(null);
    try {
      const response = await getComplaintById(complaintId);
      if (response.success) {
        setSelectedComplaint(response.data);
      } else {
        setModalError(response.message || "Failed to fetch complaint details");
      }
    } catch (err) {
      console.log(err);
      setModalError("Failed to fetch complaint details. Please try again.");
    } finally {
      setModalLoading(false);
    }
  };


  const handleViewComplaint = (complaint) => {
    fetchComplaintDetails(complaint.id);
  };


  const closeModal = () => {
    setSelectedComplaint(null);
    setModalError(null);
  };


  useEffect(() => {
    fetchComplaints(currentPage);
  }, [currentPage]);


  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };


  const columns = [
    {
      key: "complainant",
      label: "User Name",
      render: (row) => (
        <div className="flex items-center">
          <div className="w-10 h-10 bg-gradient-to-br from-blue-100 to-indigo-100 rounded-full flex items-center justify-center mr-3">
            <span className="text-lg font-semibold text-blue-700">
              {row.first_name?.charAt(0) || "?"}
              {row.last_name?.charAt(0) || "?"}
            </span>
          </div>
          <div>
            <div className="font-medium text-gray-900">
              {row.first_name || "N/A"} {row.last_name || ""}
            </div>
          </div>
        </div>
      ),
    },
    {
      key: "contact",
      label: "Contact",
      render: (row) => (
        <div>
          <div className="font-medium text-gray-900">{row.email || "N/A"}</div>
          <div className="text-sm text-gray-500">{row.phone_number || "N/A"}</div>
        </div>
      ),
    },
    {
      key: "student",
      label: "Student Info",
      render: (row) => (
        row.student ? (
          <div>
            <div className="font-medium text-gray-900">
              {row.student.full_name || "Unknown"}
            </div>
            {row.student.institute && (
              <div className="text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded-full mt-1">
                {row.student.institute.name}
              </div>
            )}
          </div>
        ) : (
          <span className="text-sm text-gray-400 italic">Non-student</span>
        )
      ),
    },
    {
      key: "date",
      label: "Submitted",
      render: (row) => {
        const date = new Date(row.created_at);
        return date.toLocaleDateString("en-IN", {
          year: "numeric",
          month: "short",
          day: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
      },
    },
  ];


  if (loading) {
    return (
      <RootLayout title="Complaints">
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-8">
          <Spinner />
        </div>
      </RootLayout>
    );
  }


  return (
    <RootLayout title="Complaints">
      <div className="min-h-screen">
        <div className="max-w-7xl mx-auto">
          <div className="mb-8">
            {/* <h1 className="text-3xl font-bold text-gray-900">Complaints</h1>
            <p className="text-gray-600 mt-2">Review all submitted complaints</p> */}
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
              <ErrorComponent message={error} />
              {/* <button
                onClick={() => fetchComplaints(1)}
                className="mt-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Retry
              </button> */}
            </div>
            )
          }

          {
            !error && <TableAdmin
              columns={columns}
              data={complaints}
              onView={handleViewComplaint}
              viewShow={true}
              deleteShow={false}
              editShow={false}
              enableInternalPagination={false}
              showSearchBox={true}
            />
          }
        </div>
      </div>

      <ModalComponent
        isOpen={!!selectedComplaint || modalLoading || !!modalError}
        onClose={closeModal}
        allowOverlayClick={true}
      >
        {modalLoading ? (
          <div className="flex items-center justify-center h-40">
            <Spinner />
          </div>
        ) : modalError ? (
          <div className="p-6">
            <ErrorComponent error={modalError} />
          </div>
        ) : selectedComplaint ? (
          <div className="space-y-6 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between ">
              <h2 className="text-2xl font-bold text-gray-900">Complaint Details</h2>
            </div>

            <div className="bg-gray-50 p-6 rounded-xl">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <MdVisibility className="w-5 h-5 mr-2 text-blue-600" />
                Complainant Information
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <div className="flex items-center text-gray-700">
                    <span className="font-medium w-24">Name:</span>
                    <span className="ml-2">
                      {selectedComplaint.first_name} {selectedComplaint.last_name}
                    </span>
                  </div>
                  <div className="flex items-center text-gray-700">
                    <span className="font-medium w-24">Email:</span>
                    <span className="ml-2">{selectedComplaint.email}</span>
                  </div>
                  <div className="flex items-center text-gray-700">
                    <span className="font-medium w-24">Phone:</span>
                    <span className="ml-2">{selectedComplaint.phone_number}</span>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center text-gray-700">
                    <span className="font-medium w-24">Submitted:</span>
                    <span className="ml-2">{formatDate(selectedComplaint.created_at)}</span>
                  </div>
                  {selectedComplaint.student && (
                    <div className="flex items-center text-gray-700">
                      <span className="font-medium w-24">Student:</span>
                      <span className="ml-2">{selectedComplaint.student.full_name}</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {selectedComplaint.student && (
              <div className="bg-blue-50 p-6 rounded-xl border border-blue-100">
                <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center">
                  <MdVisibility className="w-5 h-5 mr-2 text-blue-600" />
                  Student Information
                </h3>
                <div className="space-y-2">
                  <div className="flex items-center text-blue-800">
                    <span className="font-medium w-24">Name:</span>
                    <span className="ml-2">{selectedComplaint.student.full_name}</span>
                  </div>
                  <div className="flex items-center text-blue-800">
                    <span className="font-medium w-24">Email:</span>
                    <span className="ml-2">{selectedComplaint.student.email}</span>
                  </div>
                  {selectedComplaint.student.institute && (
                    <div className="flex items-center text-blue-800">
                      <span className="font-medium w-24">Institute:</span>
                      <span className="ml-2">{selectedComplaint.student.institute.name}</span>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="bg-white border border-gray-200 p-6 rounded-xl">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <MdVisibility className="w-5 h-5 mr-2 text-green-600" />
                Complaint Details
              </h3>
              <div className="bg-gray-50 p-4 rounded-lg border border-gray-200 min-h-[100px]">
                <p className="text-gray-800 leading-relaxed">{selectedComplaint.content}</p>
              </div>
            </div>
          </div>
        ) : null}
      </ModalComponent>
    </RootLayout>
  );
};


export default AdminComplaintList;
