import React, { useState, useRef, useEffect } from "react";
import { GoDotFill } from "react-icons/go";
import { BsThreeDotsVertical } from "react-icons/bs";
import Button from "./Button";

const Card = ({
  role,
  id,
  image,
  name,
  subject,
  email,
  phone,
  status,
  onViewDetails,
  onEdit,
  onDelete,
  grade,
  attendance,
  buttonLabel = "View Details",
  showButton = true,
  isActions = false,
  statusColors = {
    Active: "c-card-status__green",
    Inactive: "c-card-status__red",
  },
  buttonDisabled = false,
}) => {
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const statusClass = statusColors[status] || "c-card-status__red";

  const toggleDropdown = () => setDropdownOpen((prev) => !prev);

  const handleOutsideClick = (e) => {
    if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
      setDropdownOpen(false);
    }
  };

  useEffect(() => {
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  return (
    <div className="c-card-box relative">
      {/* ID, Status, and Dots Menu */}
      <div className="flex justify-between items-center mb-4 relative">
        <span className="c-card-id">{id}</span>
        <div className="flex items-center gap-2 relative">
          {status && (
            <span className={`c-card-status ${statusClass} flex items-center gap-1`}>
              <GoDotFill />
              {status}
            </span>
          )}

          {isActions && (
            <div ref={dropdownRef} className="relative">
              <button
                onClick={toggleDropdown}
                className="text-gray-500 hover:text-gray-700 focus:outline-none cursor-pointer"
              >
                <BsThreeDotsVertical />
              </button>

              {/* Dropdown */}
              {dropdownOpen && (
                <div className="absolute right-0 top-6 bg-white border border-slate-300 shadow-md rounded w-32 z-10">
                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      onEdit?.();
                    }}
                    className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-sm"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      onDelete?.();
                    }}
                    className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-sm text-red-600"
                  >
                    Delete
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Profile Image, Name, Subject */}
      <div className="flex flex-col items-center mb-4">
        {image && (
          <img
            src={image}
            alt={name}
            className="c-card-img w-30 h-20 object-cover"
          />
        )}
        {name && <h2 className="c-card-heading">{name}</h2>}
        {role === "teacher" && subject && (
          <span className="c-card-subject">{subject}</span>
        )}
      </div>

      {/* Contact Details */}
      <div className="c-card-box__content text-center mb-4">
        {email && <p><a href={`mailto:${email}`}>{email}</a></p>}
        {phone && <p><a href={`tel:${phone}`}>{phone}</a></p>}
      </div>

      {/* Role-based Extra Info */}
      {role === "student" && (grade || attendance) && (
        <div className="text-center mb-2">
          {grade && <p className="text-sm text-gray-500 italic">Grade: {grade}</p>}
          {attendance && (
            <p className="text-sm text-gray-500 italic">Attendance: {attendance}</p>
          )}
        </div>
      )}

      {/* Button */}
      {showButton && (
        <div className="text-center">
          <Button
            type="button"
            label={buttonLabel}
            variant="primary"
            onClick={onViewDetails}
            disabled={buttonDisabled}
          />
        </div>
      )}
    </div>
  );
};

export default Card;
