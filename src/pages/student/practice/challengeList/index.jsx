// import React, { useEffect, useState } from "react";
// import RootLayout from "../../../../components/RootLayout";
// import { fetchPracticeCodingQuestions } from "../../../../api/question/questionApi";
// import { getAllCodingLanguages } from "../../../../api/languages/languagesApi";
// import { useNavigate } from "react-router-dom";
// import Spinner from "../../../../components/Spinner";
// import { FaChevronDown, FaTimes } from "react-icons/fa";
// import { FiRefreshCw } from "react-icons/fi";
// import CustomSelect from "../../../../components/Select";
// import ErrorComponent from "../../../../components/ErrorComponent";

// const ChallengeList = () => {
//   const navigate = useNavigate();

//   const [challenges, setChallenges] = useState([]);
//   const [loading, setLoading] = useState(true);
//   const [page, setPage] = useState(1);
//   const [totalPages, setTotalPages] = useState(1);
//   const [languageOptions, setLanguageOptions] = useState([]);
//   const [selectedLanguage, setSelectedLanguage] = useState(null);
//   const [errorMessage, setErrorMessage] = useState(null);
//   const [selectedChallenge, setSelectedChallenge] = useState(null);

//   const limit = 6;

//   const readableType = (type) => {
//     if (!type) return "Text";
//     switch (type.toLowerCase()) {
//       case "string": return "Text";
//       case "integer": 
//       case "number": return "Number";
//       case "boolean": return "True/False";
//       case "string[]": return "List of Strings";
//       case "integer[]": 
//       case "number[]": return "List of Numbers";
//       default: return type;
//     }
//   };

//   const fetchData = async () => {
//     setLoading(true);
//     setErrorMessage(null);
    
//     try {
//       const languageParam = selectedLanguage?.value || null;
      
//       console.log("🔍 Fetching with params:", { page, limit, language: languageParam });

//       const [questionsRes, languagesRes] = await Promise.all([
//         fetchPracticeCodingQuestions({ page, limit, language: languageParam && languageParam.toLowerCase() }),
//         getAllCodingLanguages(),
//       ]);

//       console.log("📡 FULL API RESPONSE:", JSON.stringify(questionsRes, null, 2));

//       if (questionsRes?.success) {
//         const allRows = questionsRes.data?.rows || [];
//         console.log("✅ Loaded challenges:", allRows.length);
//         console.log("✅ First challenge:", allRows[0]);
        
//         setChallenges(allRows);
//         setTotalPages(questionsRes.data?.totalPages || 1);
//       } else {
//         const msg = questionsRes?.message || "Failed to load coding challenges.";
//         setErrorMessage(msg);
//       }

//       if (languagesRes?.success) {
//         const langs = languagesRes.data?.rows?.map((lang) => ({
//           label: lang.language,
//           value: lang.language,
//         })) || [];
//         setLanguageOptions(langs);
//       }
//     } catch (err) {
//       console.error("💥 Fetch error:", err);
//       setErrorMessage(err?.message || "Network error");
//     } finally {
//       setLoading(false);
//     }
//   };

//   useEffect(() => {
//     fetchData();
//   }, [page, selectedLanguage]);

//   const handleFilterChange = (selected) => {
//     setSelectedLanguage(selected);
//     setPage(1);
//   };

//   const handleResetFilter = () => {
//     setSelectedLanguage(null);
//     setPage(1);
//   };

//   const goToPractice = (id) => {
//     navigate(`/student/practice/${id}`);
//   };

//   const openChallengeDetails = (challenge) => {
//     setSelectedChallenge(challenge);
//   };

//   const closeChallengeDetails = () => {
//     setSelectedChallenge(null);
//   };

//   if (loading) {
//     return (
//       <RootLayout title="Challenge List">
//         <div className="flex flex-col justify-center items-center h-[40vh] gap-4">
//           <Spinner />
//           <p className="text-gray-600">Loading challenges...</p>
//         </div>
//       </RootLayout>
//     );
//   }

