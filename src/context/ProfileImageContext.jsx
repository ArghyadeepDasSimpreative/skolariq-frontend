// src/contexts/ProfileImageContext.jsx
import React, { createContext, useContext, useState } from "react";

const ProfileImageContext = createContext();

export const useProfileImage = () => {
  const context = useContext(ProfileImageContext);
  if (!context) {
    throw new Error("useProfileImage must be used within ProfileImageProvider");
  }
  return context;
};

export const ProfileImageProvider = ({ children }) => {
  const [profileImage, setProfileImage] = useState(null);

  return (
    <ProfileImageContext.Provider
      value={{
        profileImage,
        setProfileImage,
      }}
    >
      {children}
    </ProfileImageContext.Provider>
  );
};
