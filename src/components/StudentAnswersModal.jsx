// /**
//  * StudentAnswersModal.jsx
//  */

// import { useState, useEffect } from 'react';
// import { BeatLoader } from 'react-spinners';
// import {
//   FaCode,
//   FaListUl,
//   FaBrain,
//   FaChevronDown,
//   FaChevronUp,
//   FaClipboardList,
//   FaTerminal,
//   FaExclamationTriangle,
// } from 'react-icons/fa';

// import { fetchStudentAnswers, getStudentTempAnswers } from '../api/exam/examApi';
// import HTMLRenderer from './HTMLRenderer';

// const safeArr = (v) => (Array.isArray(v) ? v : []);

// const htmlValue = (value, fallback = '—') => {
//   if (value === null || value === undefined || value === '') return fallback;
//   return String(value);
// };

// const normalizeAnswer = (answer) => {
//   if (answer === null || answer === undefined || answer === '') return null;

//   if (Array.isArray(answer)) {
//     return answer.length > 0 ? answer.join(', ') : null;
//   }

//   return String(answer);
// };

// const NonCodingQuestion = ({ q, index }) => {
//   const givenAnswer = normalizeAnswer(q.given_answer);

//   return (
//     <div className="px-5 py-4 hover:bg-gray-50/70 transition-colors border-b border-gray-100 last:border-0">
//       <div className="flex items-start gap-3">
//         <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-[11px] font-bold flex items-center justify-center mt-0.5">
//           {q.order_number ?? index + 1}
//         </span>

//         <div className="flex-1 min-w-0">
//           {q.question_text && (
//             <div className="text-sm text-gray-800 leading-snug mb-3">
//               <HTMLRenderer html={htmlValue(q.question_text)} />
//             </div>
//           )}

//           <div className="rounded-lg border border-blue-100 bg-blue-50 px-3 py-2">
//             <p className="text-[11px] font-semibold text-blue-600 mb-1">
//               Answer Given
//             </p>

//             {givenAnswer ? (
//               <div className="text-sm text-gray-800">
//                 <HTMLRenderer html={htmlValue(givenAnswer)} />
//               </div>
//             ) : (
//               <p className="text-sm text-slate-400 italic">Not answered</p>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// const CodingQuestion = ({ q, index }) => {
//   const hasCode = q.code_submitted !== null && q.code_submitted !== undefined && q.code_submitted !== '';

//   return (
//     <div className="px-5 py-4 hover:bg-gray-50/70 transition-colors border-b border-gray-100 last:border-0">
//       <div className="flex items-start gap-3">
//         <span className="flex-shrink-0 w-6 h-6 rounded-full bg-violet-100 text-violet-700 text-[11px] font-bold flex items-center justify-center mt-0.5">
//           {index + 1}
//         </span>

//         <div className="flex-1 min-w-0">
//           {q.question_text && (
//             <div className="text-sm text-gray-800 leading-snug mb-3">
//               <HTMLRenderer html={htmlValue(q.question_text)} />
//             </div>
//           )}

//           <div className="mb-3">
//             <p className="text-[11px] font-semibold text-violet-600 mb-1">
//               Language
//             </p>

//             <span className="inline-flex text-xs px-2.5 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-100 font-medium">
//               {q.language || 'Not selected'}
//             </span>
//           </div>

//           <div>
//             <p className="text-[11px] font-semibold text-violet-600 mb-1 flex items-center gap-1">
//               <FaTerminal className="w-3 h-3" />
//               Submitted Code
//             </p>

//             {hasCode ? (
//               <pre className="p-3 rounded-xl bg-slate-900 text-slate-100 text-[11px] font-mono overflow-x-auto leading-relaxed whitespace-pre-wrap border border-slate-700 max-h-72">
//                 {q.code_submitted}
//               </pre>
//             ) : (
//               <p className="text-sm text-slate-400 italic">No code submitted</p>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// const PsycometricQuestion = ({ q, index }) => {
//   const answerGiven = normalizeAnswer(q.answer_given);