//   if (errorMessage) {
//     return (
//       <RootLayout title="Challenge List">
//         <div className="max-w-2xl mx-auto p-8">
//           <ErrorComponent 
//             message={errorMessage}
//             onRetry={fetchData}
//           />
//         </div>
//       </RootLayout>
//     );
//   }

//   return (
//     <RootLayout title="Challenge List">
//       <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
//         <div className="mb-8">
//           <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent mb-2">
//             Coding Challenges
//           </h1>
//           <p className="text-xl text-gray-600">
//             Page {page} of {totalPages} | {challenges.length} challenges shown
//           </p>
//         </div>

//         <div className="flex flex-col sm:flex-row gap-4 mb-8 p-4 bg-white rounded-2xl shadow-sm border">
//           <div className="flex items-end gap-4 flex-1">
//             <CustomSelect
//               label="Filter by Language"
//               data={languageOptions}
//               config={{ label: "label", key: "value" }}
//               value={selectedLanguage}
//               onSelect={handleFilterChange}
//             />
//             {selectedLanguage && (
//               <button
//                 onClick={handleResetFilter}
//                 className="h-12 w-12 flex items-center justify-center bg-red-100 hover:bg-red-200 border-2 border-red-200 text-red-700 rounded-xl transition-all hover:scale-110"
//                 title="Clear filter"
//               >
//                 <FiRefreshCw className="text-xl" />
//               </button>
//             )}
//           </div>
//         </div>

//         {challenges.length === 0 ? (
//           <div className="text-center py-20 border-2 border-dashed border-gray-300 rounded-3xl bg-gray-50">
//             <div className="text-6xl mb-6">🚀</div>
//             <h2 className="text-2xl font-bold text-gray-800 mb-4">
//               {selectedLanguage?.value 
//                 ? `No ${selectedLanguage.value} challenges found`
//                 : "No practice challenges available"
//               }
//             </h2>
//             <p className="text-gray-600 mb-8">
//               Try changing the filter or check back later.
//             </p>
//             {selectedLanguage && (
//               <button
//                 onClick={handleResetFilter}
//                 className="bg-blue-600 text-white px-8 py-3 rounded-2xl font-semibold hover:bg-blue-700"
//               >
//                 Show All Challenges
//               </button>
//             )}
//           </div>
//         ) : (
//           <>
//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-12">
//               {challenges.map((challenge) => {
//                 const languages = challenge.language 
//                   ? challenge.language.split(",").map(l => l.trim()).filter(Boolean)
//                   : [];

//                 return (
//                   <div
//                     key={challenge.id}
//                     className="border border-slate-200 rounded-3xl p-8 bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 flex flex-col h-full"
//                   >
//                     <div className="flex flex-wrap gap-2 mb-6">
//                       {challenge.difficulty && (
//                         <span className="px-4 py-2 bg-gradient-to-r from-orange-400 to-yellow-500 text-white text-sm font-bold rounded-full shadow-lg capitalize">
//                           {challenge.difficulty}
//                         </span>
//                       )}
//                       {languages.map((lang, idx) => (
//                         <span
//                           key={idx}
//                           className="px-3 py-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white text-xs font-semibold rounded-full shadow-md"
//                         >
//                           {lang}
//                         </span>
//                       ))}
//                     </div>

//                     <div className="flex-1 mb-6">
//                       <h3 className="font-bold text-xl mb-3 leading-tight line-clamp-1">
//                         {challenge.question_title || "Practice Challenge"}
//                       </h3>
                      
//                       <div className="text-gray-700 leading-relaxed mb-3 line-clamp-2">
//                         <div 
//                           dangerouslySetInnerHTML={{ 
//                             __html: challenge.question?.substring(0, 120) + '...' 
//                           }}
//                         />
//                       </div>

