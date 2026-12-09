// src/context/CodingLanguageContext.js
import React, { createContext, useState, useEffect, useContext } from 'react';
import { getAllCodingLanguages } from '../api/languages/languagesApi';

const CodingLanguageContext = createContext();

export const CodingLanguagesProvider = ({ children }) => {
  const [languages, setLanguages] = useState([]);
  const [loading, setLoading] = useState(true);

  async function fetchLanguages() {
    try {
      const response = await getAllCodingLanguages();
      if (response.success) {
        setLanguages(response.data.rows || []);
      } else {
        throw new Error(response.message || "Failed to fetch languages");
      }
    } catch (err) {
      console.error("Failed to fetch coding languages:", err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchLanguages();
  }, []);

  return (
    <CodingLanguageContext.Provider value={{ languages, loading }}>
      {children}
    </CodingLanguageContext.Provider>
  );
};

export const useCodingLanguages = () => useContext(CodingLanguageContext);