//   return (
//     <div className="px-5 py-4 hover:bg-gray-50/70 transition-colors border-b border-gray-100 last:border-0">
//       <div className="flex items-start gap-3">
//         <span className="flex-shrink-0 w-6 h-6 rounded-full bg-pink-100 text-pink-700 text-[11px] font-bold flex items-center justify-center mt-0.5">
//           {index + 1}
//         </span>

//         <div className="flex-1 min-w-0">
//           {q.question_text && (
//             <div className="text-sm text-gray-800 leading-snug mb-3">
//               <HTMLRenderer html={htmlValue(q.question_text)} />
//             </div>
//           )}

//           <div className="rounded-lg border border-pink-100 bg-pink-50 px-3 py-2">
//             <p className="text-[11px] font-semibold text-pink-600 mb-1">
//               Answer Given
//             </p>

//             {answerGiven && answerGiven !== 'Not answered' ? (
//               <div className="text-sm text-gray-800">
//                 <HTMLRenderer html={htmlValue(answerGiven)} />
//               </div>
//             ) : (
//               <p className="text-sm text-slate-400 italic">Not answered</p>
//             )}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// };

// const SECTION_CONFIGS = {
//   'non-coding': {
//     Icon: FaListUl,
//     color: 'bg-blue-500',
//     border: 'border-blue-200',
//     bg: 'bg-blue-50',
//     label: 'Aptitude',
//     textColor: 'text-blue-700',
//   },
//   coding: {
//     Icon: FaCode,
//     color: 'bg-violet-500',
//     border: 'border-violet-200',
//     bg: 'bg-violet-50',
//     label: 'Coding',
//     textColor: 'text-violet-700',
//   },
//   psycometric: {
//     Icon: FaBrain,
//     color: 'bg-pink-500',
//     border: 'border-pink-200',
//     bg: 'bg-pink-50',
//     label: 'Psychometric',
//     textColor: 'text-pink-700',
//   },
// };

// const SectionCard = ({ section, index }) => {
//   const [open, setOpen] = useState(true);
//   const cfg = SECTION_CONFIGS[section.section_type] || SECTION_CONFIGS['non-coding'];

//   const questions = safeArr(section.questions);
//   const Icon = cfg.Icon;

//   return (
//     <div className={`border ${cfg.border} rounded-xl overflow-hidden mb-4 shadow-sm`}>
//       <button
//         onClick={() => setOpen((p) => !p)}
//         className={`w-full flex items-center gap-3 px-5 py-3.5 ${cfg.bg} hover:brightness-95 transition-all text-left`}
//       >
//         <span className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold text-white flex-shrink-0 ${cfg.color}`}>
//           {index + 1}
//         </span>

//         <Icon className={`w-4 h-4 ${cfg.textColor} flex-shrink-0`} />

//         <div className="flex-1 min-w-0">
//           <p className={`text-sm font-semibold ${cfg.textColor} truncate`}>
//             {section.section_name}
//           </p>

//           <p className="text-[11px] text-gray-500 mt-0.5">
//             {cfg.label}&nbsp;·&nbsp;
//             {questions.length} answer{questions.length !== 1 ? 's' : ''}
//           </p>
//         </div>

//         {open ? (
//           <FaChevronUp className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
//         ) : (
//           <FaChevronDown className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
//         )}
//       </button>

//       {open && (
//         <div>
//           {questions.length > 0 ? (
//             questions.map((q, qi) => {
//               if (section.section_type === 'coding') {
//                 return <CodingQuestion key={qi} q={q} index={qi} />;
//               }

//               if (section.section_type === 'psycometric') {
//                 return <PsycometricQuestion key={qi} q={q} index={qi} />;
//               }

//               return <NonCodingQuestion key={qi} q={q} index={qi} />;
//             })
//           ) : (
//             <div className="px-5 py-8 text-center text-gray-400 text-sm">
//               No answers recorded for this section.
//             </div>
//           )}
//         </div>
//       )}
//     </div>
//   );
// };