//                       {challenge.question && (
//                         <button
//                           onClick={() => openChallengeDetails(challenge)}
//                           className="text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-1"
//                         >
//                           Read More <FaChevronDown className="text-xs ml-1" />
//                         </button>
//                       )}
//                     </div>

//                     {(challenge.marks || challenge.typeMappings?.length > 0) && (
//                       <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 rounded-2xl">
//                         {challenge.marks && (
//                           <div className="text-center">
//                             <div className="text-xs text-gray-500 font-medium">Marks</div>
//                             <div className="font-bold text-emerald-600 text-lg">
//                               {challenge.marks}
//                             </div>
//                           </div>
//                         )}
//                         {challenge.typeMappings?.[0]?.type && (
//                           <div className="text-center">
//                             <div className="text-xs text-gray-500 font-medium">Type</div>
//                             <div className="font-semibold text-gray-900 text-sm">
//                               {readableType(challenge.typeMappings[0].type.name)}
//                             </div>
//                           </div>
//                         )}
//                         <div className="text-center">
//                           <div className="text-xs text-gray-500 font-medium">Languages</div>
//                           <div className="font-semibold text-gray-900">
//                             {languages.length}
//                           </div>
//                         </div>
//                       </div>
//                     )}

//                     {challenge.description && challenge.description.trim() && (
//                       <p className="text-sm text-gray-700 mb-6 line-clamp-2 bg-blue-50 p-3 rounded-xl">
//                         {challenge.description}
//                       </p>
//                     )}

//                     <button
//                       onClick={() => goToPractice(challenge.id)}
//                       className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white py-4 px-6 rounded-2xl font-bold text-lg shadow-xl hover:shadow-2xl transition-all duration-300 mt-auto"
//                     >
//                       🚀 Solve Now
//                     </button>
//                   </div>
//                 );
//               })}
//             </div>

//             {totalPages > 1 && (
//               <div className="flex justify-center items-center gap-4 p-8">
//                 <button
//                   onClick={() => setPage((p) => Math.max(p - 1, 1))}
//                   disabled={page === 1}
//                   className={`px-8 py-4 rounded-2xl font-bold shadow-lg transition-all ${
//                     page === 1
//                       ? "bg-gray-200 text-gray-400 cursor-not-allowed"
//                       : "bg-gradient-to-r from-gray-600 to-gray-700 hover:from-gray-700 hover:to-gray-800 text-white hover:shadow-xl hover:-translate-y-1"
//                   }`}
//                 >
//                   ← Previous
//                 </button>
                
//                 <div className="min-w-[140px] text-center bg-white px-6 py-4 rounded-2xl font-bold text-lg shadow-lg border-2 border-gray-200">
//                   Page {page} of {totalPages}
//                 </div>
                
//                 <button
//                   onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
//                   disabled={page === totalPages}
//                   className={`px-8 py-4 rounded-2xl font-bold shadow-lg transition-all ${
//                     page === totalPages
//                       ? "bg-gray-200 text-gray-400 cursor-not-allowed"
//                       : "bg-gradient-to-r from-emerald-500 to-green-600 hover:from-emerald-600 hover:to-green-700 text-white hover:shadow-xl hover:-translate-y-1"
//                   }`}
//                 >
//                   Next →
//                 </button>
//               </div>
//             )}
//           </>
//         )}

//         {selectedChallenge && (
//           <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex items-center justify-center p-4">
//             <div className="bg-white rounded-3xl max-w-4xl max-h-[90vh] w-full mx-4 overflow-hidden shadow-2xl relative">
//               <div className="p-8 max-h-[70vh] overflow-y-auto">
//                 <div className="flex justify-between items-start mb-6">
//                   <h2 className="text-3xl font-bold text-gray-900">
//                     {selectedChallenge.question_title || "Challenge Details"}
//                   </h2>
//                   <button
//                     onClick={closeChallengeDetails}
//                     className="p-2 hover:bg-gray-200 rounded-full transition-colors"
//                   >
//                     <FaTimes className="text-2xl text-gray-600 hover:text-gray-900" />
//                   </button>
//                 </div>

//                 <div className="prose prose-lg max-w-none">
//                   <div 
//                     className="mb-8 text-gray-800 leading-relaxed"
//                     dangerouslySetInnerHTML={{ __html: selectedChallenge.question }}
//                   />
                  
//                   {selectedChallenge.description && (
//                     <div className="bg-blue-50 p-6 rounded-2xl mb-6">
//                       <h3 className="font-bold text-xl mb-4 text-blue-900">Description</h3>
//                       <p className="text-gray-700">{selectedChallenge.description}</p>
//                     </div>
//                   )}
//                 </div>
//               </div>

//               <div className="p-6 bg-gray-50 border-t">
//                 <div className="flex flex-wrap gap-4 items-center justify-between">
//                   <div className="flex items-center gap-4">
//                     {selectedChallenge.marks && (
//                       <div className="text-center">
//                         <div className="text-sm font-medium text-gray-600">Marks</div>
//                         <div className="text-2xl font-bold text-emerald-600">
//                           {selectedChallenge.marks}
//                         </div>
//                       </div>
//                     )}
//                     {selectedChallenge.typeMappings?.[0]?.type && (
//                       <div className="text-center">
//                         <div className="text-sm font-medium text-gray-600">Type</div>
//                         <div className="font-bold text-gray-900">
//                           {readableType(selectedChallenge.typeMappings[0].type.name)}
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                   <div className="flex gap-3">
//                     <button
//                       onClick={() => goToPractice(selectedChallenge.id)}
//                       className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-8 py-3 rounded-2xl font-bold shadow-xl hover:shadow-2xl transition-all"
//                     >
//                       🚀 Solve Now
//                     </button>
//                     <button
//                       onClick={closeChallengeDetails}
//                       className="bg-gray-200 hover:bg-gray-300 text-gray-800 px-8 py-3 rounded-2xl font-semibold transition-all"
//                     >
//                       Close
//                     </button>
//                   </div>
//                 </div>
//               </div>
//             </div>
//           </div>
//         )}
//       </div>
//     </RootLayout>
//   );
// };

// export default ChallengeList;

import React, { useEffect, useState } from "react";
import RootLayout from "../../../../components/RootLayout";
import { fetchPracticeCodingQuestions } from "../../../../api/question/questionApi";
import { getAllCodingLanguages } from "../../../../api/languages/languagesApi";
import { useNavigate } from "react-router-dom";
import Spinner from "../../../../components/Spinner";
import { FaChevronDown, FaTimes } from "react-icons/fa";
import { FiRefreshCw } from "react-icons/fi";
import CustomSelect from "../../../../components/Select";
import ErrorComponent from "../../../../components/ErrorComponent";