// const StudentAnswersModal = ({ examId, scheduleId, student }) => {
//   const [loading, setLoading] = useState(true);
//   const [apiData, setApiData] = useState(null);
//   const [error, setError] = useState(null);

//   useEffect(() => {
//     if (!examId || !scheduleId || !student?.id) return;

//     let cancelled = false;

//     setLoading(true);
//     setError(null);
//     setApiData(null);

//     fetchStudentAnswers(examId, scheduleId, student.id)
//       .then((res) => {
//         if (cancelled) return;

//         if (!res?.success) {
//           throw new Error(res?.message || 'API returned an error.');
//         }

//         setApiData(res.data);
//         setLoading(false);
//       })
//       .catch((err) => {
//         if (cancelled) return;

//         setError(err?.message || 'Failed to load answer data.');
//         setLoading(false);
//       });

//     return () => {
//       cancelled = true;
//     };
//   }, [examId, scheduleId, student?.id]);

//   const sections = safeArr(apiData?.sections);

//   return (
//     <div className="w-full flex flex-col" style={{ minHeight: 0 }}>
//       <div className="flex items-start gap-4 pb-5 mb-5 border-b border-gray-200">
//         <div className="w-11 h-11 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-base flex-shrink-0 shadow">
//           {(student?.firstName?.[0] ?? '?').toUpperCase()}
//         </div>

//         <div className="flex-1 min-w-0">
//           <h3 className="text-base font-bold text-gray-900 leading-tight">
//             {student?.firstName} {student?.lastName}
//           </h3>

//           <p className="text-xs text-gray-500 mt-0.5 truncate">
//             {student?.email}
//           </p>

//           <div className="flex flex-wrap gap-2 mt-2">
//             <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100 font-medium">
//               Exam #{examId}
//             </span>

//             <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-slate-50 text-slate-600 border border-slate-200 font-medium">
//               Schedule #{scheduleId}
//             </span>
//           </div>
//         </div>

//         <FaClipboardList className="w-5 h-5 text-indigo-300 flex-shrink-0 mt-1" />
//       </div>

//       {loading && (
//         <div className="flex flex-col items-center justify-center py-20 gap-4">
//           <BeatLoader size={10} color="#6366f1" />
//           <p className="text-sm text-gray-500">Loading student answers…</p>
//         </div>
//       )}

//       {!loading && error && (
//         <div className="flex flex-col items-center justify-center py-16 gap-3">
//           <FaExclamationTriangle className="w-10 h-10 text-red-400" />
//           <p className="text-sm font-semibold text-red-600">{error}</p>
//           <p className="text-xs text-gray-400">Please try again or contact support.</p>
//         </div>
//       )}

//       {!loading && !error && apiData && (
//         <>
//           {sections.length > 0 ? (
//             <div>
//               <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
//                 Student Answers
//               </p>

//               {sections.map((section, i) => (
//                 <SectionCard
//                   key={`${section.section_name}-${i}`}
//                   section={section}
//                   index={i}
//                 />
//               ))}
//             </div>
//           ) : (
//             <div className="flex flex-col items-center justify-center py-16 gap-3 text-gray-400">
//               <FaClipboardList className="w-10 h-10 opacity-30" />
//               <p className="text-sm">No answers recorded for this student.</p>
//             </div>
//           )}
//         </>
//       )}

//       {!loading && !error && !apiData && (
//         <div className="flex flex-col items-center justify-center py-16 gap-3 text-gray-400">
//           <FaClipboardList className="w-10 h-10 opacity-30" />
//           <p className="text-sm">No data returned from the API.</p>
//         </div>
//       )}
//     </div>
//   );
// };

// export default StudentAnswersModal;

/**
 * StudentAnswersModal.jsx
 */

import { useState, useEffect } from 'react';
import { BeatLoader } from 'react-spinners';
import {
  FaCode,
  FaListUl,
  FaBrain,
  FaChevronDown,
  FaChevronUp,
  FaClipboardList,
  FaTerminal,
  FaExclamationTriangle,
} from 'react-icons/fa';

import { getStudentTempAnswers } from '../api/exam/examApi';
import HTMLRenderer from './HTMLRenderer';

const safeArr = (v) => (Array.isArray(v) ? v : []);

const htmlValue = (value, fallback = '—') => {
  if (value === null || value === undefined || value === '') return fallback;
  return String(value);
};

const normalizeAnswer = (answer) => {
  if (answer === null || answer === undefined || answer === '') return null;
  if (Array.isArray(answer)) {
    return answer.length > 0 ? answer.join(', ') : null;
  }
  return String(answer);
};

// ─── Question renderers ───────────────────────────────────────────────────────

const NonCodingQuestion = ({ q, index }) => {
  // answers_given is an array of answer_id strings; map to option texts if options present
  const rawAnswers = safeArr(q.answers_given);
  const options = safeArr(q.options);

  let displayAnswer = null;

  if (rawAnswers.length > 0) {
    if (options.length > 0) {
      // Map answer_id(s) → answer_text
      const matched = rawAnswers
        .map((aid) => {
          const opt = options.find((o) => String(o.answer_id) === String(aid));
          return opt ? opt.answer_text : aid;
        })
        .filter(Boolean);
      displayAnswer = matched.length > 0 ? matched.join(', ') : null;
    } else {
      displayAnswer = rawAnswers.join(', ');
    }
  }

  return (
    <div className="px-5 py-4 hover:bg-gray-50/70 transition-colors border-b border-gray-100 last:border-0">
      <div className="flex items-start gap-3">
        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-[11px] font-bold flex items-center justify-center mt-0.5">
          {q.order ?? index + 1}
        </span>

        <div className="flex-1 min-w-0">
          {q.question_text && (
            <div className="text-sm text-gray-800 leading-snug mb-3">
              <HTMLRenderer html={htmlValue(q.question_text)} />
            </div>
          )}

          <div className="rounded-lg border border-blue-100 bg-blue-50 px-3 py-2">
            <p className="text-[11px] font-semibold text-blue-600 mb-1">
              Answer Given
            </p>

            {displayAnswer ? (
              <div className="text-sm text-gray-800">
                <HTMLRenderer html={htmlValue(displayAnswer)} />
              </div>
            ) : (
              <p className="text-sm text-slate-400 italic">Not answered</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const CodingQuestion = ({ q, index }) => {
  const hasCode =
    q.code_submitted !== null &&
    q.code_submitted !== undefined &&
    q.code_submitted !== '';

  return (
    <div className="px-5 py-4 hover:bg-gray-50/70 transition-colors border-b border-gray-100 last:border-0">
      <div className="flex items-start gap-3">
        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-violet-100 text-violet-700 text-[11px] font-bold flex items-center justify-center mt-0.5">
          {q.order ?? index + 1}
        </span>

        <div className="flex-1 min-w-0">
          {q.question_text && (
            <div className="text-sm text-gray-800 leading-snug mb-3">
              <HTMLRenderer html={htmlValue(q.question_text)} />
            </div>
          )}

          <div className="mb-3">
            <p className="text-[11px] font-semibold text-violet-600 mb-1">
              Language
            </p>
            <span className="inline-flex text-xs px-2.5 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-100 font-medium">
              {q.language || 'Not selected'}
            </span>
          </div>

          <div>
            <p className="text-[11px] font-semibold text-violet-600 mb-1 flex items-center gap-1">
              <FaTerminal className="w-3 h-3" />
              Submitted Code
            </p>

            {hasCode ? (
              <pre className="p-3 rounded-xl bg-slate-900 text-slate-100 text-[11px] font-mono overflow-x-auto leading-relaxed whitespace-pre-wrap border border-slate-700 max-h-72">
                {q.code_submitted}
              </pre>
            ) : (
              <p className="text-sm text-slate-400 italic">No code submitted</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const PsychometricQuestion = ({ q, index }) => {
  const answerGiven = normalizeAnswer(q.answer_given);

  return (
    <div className="px-5 py-4 hover:bg-gray-50/70 transition-colors border-b border-gray-100 last:border-0">
      <div className="flex items-start gap-3">
        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-pink-100 text-pink-700 text-[11px] font-bold flex items-center justify-center mt-0.5">
          {q.order ?? index + 1}
        </span>

        <div className="flex-1 min-w-0">
          {q.question_text && (
            <div className="text-sm text-gray-800 leading-snug mb-3">
              <HTMLRenderer html={htmlValue(q.question_text)} />
            </div>
          )}

          <div className="rounded-lg border border-pink-100 bg-pink-50 px-3 py-2">
            <p className="text-[11px] font-semibold text-pink-600 mb-1">
              Answer Given
            </p>

            {answerGiven ? (
              <div className="text-sm text-gray-800">
                <HTMLRenderer html={htmlValue(answerGiven)} />
              </div>
            ) : (
              <p className="text-sm text-slate-400 italic">Not answered</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// ─── Section config ───────────────────────────────────────────────────────────

const SECTION_CONFIGS = {
  mcq: {
    Icon: FaListUl,
    color: 'bg-blue-500',
    border: 'border-blue-200',
    bg: 'bg-blue-50',
    label: 'Aptitude / MCQ',
    textColor: 'text-blue-700',
  },
  coding: {
    Icon: FaCode,
    color: 'bg-violet-500',
    border: 'border-violet-200',
    bg: 'bg-violet-50',
    label: 'Coding',
    textColor: 'text-violet-700',
  },
  psychometric: {
    Icon: FaBrain,
    color: 'bg-pink-500',
    border: 'border-pink-200',
    bg: 'bg-pink-50',
    label: 'Psychometric',
    textColor: 'text-pink-700',
  },
};

const getFallbackConfig = (sectionType) =>
  SECTION_CONFIGS[sectionType] || SECTION_CONFIGS['mcq'];

// ─── Section card ─────────────────────────────────────────────────────────────

const SectionCard = ({ section, index }) => {
  const [open, setOpen] = useState(true);
  const cfg = getFallbackConfig(section.section_type);
  const Icon = cfg.Icon;
  const questions = safeArr(section.answers);

  const renderQuestion = (q, qi) => {
    switch (section.section_type) {
      case 'coding':
        return <CodingQuestion key={q.question_id ?? qi} q={q} index={qi} />;
      case 'psychometric':
        return <PsychometricQuestion key={q.question_id ?? qi} q={q} index={qi} />;
      default:
        // mcq, subjective, or anything else
        return <NonCodingQuestion key={q.question_id ?? qi} q={q} index={qi} />;
    }
  };

  return (
    <div className={`border ${cfg.border} rounded-xl overflow-hidden mb-4 shadow-sm`}>
      <button
        onClick={() => setOpen((p) => !p)}
        className={`w-full flex items-center gap-3 px-5 py-3.5 ${cfg.bg} hover:brightness-95 transition-all text-left`}
      >
        <span
          className={`flex items-center justify-center w-7 h-7 rounded-full text-xs font-bold text-white flex-shrink-0 ${cfg.color}`}
        >
          {index + 1}
        </span>

        <Icon className={`w-4 h-4 ${cfg.textColor} flex-shrink-0`} />

        <div className="flex-1 min-w-0">
          <p className={`text-sm font-semibold ${cfg.textColor} truncate`}>
            {section.section_name}
          </p>
          <p className="text-[11px] text-gray-500 mt-0.5">
            {cfg.label}&nbsp;·&nbsp;
            {questions.length} answer{questions.length !== 1 ? 's' : ''}
          </p>
        </div>

        {open ? (
          <FaChevronUp className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
        ) : (
          <FaChevronDown className="w-3.5 h-3.5 text-gray-400 flex-shrink-0" />
        )}
      </button>

      {open && (
        <div>
          {questions.length > 0 ? (
            questions.map((q, qi) => renderQuestion(q, qi))
          ) : (
            <div className="px-5 py-8 text-center text-gray-400 text-sm">
              No answers recorded for this section.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ─── Main modal ───────────────────────────────────────────────────────────────

const StudentAnswersModal = ({ scheduleId, student }) => {
  const [loading, setLoading] = useState(true);
  const [apiData, setApiData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!scheduleId || !student?.id) return;

    let cancelled = false;

    setLoading(true);
    setError(null);
    setApiData(null);

    getStudentTempAnswers(scheduleId, student.id)
      .then((res) => {
        if (cancelled) return;

        if (!res?.success) {
          throw new Error(res?.message || 'API returned an error.');
        }

        setApiData(res.data);
        setLoading(false);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err?.message || 'Failed to load answer data.');
        setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [scheduleId, student?.id]);

  const sections = safeArr(apiData?.answers);

  return (
    <div className="w-full flex flex-col" style={{ minWidth: '80vw', minHeight: 0, width: "auto" }}>
      {/* ── Student header ── */}
      <div className="flex items-start gap-4 pb-5 mb-5 border-b border-gray-200">
        <div className="w-11 h-11 rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 flex items-center justify-center text-white font-bold text-base flex-shrink-0 shadow">
          {(student?.firstName?.[0] ?? '?').toUpperCase()}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="text-base font-bold text-gray-900 leading-tight">
            {student?.firstName} {student?.lastName}
          </h3>

          <p className="text-xs text-gray-500 mt-0.5 truncate">
            {student?.email}
          </p>

          <div className="flex flex-wrap gap-2 mt-2">
            <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-slate-50 text-slate-600 border border-slate-200 font-medium">
              Schedule #{scheduleId}
            </span>

            {apiData?.answer_source && (
              <span className="inline-flex items-center gap-1 text-[11px] px-2.5 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200 font-medium">
                Source: {apiData.answer_source.replace(/_/g, ' ')}
              </span>
            )}
          </div>
        </div>

        <FaClipboardList className="w-5 h-5 text-indigo-300 flex-shrink-0 mt-1" />
      </div>

      {/* ── Loading ── */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-20 gap-4">
          <BeatLoader size={10} color="#6366f1" />
          <p className="text-sm text-gray-500">Loading student answers…</p>
        </div>
      )}

      {/* ── Error ── */}
      {!loading && error && (
        <div className="flex flex-col items-center justify-center py-16 gap-3">
          <FaExclamationTriangle className="w-10 h-10 text-red-400" />
          <p className="text-sm font-semibold text-red-600">{error}</p>
          <p className="text-xs text-gray-400">Please try again or contact support.</p>
        </div>
      )}

      {/* ── Content ── */}
      {!loading && !error && apiData && (
        <>
          {sections.length > 0 ? (
            <div>
              <p className="text-xs font-semibold text-gray-400 uppercase tracking-widest mb-3">
                Student Answers
              </p>

              {sections.map((section, i) => (
                <SectionCard
                  key={`${section.section_name}-${i}`}
                  section={section}
                  index={i}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-16 gap-3 text-gray-400">
              <FaClipboardList className="w-10 h-10 opacity-30" />
              <p className="text-sm">No answers recorded for this student.</p>
            </div>
          )}
        </>
      )}

      {/* ── No data ── */}
      {!loading && !error && !apiData && (
        <div className="flex flex-col items-center justify-center py-16 gap-3 text-gray-400">
          <FaClipboardList className="w-10 h-10 opacity-30" />
          <p className="text-sm">No data returned from the API.</p>
        </div>
      )}
    </div>
  );
};

export default StudentAnswersModal;