const ChallengeList = () => {
  const navigate = useNavigate();

  const [challenges, setChallenges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [languageOptions, setLanguageOptions] = useState([]);
  const [selectedLanguage, setSelectedLanguage] = useState(null);
  const [errorMessage, setErrorMessage] = useState(null);
  const [selectedChallenge, setSelectedChallenge] = useState(null);

  const limit = 6;

  const readableType = (type) => {
    if (!type) return "Text";
    switch (type.toLowerCase()) {
      case "string":
        return "Text";
      case "integer":
      case "number":
        return "Number";
      case "boolean":
        return "True/False";
      case "string[]":
        return "List of Strings";
      case "integer[]":
      case "number[]":
        return "List of Numbers";
      default:
        return type;
    }
  };

  const fetchData = async () => {
    setLoading(true);
    setErrorMessage(null);

    try {
      // 🔹 Get userData from localStorage and derive institute_id
      const rawUserData = localStorage.getItem("userData");
      const parsedUserData = rawUserData ? JSON.parse(rawUserData) : null;
      const instituteId = parsedUserData?.selectedInstituteId;

      if (!instituteId) {
        setErrorMessage(
          "No institute selected. Please select an institute to view practice challenges."
        );
        setLoading(false);
        return;
      }

      const languageParam = selectedLanguage?.value || null;

      console.log("🔍 Fetching with params:", {
        page,
        limit,
        institute_id: instituteId,
        language: languageParam,
      });

      const [questionsRes, languagesRes] = await Promise.all([
        fetchPracticeCodingQuestions({
          page,
          limit,
          institute_id: instituteId, // ✅ institute_id first
          language: languageParam && languageParam.toLowerCase(),
        }),
        getAllCodingLanguages(),
      ]);

      console.log("📡 FULL API RESPONSE:", JSON.stringify(questionsRes, null, 2));

      if (questionsRes?.success) {
        const allRows = questionsRes.data?.rows || [];
        setChallenges(allRows);
        setTotalPages(questionsRes.data?.totalPages || 1);
      } else {
        const msg = questionsRes?.message || "Failed to load coding challenges.";
        setErrorMessage(msg);
      }

      if (languagesRes?.success) {
        const langs =
          languagesRes.data?.rows?.map((lang) => ({
            label: lang.language,
            value: lang.language,
          })) || [];
        setLanguageOptions(langs);
      }
    } catch (err) {
      console.error("💥 Fetch error:", err);
      setErrorMessage(err?.message || "Network error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, selectedLanguage]);

  const handleFilterChange = (selected) => {
    setSelectedLanguage(selected);
    setPage(1);
  };

  const handleResetFilter = () => {
    setSelectedLanguage(null);
    setPage(1);
  };

  const goToPractice = (id) => {
    navigate(`/student/practice/${id}`);
  };

  const openChallengeDetails = (challenge) => {
    setSelectedChallenge(challenge);
  };

  const closeChallengeDetails = () => {
    setSelectedChallenge(null);
  };

  if (loading) {
    return (
      <RootLayout title="Challenge List">
        <div className="flex flex-col justify-center items-center h-[40vh] gap-4">
          <Spinner />
          <p className="text-gray-600">Loading challenges...</p>
        </div>
      </RootLayout>
    );
  }

  if (errorMessage) {
    return (
      <RootLayout title="Challenge List">
        <div className="max-w-2xl mx-auto p-8">
          <ErrorComponent message={errorMessage} onRetry={fetchData} />
        </div>
      </RootLayout>
    );
  }

  return (
    <RootLayout title="Challenge List">
      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-4xl font-semibold tracking-tight text-slate-900">
              Coding Challenges
            </h1>
            <p className="mt-1 text-sm text-gray-500">
              Page {page} of {totalPages} · {challenges.length} challenges shown
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8 p-4 bg-white rounded-2xl shadow-sm border border-slate-200">
          <div className="flex items-end gap-4 flex-1">
            <CustomSelect
              label="Filter by Language"
              data={languageOptions}
              config={{ label: "label", key: "value" }}
              value={selectedLanguage}
              onSelect={handleFilterChange}
            />
            {selectedLanguage && (
              <button
                onClick={handleResetFilter}
                className="h-12 w-12 flex items-center justify-center bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 rounded-xl transition-all hover:scale-105"
                title="Clear filter"
              >
                <FiRefreshCw className="text-xl" />
              </button>
            )}
          </div>
        </div>

        {/* Empty state */}
        {challenges.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-gray-300 rounded-3xl bg-gray-50">
            <div className="text-5xl mb-4">🚀</div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">
              {selectedLanguage?.value
                ? `No ${selectedLanguage.value} challenges found`
                : "No practice challenges available"}
            </h2>
            <p className="text-gray-500 mb-6">
              Try changing the filter or check back later.
            </p>
            {selectedLanguage && (
              <button
                onClick={handleResetFilter}
                className="bg-blue-600 text-white px-6 py-2.5 rounded-xl text-sm font-medium hover:bg-blue-700"
              >
                Show All Challenges
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-10">
              {challenges.map((challenge) => {
                const languages = challenge.language
                  ? challenge.language
                      .split(",")
                      .map((l) => l.trim())
                      .filter(Boolean)
                  : [];

                return (
                  <div
                    key={challenge.id}
                    className="group border border-slate-200 rounded-3xl p-6 bg-gradient-to-b from-white to-slate-50 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col h-full"
                  >
                    {/* Badges */}
                    <div className="flex flex-wrap gap-2 mb-4 items-center">
                      {challenge.difficulty && (
                        <span className="px-3 py-1 text-xs font-semibold rounded-full bg-slate-900 text-white shadow-sm capitalize">
                          {challenge.difficulty}
                        </span>
                      )}
                      {languages.map((lang, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 text-xs font-medium rounded-full bg-sky-50 text-sky-700 border border-sky-100"
                        >
                          {lang}
                        </span>
                      ))}
                    </div>

                    {/* Title + short description */}
                    <div className="flex-1 mb-4">
                      <h3 className="font-semibold text-lg text-slate-900 mb-2 line-clamp-1">
                        {challenge.question_title || "Practice Challenge"}
                      </h3>

                      <div className="text-sm text-slate-700 leading-relaxed line-clamp-3">
                        {challenge.question ? (
                          <div
                            dangerouslySetInnerHTML={{
                              __html:
                                challenge.question.substring(0, 180) + "...",
                            }}
                          />
                        ) : (
                          <span>No description available.</span>
                        )}
                      </div>

                      {challenge.question && (
                        <button
                          onClick={() => openChallengeDetails(challenge)}
                          className="mt-3 text-sm font-medium text-blue-600 hover:text-blue-800 inline-flex items-center gap-1"
                        >
                          See details
                          <FaChevronDown className="text-xs" />
                        </button>
                      )}
                    </div>

                    {/* Meta panel */}
                    {(challenge.marks ||
                      challenge.typeMappings?.length > 0 ||
                      languages.length > 0) && (
                      <div className="mb-4 rounded-2xl border border-slate-100 bg-white px-4 py-3 grid grid-cols-3 gap-3 text-center">
                        <div>
                          <div className="text-[11px] font-medium text-slate-500">
                            Marks
                          </div>
                          <div className="mt-0.5 text-sm font-semibold text-emerald-600">
                            {challenge.marks || "-"}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] font-medium text-slate-500">
                            Type
                          </div>
                          <div className="mt-0.5 text-xs font-semibold text-slate-900">
                            {challenge.typeMappings?.[0]?.type
                              ? readableType(
                                  challenge.typeMappings[0].type.name
                                )
                              : "-"}
                          </div>
                        </div>
                        <div>
                          <div className="text-[11px] font-medium text-slate-500">
                            Languages
                          </div>
                          <div className="mt-0.5 text-sm font-semibold text-slate-900">
                            {languages.length}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Optional short description strip */}
                    {challenge.description &&
                      challenge.description.trim() && (
                        <p className="mb-4 text-xs text-slate-600 bg-slate-50 rounded-2xl px-3 py-2 line-clamp-2">
                          {challenge.description}
                        </p>
                      )}

                    {/* Primary CTA */}
                    <button
                      onClick={() => goToPractice(challenge.id)}
                      className="mt-auto w-full inline-flex justify-center items-center gap-2 bg-slate-900 text-white text-sm font-semibold py-2.5 px-4 rounded-2xl shadow-sm hover:bg-black transition-colors"
                    >
                      🚀 Solve now
                    </button>
                  </div>
                );
              })}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex justify-center items-center gap-4 p-6">
                <button
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={page === 1}
                  className={`px-6 py-2.5 rounded-xl text-sm font-semibold border transition-all ${
                    page === 1
                      ? "bg-slate-100 text-slate-400 border-slate-100 cursor-not-allowed"
                      : "bg-white text-slate-800 border-slate-200 hover:bg-slate-50"
                  }`}
                >
                  ← Previous
                </button>

                <div className="min-w-[140px] text-center bg-white px-5 py-2.5 rounded-xl text-sm font-semibold text-slate-900 border border-slate-200">
                  Page {page} of {totalPages}
                </div>

                <button
                  onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                  disabled={page === totalPages}
                  className={`px-6 py-2.5 rounded-xl text-sm font-semibold border transition-all ${
                    page === totalPages
                      ? "bg-slate-100 text-slate-400 border-slate-100 cursor-not-allowed"
                      : "bg-slate-900 text-white border-slate-900 hover:bg-black"
                  }`}
                >
                  Next →
                </button>
              </div>
            )}
          </>
        )}

        {/* Modal overlay */}
        {selectedChallenge && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4"
            onClick={closeChallengeDetails}
          >
            <div
              className="relative w-full max-w-4xl max-h-[90vh] rounded-3xl bg-white shadow-2xl border border-slate-200 overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-start justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/80">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">
                    {selectedChallenge.question_title || "Challenge details"}
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Full description and problem statement
                  </p>
                </div>
                <button
                  onClick={closeChallengeDetails}
                  className="p-2 rounded-full hover:bg-slate-200 transition-colors"
                  aria-label="Close"
                >
                  <FaTimes className="text-slate-600 text-lg" />
                </button>
              </div>

              {/* Body */}
              <div className="px-6 py-5 overflow-y-auto max-h-[60vh] space-y-6">
                {/* Meta row */}
                <div className="flex flex-wrap gap-3">
                  {selectedChallenge.difficulty && (
                    <span className="px-3 py-1 text-xs font-semibold rounded-full bg-slate-900 text-white shadow-sm capitalize">
                      {selectedChallenge.difficulty}
                    </span>
                  )}
                  {selectedChallenge.language &&
                    selectedChallenge.language
                      .split(",")
                      .map((lang) => lang.trim())
                      .filter(Boolean)
                      .map((lang, idx) => (
                        <span
                          key={idx}
                          className="px-3 py-1 text-xs font-medium rounded-full bg-sky-50 text-sky-700 border border-sky-100"
                        >
                          {lang}
                        </span>
                      ))}
                </div>

                {/* Question text */}
                <div className="prose prose-sm max-w-none text-slate-800">
                  <div
                    className="leading-relaxed"
                    dangerouslySetInnerHTML={{
                      __html: selectedChallenge.question,
                    }}
                  />
                </div>

                {/* Description section */}
                {selectedChallenge.description && (
                  <div className="rounded-2xl border border-blue-100 bg-blue-50 px-4 py-3">
                    <h3 className="text-sm font-semibold text-blue-900 mb-1.5">
                      Additional description
                    </h3>
                    <p className="text-xs text-blue-900/80">
                      {selectedChallenge.description}
                    </p>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="flex items-center justify-between px-6 py-4 border-t border-slate-100 bg-slate-50/80">
                <div className="flex gap-6 text-xs">
                  {selectedChallenge.marks && (
                    <div>
                      <div className="text-[11px] font-medium text-slate-500">
                        Marks
                      </div>
                      <div className="text-sm font-semibold text-emerald-600">
                        {selectedChallenge.marks}
                      </div>
                    </div>
                  )}
                  {selectedChallenge.typeMappings?.[0]?.type && (
                    <div>
                      <div className="text-[11px] font-medium text-slate-500">
                        Type
                      </div>
                      <div className="text-sm font-semibold text-slate-900">
                        {readableType(
                          selectedChallenge.typeMappings[0].type.name
                        )}
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={() => goToPractice(selectedChallenge.id)}
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-slate-900 hover:bg-black shadow-sm"
                  >
                    🚀 Solve now
                  </button>
                  <button
                    onClick={closeChallengeDetails}
                    className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl text-sm font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </RootLayout>
  );
};

export default ChallengeList;
