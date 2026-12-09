// import React, { useState, useEffect } from 'react';
// import { useParams, useNavigate } from 'react-router-dom';
// import { v4 as uuidv4 } from 'uuid';
// import { motion, AnimatePresence } from 'framer-motion';
// import RootLayout from '../../../components/RootLayout';
// import InputField from '../../../components/InputField';
// import MultiSelectDropdown from '../../../components/MultiSelectDropdown';
// import { fetchInstitutes } from '../../../api/institute/instituteApi';
// import {
//   getAssessmentById,
//   createAssessmentQuestionsBank,
//   updateAssessment,
// } from '../../../api/assessment/assessmentApi';
// import { fetchRuleSetList } from '../../../api/question/questionApi';
// import { getExamTypeWeightages } from '../../../api/exam/examApi';
// import { useSelector } from 'react-redux';
// import { toast } from 'react-toastify';
// import QuestionPopup from '../../../components/QuestionPopup';
// import { VITE_BASE_URL } from '../../../config/configuration';
// import TextEditor from '../../../components/TextEditor';
// import CustomSelect from '../../../components/Select';
// import AutoSelectQuestions from '../../../components/AutoSelectQuestions';
// import CodingChallengesPopup from '../../../components/CodingChallengesPopup';
// import PsycometricQuestionPopup from '../../../components/PsycometricQuestionPopup';
// import { getAllSubscriptions } from '../../../api/subscriptions/subscriptionApi';
// import { FaTrash, FaChevronDown, FaChevronUp, FaCheckCircle, FaLayerGroup, FaListUl } from 'react-icons/fa';
// import Spinner from '../../../components/Spinner';

// const STYLES = `
//   .et-root * { box-sizing: border-box; }
//   .et-root { font-family: inherit; color: #0f1117; background: #f5f6fa; min-height: 100vh; }
//   .et-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
//   .et-back-btn { display: inline-flex; align-items: center; gap: 6px; padding: 8px 18px; background: #ffffff; border: 1.5px solid #e2e5ef; border-radius: 8px; font-size: 14px; font-weight: 500; color: #4a5063; cursor: pointer; transition: all 200ms cubic-bezier(.4,0,.2,1); font-family: inherit; }
//   .et-back-btn:hover { border-color: #2563eb; color: #2563eb; background: #eff4ff; }
//   .et-steps { display: flex; align-items: flex-start; background: #ffffff; border: 1.5px solid #e2e5ef; border-radius: 12px; padding: 6px; box-shadow: 0 1px 3px rgba(15,17,23,.06), 0 1px 2px rgba(15,17,23,.04); }
//   .et-step { display: flex; align-items: center; gap: 10px; padding: 10px 20px; border-radius: 8px; cursor: pointer; transition: all 200ms cubic-bezier(.4,0,.2,1); border: none; background: transparent; font-family: inherit; font-size: 14px; font-weight: 500; color: #9aa0b2; }
//   .et-step:hover { background: #f5f6fa; color: #4a5063; }
//   .et-step--active { background: #eff4ff !important; color: #2563eb !important; }
//   .et-step-num { width: 26px; height: 26px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: 700; background: #e2e5ef; color: #4a5063; transition: all 200ms cubic-bezier(.4,0,.2,1); flex-shrink: 0; }
//   .et-step--active .et-step-num { background: #2563eb; color: #fff; }
//   .et-step--done .et-step-num { background: #16a34a; color: #fff; }
//   .et-step-divider { width: 28px; height: 1.5px; background: #e2e5ef; margin-top: 22px; flex-shrink: 0; }
//   .et-progress-bar-wrap { height: 3px; background: #e2e5ef; border-radius: 4px; margin-bottom: 24px; overflow: hidden; }
//   .et-progress-bar { height: 100%; background: linear-gradient(90deg, #2563eb, #60a5fa); border-radius: 4px; transition: width 400ms ease; }
//   .et-card { background: #ffffff; border: 1.5px solid #e2e5ef; border-radius: 12px; box-shadow: 0 4px 16px rgba(15,17,23,.08), 0 2px 6px rgba(15,17,23,.05); padding: 32px; margin-top: 20px; }
//   .et-section-heading { font-size: 20px; font-weight: 700; color: #0f1117; margin: 0 0 4px 0; }
//   .et-section-sub { font-size: 14px; color: #9aa0b2; margin: 0 0 28px 0; }
//   .et-grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
//   .et-grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
//   @media (max-width: 768px) { .et-grid-2 { grid-template-columns: 1fr; } .et-grid-3 { grid-template-columns: 1fr; } }
//   .et-divider { height: 1px; background: #e2e5ef; margin: 24px 0; }
//   .et-radio-group-label { font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: .06em; color: #4a5063; margin-bottom: 10px; display: block; }
//   .et-radio-pills { display: flex; flex-wrap: wrap; gap: 8px; }
//   .et-radio-pill { display: flex; align-items: center; gap: 8px; padding: 8px 16px; border-radius: 40px; border: 1.5px solid #e2e5ef; cursor: pointer; font-size: 14px; font-weight: 500; color: #4a5063; transition: all 200ms cubic-bezier(.4,0,.2,1); background: #ffffff; user-select: none; font-family: inherit; }
//   .et-radio-pill input[type="radio"] { display: none; }
//   .et-radio-pill:hover { border-color: #2563eb; color: #2563eb; background: #eff4ff; }
//   .et-radio-pill--selected { border-color: #2563eb; background: #eff4ff; color: #2563eb; }
//   .et-radio-pill--selected::before { content: ''; width: 7px; height: 7px; border-radius: 50%; background: #2563eb; display: inline-block; flex-shrink: 0; }
//   .et-toggle-row { display: flex; align-items: center; gap: 12px; padding: 12px 16px; border-radius: 8px; border: 1.5px solid #e2e5ef; background: #f5f6fa; cursor: pointer; transition: all 200ms cubic-bezier(.4,0,.2,1); width: fit-content; user-select: none; }
//   .et-toggle-row:hover { border-color: #2563eb; background: #eff4ff; }
//   .et-toggle-row--active { border-color: #2563eb !important; background: #eff4ff !important; }
//   .et-toggle-row--active .et-toggle-label { color: #2563eb; }
//   .et-toggle-track { position: relative; width: 40px; height: 22px; flex-shrink: 0; border-radius: 40px; background: #e2e5ef; transition: background 200ms cubic-bezier(.4,0,.2,1); cursor: pointer; }
//   .et-toggle-track--on { background: #2563eb; }
//   .et-toggle-thumb { position: absolute; top: 3px; left: 3px; width: 16px; height: 16px; border-radius: 50%; background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.2); transition: left 200ms cubic-bezier(.4,0,.2,1); }
//   .et-toggle-track--on .et-toggle-thumb { left: 21px; }
//   .et-toggle-label { font-size: 14px; font-weight: 500; color: #4a5063; font-family: inherit; }
//   .et-section-block { background: #f5f6fa; border: 1.5px solid #e2e5ef; border-radius: 12px; padding: 24px; transition: box-shadow 200ms cubic-bezier(.4,0,.2,1); }
//   .et-section-block:hover { box-shadow: 0 4px 16px rgba(15,17,23,.08), 0 2px 6px rgba(15,17,23,.05); }
//   .et-section-block-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
//   .et-section-badge { font-size: 16px; font-weight: 700; color: #0f1117; display: flex; align-items: center; gap: 10px; }
//   .et-section-badge-num { width: 28px; height: 28px; border-radius: 50%; background: #2563eb; color: #fff; font-size: 13px; font-weight: 700; display: flex; align-items: center; justify-content: center; }
//   .et-remove-btn { display: inline-flex; align-items: center; gap: 6px; padding: 7px 14px; border-radius: 8px; border: 1.5px solid #fecaca; background: #fff5f5; color: #ef4444; font-size: 13px; font-weight: 500; cursor: pointer; transition: all 200ms cubic-bezier(.4,0,.2,1); font-family: inherit; }
//   .et-remove-btn:hover { background: #ef4444; color: #fff; border-color: #ef4444; }
//   .et-stat-row { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 8px; }
//   .et-stat-chip { display: flex; flex-direction: column; gap: 3px; padding: 12px 16px; background: #ffffff; border: 1.5px solid #e2e5ef; border-radius: 8px; min-width: 120px; }
//   .et-stat-chip-label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: .06em; color: #9aa0b2; }
//   .et-stat-chip-value { font-size: 22px; font-weight: 700; color: #0f1117; }
//   .et-stat-chip-input { border: none; outline: none; font-size: 22px; font-weight: 700; font-family: inherit; color: #0f1117; background: transparent; width: 100%; }
//   .et-choose-area { padding: 20px; border-radius: 8px; border: 1.5px dashed #e2e5ef; background: #ffffff; text-align: center; transition: all 200ms cubic-bezier(.4,0,.2,1); }
//   .et-choose-area:hover { border-color: #2563eb; background: #eff4ff; }
//   .et-choose-hint { display: inline-flex; align-items: center; gap: 8px; padding: 10px 20px; border-radius: 8px; background: #f5f6fa; border: 1.5px solid #e2e5ef; color: #9aa0b2; font-size: 14px; font-family: inherit; }
//   .et-primary-btn { display: inline-flex; align-items: center; gap: 8px; padding: 11px 28px; background: #2563eb; color: #fff; border: none; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; transition: all 200ms cubic-bezier(.4,0,.2,1); font-family: inherit; box-shadow: 0 2px 8px rgba(37,99,235,.3); }
//   .et-primary-btn:hover:not(:disabled) { background: #1d4ed8; box-shadow: 0 4px 16px rgba(37,99,235,.4); transform: translateY(-1px); }
//   .et-primary-btn:disabled { opacity: .55; cursor: not-allowed; transform: none; }
//   .et-outline-btn { display: inline-flex; align-items: center; gap: 8px; padding: 11px 24px; background: #ffffff; color: #2563eb; border: 1.5px solid #2563eb; border-radius: 8px; font-size: 14px; font-weight: 600; cursor: pointer; transition: all 200ms cubic-bezier(.4,0,.2,1); font-family: inherit; }
//   .et-outline-btn:hover { background: #eff4ff; }
//   .et-add-section-btn { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; padding: 14px; border: 1.5px dashed #2563eb; border-radius: 12px; background: #eff4ff; color: #2563eb; font-size: 14px; font-weight: 600; cursor: pointer; transition: all 200ms cubic-bezier(.4,0,.2,1); font-family: inherit; }
//   .et-add-section-btn:hover { background: #2563eb; color: #fff; border-style: solid; }
//   .et-footer-actions { display: flex; justify-content: flex-end; gap: 12px; padding-top: 24px; border-top: 1.5px solid #e2e5ef; margin-top: 28px; }
//   .et-instruction-wrap { border: 1.5px solid #e2e5ef; border-radius: 12px; overflow: hidden; }
//   .et-instruction-header { padding: 14px 20px; background: #f5f6fa; border-bottom: 1.5px solid #e2e5ef; font-size: 12px; font-weight: 600; text-transform: uppercase; letter-spacing: .06em; color: #4a5063; }
//   .et-instruction-body { padding: 20px; background: #ffffff; }
//   @keyframes et-spin { to { transform: rotate(360deg); } }

//   /* ── Rule-based picker styles (from CreateTest, adapted to et- prefix) ── */
//   .et-rule-list { display: flex; flex-direction: column; gap: 10px; }
//   .et-rule-row { border: 1.5px solid #e2e5ef; border-radius: 8px; background: #ffffff; overflow: hidden; transition: border-color 200ms cubic-bezier(.4,0,.2,1), box-shadow 200ms cubic-bezier(.4,0,.2,1); }
//   .et-rule-row:hover { box-shadow: 0 1px 3px rgba(15,17,23,.06), 0 1px 2px rgba(15,17,23,.04); }
//   .et-rule-row--selected { border-color: #2563eb; box-shadow: 0 0 0 3px #eff4ff; }
//   .et-rule-row--original { border-color: #d97706; }
//   .et-rule-row--original.et-rule-row--selected { border-color: #2563eb; box-shadow: 0 0 0 3px #eff4ff, inset 0 0 0 1.5px #d97706; }
//   .et-rule-row-main { display: flex; align-items: center; gap: 14px; padding: 14px 16px; cursor: pointer; user-select: none; }
//   .et-rule-original-badge { display: inline-flex; align-items: center; gap: 5px; font-size: 11px; font-weight: 700; padding: 3px 10px; border-radius: 20px; background: #fffbeb; color: #b45309; border: 1px solid #fde68a; flex-shrink: 0; white-space: nowrap; }
//   .et-rule-radio-dot { width: 20px; height: 20px; border-radius: 50%; flex-shrink: 0; border: 2px solid #e2e5ef; display: flex; align-items: center; justify-content: center; transition: all 200ms cubic-bezier(.4,0,.2,1); }
//   .et-rule-radio-dot--on { border-color: #2563eb; background: #2563eb; }
//   .et-rule-row-icon { width: 34px; height: 34px; border-radius: 8px; flex-shrink: 0; background: #eff4ff; color: #2563eb; display: flex; align-items: center; justify-content: center; }
//   .et-rule-row-title { font-size: 14px; font-weight: 600; color: #0f1117; }
//   .et-rule-row-meta { font-size: 12px; color: #9aa0b2; margin-top: 2px; }
//   .et-rule-row-spacer { flex: 1; }
//   .et-rule-expand-btn { display: flex; align-items: center; justify-content: center; width: 30px; height: 30px; border-radius: 50%; border: none; background: transparent; color: #9aa0b2; cursor: pointer; transition: all 200ms cubic-bezier(.4,0,.2,1); flex-shrink: 0; }
//   .et-rule-expand-btn:hover { background: #f5f6fa; color: #0f1117; }
//   .et-rule-row-details { padding: 0 16px 16px 64px; border-top: 1px solid #e2e5ef; margin-top: 0px; }
//   .et-rule-subrow { display: flex; align-items: center; justify-content: space-between; gap: 10px; padding: 8px 0; font-size: 13px; color: #4a5063; border-bottom: 1px dashed #e2e5ef; }
//   .et-rule-subrow:last-child { border-bottom: none; }
//   .et-rule-subrow-badge { font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 20px; background: #eff4ff; color: #2563eb; flex-shrink: 0; }
//   .et-rule-pagination { display: flex; align-items: center; justify-content: center; gap: 10px; margin-top: 16px; }
//   .et-rule-page-btn { padding: 6px 14px; border-radius: 8px; border: 1.5px solid #e2e5ef; background: #ffffff; font-size: 13px; font-weight: 500; color: #4a5063; cursor: pointer; transition: all 200ms cubic-bezier(.4,0,.2,1); font-family: inherit; }
//   .et-rule-page-btn:hover:not(:disabled) { border-color: #2563eb; color: #2563eb; }
//   .et-rule-page-btn:disabled { opacity: .4; cursor: not-allowed; }
//   .et-rule-page-label { font-size: 13px; color: #9aa0b2; }
//   .et-rule-summary-banner { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; padding: 14px 16px; border-radius: 8px; background: #eff4ff; border: 1.5px solid #e2e5ef; margin-bottom: 16px; }
//   .et-rule-summary-item { font-size: 13px; color: #4a5063; }
//   .et-rule-summary-item b { color: #0f1117; }
// `;

// function StyleInject() {
//   useEffect(() => {
//     if (document.getElementById('et-styles')) return;
//     const tag = document.createElement('style');
//     tag.id = 'et-styles';
//     tag.textContent = STYLES;
//     document.head.appendChild(tag);
//   }, []);
//   return null;
// }

// function RadioPill({ label, name, value, checked, onChange }) {
//   return (
//     <label className={`et-radio-pill${checked ? ' et-radio-pill--selected' : ''}`}>
//       <input type="radio" name={name} value={value} checked={checked} onChange={onChange} />
//       {label}
//     </label>
//   );
// }

// function Toggle({ checked, onChange }) {
//   return (
//     <div
//       className={`et-toggle-track${checked ? ' et-toggle-track--on' : ''}`}
//       onClick={onChange}
//       role="switch"
//       aria-checked={checked}
//     >
//       <div className="et-toggle-thumb" />
//     </div>
//   );
// }

// /*
//  * ── Rule Set Row ───────────────────────────────────────────────
//  * Same concept as CreateTest.jsx — collapsed by default, expandable
//  * via framer-motion to reveal individual leaf-level rules.
//  * The UUID (set_uuid) is never rendered to the user — only used
//  * internally when selecting.
//  */
// function RuleSetRow({ ruleSet, isSelected, isOriginal, onSelect }) {
//   const [expanded, setExpanded] = useState(false);

//   const totalQuestionsToSelect =
//     ruleSet.total_questions_to_select ??
//     ruleSet.total_question_count ??
//     (Array.isArray(ruleSet.rules)
//       ? ruleSet.rules.reduce((sum, r) => sum + Number(r.question_count || 0), 0)
//       : 0);

//   return (
//     <div
//       className={[
//         'et-rule-row',
//         isSelected ? 'et-rule-row--selected' : '',
//         isOriginal ? 'et-rule-row--original' : '',
//       ].join(' ').trim()}
//     >
//       <div className="et-rule-row-main" onClick={() => onSelect(ruleSet)}>
//         <div className={`et-rule-radio-dot${isSelected ? ' et-rule-radio-dot--on' : ''}`} />
//         <div className="et-rule-row-icon">
//           <FaLayerGroup size={15} />
//         </div>
//         <div>
//           <div className="et-rule-row-title">{ruleSet.set_name || 'Untitled Rule Set'}</div>
//           <div className="et-rule-row-meta">
//             {(ruleSet.rules?.length || ruleSet.total_rules || 0)} rule(s) &middot; {totalQuestionsToSelect} question(s) required
//             {ruleSet.institute_name ? <> &middot; {ruleSet.institute_name}</> : null}
//           </div>
//         </div>
//         <div className="et-rule-row-spacer" />
//         {isOriginal && (
//           <span className="et-rule-original-badge" title="This rule set is currently assigned to this test">
//             Currently Assigned
//           </span>
//         )}
//         {isSelected && <FaCheckCircle color="#16a34a" size={16} style={{ marginRight: 6 }} />}
//         <button
//           type="button"
//           className="et-rule-expand-btn"
//           onClick={(e) => { e.stopPropagation(); setExpanded((p) => !p); }}
//           title={expanded ? 'Hide details' : 'Show details'}
//         >
//           {expanded ? <FaChevronUp size={12} /> : <FaChevronDown size={12} />}
//         </button>
//       </div>

//       <AnimatePresence initial={false}>
//         {expanded && (
//           <motion.div
//             key="details"
//             initial={{ height: 0, opacity: 0 }}
//             animate={{ height: 'auto', opacity: 1 }}
//             exit={{ height: 0, opacity: 0 }}
//             transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
//             style={{ overflow: 'hidden' }}
//           >
//             <div className="et-rule-row-details">
//               {(ruleSet.rules || []).map((rule) => (
//                 <div className="et-rule-subrow" key={rule.id}>
//                   <span>
//                     {rule.hierarchy
//                       ? [rule.hierarchy.level1, rule.hierarchy.level2, rule.hierarchy.level3, rule.hierarchy.level4]
//                         .filter(Boolean)
//                         .join(' \u2192 ')
//                       : rule.leaf_level_name || `Leaf level ${rule.leaf_level}`}
//                     {rule.difficulty_name ? ` (${rule.difficulty_name})` : ''}
//                   </span>
//                   <span className="et-rule-subrow-badge">{rule.question_count || 0} q</span>
//                 </div>
//               ))}
//               {(!ruleSet.rules || ruleSet.rules.length === 0) && (
//                 <div className="et-rule-subrow"><span>No sub-rules found in this set.</span></div>
//               )}
//             </div>
//           </motion.div>
//         )}
//       </AnimatePresence>
//     </div>
//   );
// }

// const TABS = [
//   { key: 'basic', label: 'Exam Information' },
//   { key: 'questions', label: 'Choose Questions' },
//   { key: 'instruction', label: 'Instructions' },
// ];

// export default function EditTest() {
//   const { id } = useParams();
//   const navigate = useNavigate();
//   const { userData } = useSelector((state) => state.auth);

//   const [pageLoading, setPageLoading] = useState(true);
//   const [isLoading, setIsLoading] = useState(false);
//   const [showPopup, setShowPopup] = useState(false);
//   const [popupData, setPopupData] = useState({});
//   const [activeTab, setActiveTab] = useState('basic');
//   const [institutes, setInstitutes] = useState([]);
//   const [level1Options, setLevel1Options] = useState([]);
//   const [examTypeWeightages, setExamTypeWeightages] = useState([]);

//   const [formData, setFormData] = useState({
//     test_id: id,
//     assessmentType: 'single',
//     end_date: '',
//     start_date: '',
//     institute_id: '',
//     isActive: true,
//     test_name: '',
//     result_display_type: '',
//     shuffle_rule: '',
//     status: 1,
//     assessment_information: '',
//     sections: [],
//     is_mock_test: false,
//     exam_type_weightage_id: null,
//   });

//   const [showAutoSelectionSection, setShowAutoSelectionSection] = useState([]);
//   const [challengeQuestionsShow, setChallengeQuestionsShow] = useState(false);
//   const [challengePopupSectionIndex, setChallengePopupSectionIndex] = useState(null);
//   const [psycometricQuestionPopupOpen, setPsycometricQuestionPopupOpen] = useState(false);
//   const [psycometricPopupSectionIndex, setPsycometricPopupSectionIndex] = useState(null);

//   const [shuffleType, setShuffleType] = useState('No shuffle');
//   const [subscriptionsList, setSubscriptionsList] = useState([]);

//   // ── RULE-BASED STATE ──────────────────────────────────────────────────────
//   // isRuleBased mirrors CreateTest's flag. manualSectionsBackup preserves the
//   // manual/automatic/upload sections array so that toggling rule-based ON and
//   // then OFF again restores exactly what was there before (including the
//   // originally-fetched manual questions from the API), rather than resetting
//   // to a blank template.
//   const [isRuleBased, setIsRuleBased] = useState(false);
//   const [selectedRuleSet, setSelectedRuleSet] = useState(null); // full rule set object (or a stub with just set_uuid until list loads)
//   const [ruleSetList, setRuleSetList] = useState([]);
//   const [ruleSetLoading, setRuleSetLoading] = useState(false);
//   const [ruleSetPage, setRuleSetPage] = useState(1);
//   const [ruleSetPagination, setRuleSetPagination] = useState({
//     current_page: 1,
//     per_page: 10,
//     total_items: 0,
//     total_pages: 1,
//     has_next_page: false,
//     has_previous_page: false,
//   });
//   const [manualSectionsBackup, setManualSectionsBackup] = useState(null);
//   const [ruleBasedSectionState, setRuleBasedSectionState] = useState(null);
//   // Guards against clobbering a rule set the user just picked when the
//   // paginated list call resolves after selection (e.g. slow network).
//   const [existingRuleUuid, setExistingRuleUuid] = useState(null);
//   // Permanent record of whichever rule set uuid the test was already using
//   // when it was fetched from the API. Unlike existingRuleUuid (which clears
//   // once hydration resolves), this never changes for the lifetime of the
//   // page, so the "Currently Assigned" badge keeps pointing at the right row
//   // even after the user picks a different rule set in this session.
//   const [originalRuleUuid, setOriginalRuleUuid] = useState(null);

//   const sectionTypes = [
//     { id: 1, label: 'Coding', value: 'coding' },
//     { id: 2, label: 'Non-Coding', value: 'non-coding' },
//     { id: 3, label: 'Psychometric Questions', value: 'psycometric' },
//   ];

//   const getRuleBasedSectionTemplate = (overrides = {}) => ({
//     id: uuidv4(),
//     section_name: 'Aptitude (Rule Based)',
//     section_type: 'non-coding',
//     question_selection_rule: 'rule_based',
//     level1: null,
//     level2: null,
//     total_question_no: null,
//     total_marks: '',
//     duration: '',
//     questions: [],
//     question_type: [],
//     selectedTypes: [],
//     total_marks_auto: '',
//     level1Options: [],
//     level2Options: [],
//     level1Loading: false,
//     ...overrides,
//   });

//   const getMockWeightageId = (list = examTypeWeightages) => {
//     const mockRow = list.find((item) => String(item.exam_type || '').toLowerCase() === 'mock_test');
//     return mockRow?.id ?? null;
//   };

//   const isMockWeightageId = (value, list = examTypeWeightages) => {
//     if (value === null || value === undefined || value === '') return false;
//     const row = list.find((item) => Number(item.id) === Number(value));
//     return String(row?.exam_type || '').toLowerCase() === 'mock_test';
//   };

//   const buildWeightageOptions = () => [
//     { id: 'NO_WEIGHTAGE', name: 'No Weightage' },
//     ...examTypeWeightages.map((item) => ({
//       id: item.id,
//       name: `${item.exam_type_label || item.exam_type} (${item.weightage}%)`,
//       raw: item,
//     })),
//   ];

//   const handleWeightageChange = (value) => {
//     const selected = Array.isArray(value) ? value[0] : value;
//     const normalizedValue =
//       selected === undefined || selected === null || selected === '' || selected === 'NO_WEIGHTAGE'
//         ? null
//         : Number(selected);

//     setFormData((prev) => ({
//       ...prev,
//       exam_type_weightage_id: normalizedValue,
//       is_mock_test: isMockWeightageId(normalizedValue),
//     }));
//   };

//   const handleMockToggle = () => {
//     setFormData((prev) => {
//       const nextMock = !prev.is_mock_test;
//       const mockWeightageId = getMockWeightageId();

//       return {
//         ...prev,
//         is_mock_test: nextMock,
//         exam_type_weightage_id: nextMock ? mockWeightageId : null,
//       };
//     });
//   };

//   useEffect(() => {
//     (async () => {
//       await fetchInstitutesData();
//       const weightageList = await fetchExamTypeWeightageList();
//       await fetchAssessmentAndLevels(weightageList);
//       await fetchSubscriptionsList();
//     })();
//     // eslint-disable-next-line
//   }, [id]);

//   // ── Rule set list loading (only when rule-based is on) ──────────────────
//   // Institute id is sent explicitly, exactly like CreateTest, so the list is
//   // scoped correctly. Runs whenever rule-based mode is on, the page changes,
//   // or the institute changes (institute can be edited on the basic tab).
//   useEffect(() => {
//     if (!isRuleBased) return;
//     (async function loadRuleSets() {
//       setRuleSetLoading(true);
//       try {
//         const resp = await fetchRuleSetList({
//           page: ruleSetPage,
//           institute_id: formData.institute_id || undefined,
//         });
//         const rows = Array.isArray(resp?.data) ? resp.data : [];
//         setRuleSetList(rows);
//         if (resp?.pagination) {
//           setRuleSetPagination(resp.pagination);
//         }

//         // If we're still holding a stub (only set_uuid, from the fetched
//         // assessment) for the currently selected rule set, hydrate it with
//         // the full row from the list now that it's available.
//         if (existingRuleUuid) {
//           const match = rows.find((r) => r.set_uuid === existingRuleUuid);
//           if (match) {
//             setSelectedRuleSet(match);
//             setExistingRuleUuid(null);
//           }
//         }
//       } catch (err) {
//         toast.error('Failed to fetch question selection rule sets.');
//         setRuleSetList([]);
//       } finally {
//         setRuleSetLoading(false);
//       }
//     })();
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [isRuleBased, ruleSetPage, formData.institute_id]);

//   function checkSelectedInstitutePersonalSubOrNot() {
//     const targetInstitute = institutes.find(
//       (i) => i.id === parseInt(formData.institute_id)
//     );
//     return !!targetInstitute?.is_personal_subscription;
//   }

//   const fetchInstitutesData = async () => {
//     try {
//       const { data } = await fetchInstitutes();
//       const options = data?.rows?.map((i) => ({
//         id: i.child_institute_id,
//         name: i.name,
//         is_personal_subscription: i.is_personal_subscription,
//       })) || [];
//       setInstitutes([{ id: 0, name: 'Global', is_personal_subscription: false }, ...options]);
//     } catch {
//       toast.error('Failed to fetch institutes');
//     }
//   };

//   const fetchExamTypeWeightageList = async () => {
//     try {
//       const response = await getExamTypeWeightages();
//       const list = Array.isArray(response?.data) ? response.data : [];
//       setExamTypeWeightages(list);
//       return list;
//     } catch (err) {
//       toast.error('Failed to fetch exam type weightages');
//       setExamTypeWeightages([]);
//       return [];
//     }
//   };

//   const fetchAssessmentAndLevels = async (weightageList = []) => {
//     setPageLoading(true);
//     const token = localStorage.getItem('access_token');

//     try {
//       const levelResp = await fetch(`${VITE_BASE_URL}/child-institutes/all-levels`, {
//         headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
//       });

//       const levelData = await levelResp.json();
//       const l1Opts = Array.isArray(levelData?.data?.tree)
//         ? levelData.data.tree.map((node) => ({
//           id: node.id || Date.now() + Math.random(),
//           name: node.name || '',
//         }))
//         : [];

//       setLevel1Options(l1Opts);

//       const { data } = await getAssessmentById(id);
//       const assessmentData = data[0];

//       if (!assessmentData) {
//         toast.error('No assessment data found');
//         setPageLoading(false);
//         return;
//       }

//       setShuffleType(assessmentData.shuffle_rule);

//       const existingWeightageId =
//         assessmentData.exam_type_weightage_id === undefined ||
//           assessmentData.exam_type_weightage_id === null ||
//           assessmentData.exam_type_weightage_id === ''
//           ? null
//           : Number(assessmentData.exam_type_weightage_id);

//       const mockFromWeightage = isMockWeightageId(existingWeightageId, weightageList);

//       let hydratedFormData = {
//         test_id: assessmentData.test_id,
//         assessmentType: assessmentData.assessmentType || 'single',
//         end_date: new Date(assessmentData.end_date).toISOString().slice(0, 16),
//         start_date: new Date(assessmentData.start_date).toISOString().slice(0, 16),
//         institute_id: assessmentData.institute_id,
//         isActive: assessmentData.isActive,
//         test_name: assessmentData.name,
//         result_display_type: assessmentData.result_rule,
//         shuffle_rule: assessmentData.shuffle_rule,
//         status: assessmentData.status,
//         assessment_information: assessmentData.assessment_information || '',
//         subscription_id: assessmentData?.subscription?.id ? [assessmentData.subscription.id] : [],
//         is_mock_test: mockFromWeightage || !!assessmentData.is_mock_test,
//         exam_type_weightage_id: existingWeightageId,
//       };

//       // ── Detect rule-based assessment ────────────────────────────────────
//       const isRuleBasedTest = !!(
//         assessmentData.is_rule_based ||
//         assessmentData.question_selection_rule === 'automated' ||
//         assessmentData.question_selection_rule === 'rule_based' ||
//         assessmentData.question_selection_rule_uuid
//       );

//       let updatedSections = [];

//       // Non-rule-based path: hydrate sections exactly as before, from
//       // test_question_bank. This runs even for rule-based tests too, in case
//       // test_question_bank happens to be populated (backward safety), but
//       // for rule-based tests it will typically be an empty array as shown in
//       // the sample response.
//       for (const questionBank of assessmentData.test_question_bank || []) {
//         for (const sectionParam of questionBank.test_questions) {
//           let totalQuestionCount = 0;

//           if (sectionParam.questions && Array.isArray(sectionParam.questions)) {
//             sectionParam.questions.forEach((q) => {
//               if (q.type === 'grouped' && q.child_questions && q.child_questions.length > 0) {
//                 totalQuestionCount += q.child_questions.length;
//               } else {
//                 totalQuestionCount += 1;
//               }
//             });
//           }

//           updatedSections.push({
//             uuid: sectionParam.uuid,
//             section_name: sectionParam.section_name || '',
//             section_type: sectionParam.section_type || '',
//             question_selection_rule: sectionParam.selection_type || 'manual',
//             level1: sectionParam.level1 || '',
//             level2: sectionParam.level2 || '',
//             total_question_no: totalQuestionCount,
//             total_marks: sectionParam.marks || 0,
//             duration: sectionParam.duration || '',
//             questions: sectionParam.questions || [],
//             question_type: sectionParam.question_type || [],
//             selectedTypes: sectionParam.selectedTypes || [],
//             total_marks_auto: sectionParam.total_marks_auto || '',
//             level1Options: l1Opts,
//             level2Options: [],
//             level1Loading: false,
//           });
//         }
//       }

//       const hydratedSectionsWithL2 = await Promise.all(
//         updatedSections.map(async (sec) => {
//           if (sec.section_type === 'non-coding' && sec.level1) {
//             try {
//               const l2Resp = await fetch(`${VITE_BASE_URL}/child-institutes/get-level?level_id=${sec.level1}`, {
//                 method: 'GET',
//                 headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
//               });

//               const l2Data = await l2Resp.json();
//               const formatted = l2Data?.data?.[0]?.sublevels?.map((l) => ({
//                 id: l.id,
//                 name: l.name,
//               })) || [];

//               return { ...sec, level2Options: formatted, level1Loading: false };
//             } catch {
//               return { ...sec, level2Options: [], level1Loading: false };
//             }
//           }

//           return { ...sec, level2Options: [], level1Loading: false };
//         })
//       );

//       if (isRuleBasedTest) {
//         // ── Rule-based hydration ──────────────────────────────────────────
//         // No question bank exists — instead of populating `sections` from
//         // test_question_bank (which will be empty), build a single
//         // rule-based section stub using duration/marks already known from
//         // the assessment payload if present, and hold the rule set UUID so
//         // it can be resolved to a full row once the rule set list loads.
//         const summary = assessmentData.question_selection_rule_summary || {};
//         const ruleUuid = assessmentData.question_selection_rule_uuid || null;

//         const totalMarksFromSummary =
//           summary.total_marks ??
//           summary.total_question_count ??
//           (Array.isArray(assessmentData.question_selection_rule_details)
//             ? assessmentData.question_selection_rule_details.reduce(
//               (sum, r) => sum + Number(r.question_count || 0),
//               0
//             )
//             : 0);

//         const ruleSection = getRuleBasedSectionTemplate({
//           total_marks: totalMarksFromSummary || '',
//           duration: assessmentData.duration || '',
//         });

//         setIsRuleBased(true);
//         setRuleBasedSectionState(ruleSection);
//         // Keep manual sections backup empty (nothing manual was ever set for
//         // a rule-based test) so toggling to manual mode later starts fresh,
//         // unless test_question_bank did contain rows (edge case handled by
//         // hydratedSectionsWithL2 above still being available if needed).
//         setManualSectionsBackup(
//           hydratedSectionsWithL2.length > 0 ? hydratedSectionsWithL2 : null
//         );

//         if (ruleUuid) {
//           // Stub selection immediately so the summary banner and duration
//           // are usable before the rule set list finishes loading; gets
//           // replaced with the full row once fetchRuleSetList resolves.
//           setSelectedRuleSet({
//             set_uuid: ruleUuid,
//             set_name: summary.set_name || 'Loading rule set…',
//             total_questions_to_select: summary.total_question_count,
//             total_question_count: summary.total_question_count,
//             rules: [],
//           });
//           setExistingRuleUuid(ruleUuid);
//           setOriginalRuleUuid(ruleUuid);
//         }

//         hydratedFormData.sections = [ruleSection];
//       } else {
//         setIsRuleBased(false);
//         setManualSectionsBackup(hydratedSectionsWithL2);
//         hydratedFormData.sections = hydratedSectionsWithL2;
//       }

//       setFormData(hydratedFormData);
//     } catch {
//       toast.error('Failed to fetch test or levels');
//     } finally {
//       setPageLoading(false);
//     }
//   };

//   const fetchSubscriptionsList = async () => {
//     try {
//       const subs = await getAllSubscriptions();
//       setSubscriptionsList((subs.data || []).map((s) => ({ id: s.id, name: s.name })));
//     } catch (err) {
//       toast.error('Failed to fetch subscriptions');
//     }
//   };

//   const handleLevel1Select = async (index, selectedLevel1) => {
//     setFormData((prev) => {
//       const updatedSections = [...prev.sections];
//       updatedSections[index] = {
//         ...updatedSections[index],
//         level1: selectedLevel1,
//         level2: '',
//         level2Options: [],
//         level1Loading: true,
//       };
//       return { ...prev, sections: updatedSections };
//     });

//     try {
//       const token = localStorage.getItem('access_token');
//       const l2Resp = await fetch(`${VITE_BASE_URL}/child-institutes/get-level?level_id=${selectedLevel1}`, {
//         method: 'GET',
//         headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
//       });

//       const l2Data = await l2Resp.json();
//       const options = l2Data?.data?.[0]?.sublevels?.map((l) => ({
//         id: l.id,
//         name: l.name,
//       })) || [];

//       setFormData((prev) => {
//         const updatedSections = [...prev.sections];
//         updatedSections[index] = {
//           ...updatedSections[index],
//           level1: selectedLevel1,
//           level2: '',
//           level2Options: options,
//           level1Loading: false,
//         };
//         return { ...prev, sections: updatedSections };
//       });
//     } catch {
//       setFormData((prev) => {
//         const updatedSections = [...prev.sections];
//         updatedSections[index] = { ...updatedSections[index], level1Loading: false };
//         return { ...prev, sections: updatedSections };
//       });
//     }
//   };

//   const handleLevel2Select = (index, selectedLevel2) => {
//     setFormData((prev) => {
//       const updatedSections = [...prev.sections];
//       updatedSections[index] = { ...updatedSections[index], level2: selectedLevel2 };
//       return { ...prev, sections: updatedSections };
//     });
//   };

//   const handleSectionChange = (index, key, value) => {
//     if (index === -1) {
//       setFormData((prev) => ({ ...prev, [key]: value }));
//     } else {
//       setFormData((prev) => {
//         const updatedSections = [...(prev.sections || [])];
//         updatedSections[index] = { ...updatedSections[index], [key]: value };
//         return { ...prev, sections: updatedSections };
//       });
//     }
//   };

//   // ── Rule-based section change (single-section, id-less array of length 1) ─
//   const handleRuleSectionChange = (key, value) => {
//     setFormData((prev) => {
//       const updatedSections = [...prev.sections];
//       updatedSections[0] = { ...updatedSections[0], [key]: value };
//       return { ...prev, sections: updatedSections };
//     });
//     setRuleBasedSectionState((prev) => (prev ? { ...prev, [key]: value } : prev));
//   };

//   const addNewSection = () => {
//     setFormData((prev) => ({
//       ...prev,
//       sections: [
//         ...prev.sections,
//         {
//           section_name: '',
//           section_type: '',
//           question_selection_rule: 'manual',
//           level1: '',
//           level2: '',
//           total_question_no: '',
//           total_marks: '',
//           duration: '',
//           questions: [],
//           question_type: [],
//           selectedTypes: [],
//           total_marks_auto: '',
//           level1Options,
//           level2Options: [],
//           level1Loading: false,
//         },
//       ],
//     }));
//   };

//   const removeSection = (index) => {
//     if (formData.sections.length <= 1) {
//       toast.error('At least one section is required.');
//       return;
//     }

//     setFormData((prev) => ({
//       ...prev,
//       sections: prev.sections.filter((_, i) => i !== index),
//     }));
//   };

//   const handelClose = (result, type) => {
//     setShowPopup(false);
//     setChallengeQuestionsShow(false);
//     setPsycometricQuestionPopupOpen(false);

//     if (!result) return;

//     setFormData((prev) => {
//       const updatedSections = [...prev.sections];
//       const sectionIndex = result.sectionIndex;

//       if (type === 'psycometric') {
//         updatedSections[sectionIndex] = {
//           ...updatedSections[sectionIndex],
//           questions: result.questions,
//           total_marks: result.questions.length * 5,
//           total_question_no: result.questions.length,
//         };
//       } else if (type === 'coding') {
//         updatedSections[sectionIndex] = {
//           ...updatedSections[sectionIndex],
//           questions: result.questions,
//           total_marks: result.marks,
//           total_question_no: result.total_questions,
//         };
//       } else {
//         updatedSections[sectionIndex] = {
//           ...updatedSections[sectionIndex],
//           questions: result.questions,
//           total_marks: result.marks,
//           total_question_no: result.total_questions,
//           level3: result.level3,
//           level4: result.level4,
//         };
//       }

//       return { ...prev, sections: updatedSections };
//     });
//   };

//   const handleAutomaticQuestionData = (index, data) => {
//     setFormData((prev) => {
//       const updatedSections = [...prev.sections];
//       updatedSections[index] = { ...updatedSections[index], ...data };
//       return { ...prev, sections: updatedSections };
//     });
//   };

//   const handleChooseQueston = (index) => {
//     const payload = generatePayload();
//     setPopupData({
//       ...payload,
//       sectionIndex: index,
//       questions: payload.sections?.[index]?.questions || [],
//     });

//     const rule = payload.sections[index].question_selection_rule;

//     if (rule === 'manual') {
//       setShowAutoSelectionSection((prev) => prev.filter((i) => i !== index));
//       setShowPopup(true);
//     } else {
//       setShowAutoSelectionSection((prev) =>
//         prev.includes(index) ? prev : [...prev, index]
//       );
//       setShowPopup(false);
//     }
//   };

//   function handleChallengeQuestionsShow(index) {
//     setChallengePopupSectionIndex(index);
//     setChallengeQuestionsShow(true);
//   }

//   function handlePsycometricQuestionsShow(index) {
//     setPsycometricPopupSectionIndex(index);
//     setPsycometricQuestionPopupOpen(true);
//   }

//   // ── Rule-based: toggle handler ────────────────────────────────────────────
//   // Turning rule-based ON: back up current sections (manual/automatic/upload)
//   // so they survive a later toggle-off, then swap in a single rule-based
//   // section template (or a previously-built rule-based section if one exists
//   // from having toggled on before in this same edit session).
//   //
//   // Turning rule-based OFF: restore the manual sections backup exactly as
//   // they were — including the sections fetched from the API originally —
//   // rather than resetting to a blank template. If there was never a manual
//   // backup (e.g. this assessment was rule-based from the API and the user
//   // never had manual sections), fall back to one blank manual section.
//   const handleRuleBasedToggle = () => {
//     setIsRuleBased((prevIsRuleBased) => {
//       const next = !prevIsRuleBased;

//       if (next) {
//         // Save whatever is currently in formData.sections (manual/automatic/
//         // upload) before overwriting it, so it can be restored later.
//         setManualSectionsBackup(formData.sections);

//         const ruleSection = ruleBasedSectionState || getRuleBasedSectionTemplate();
//         setRuleBasedSectionState(ruleSection);

//         setFormData((f) => ({
//           ...f,
//           sections: [ruleSection],
//         }));
//       } else {
//         // Save the rule-based section (in case user flips back to rule-based
//         // again within the same session) before restoring manual sections.
//         setRuleBasedSectionState(formData.sections[0] || ruleBasedSectionState);

//         const restored =
//           manualSectionsBackup && manualSectionsBackup.length > 0
//             ? manualSectionsBackup
//             : [
//               {
//                 section_name: '',
//                 section_type: '',
//                 question_selection_rule: 'manual',
//                 level1: '',
//                 level2: '',
//                 total_question_no: '',
//                 total_marks: '',
//                 duration: '',
//                 questions: [],
//                 question_type: [],
//                 selectedTypes: [],
//                 total_marks_auto: '',
//                 level1Options,
//                 level2Options: [],
//                 level1Loading: false,
//               },
//             ];

//         setFormData((f) => ({
//           ...f,
//           sections: restored,
//         }));
//       }

//       return next;
//     });
//   };

//   // ── Rule-based: select a rule set row ─────────────────────────────────────
//   // Same 1-mark-per-question assumption as CreateTest: total marks == total
//   // questions needed across the selected set's rule rows.
//   const handleSelectRuleSet = (ruleSet) => {
//     setSelectedRuleSet(ruleSet);
//     setExistingRuleUuid(null);

//     const totalQuestionsNeeded =
//       ruleSet.total_questions_to_select ??
//       ruleSet.total_question_count ??
//       (Array.isArray(ruleSet.rules)
//         ? ruleSet.rules.reduce((sum, r) => sum + Number(r.question_count || 0), 0)
//         : 0);

//     const totalMarks = totalQuestionsNeeded;

//     setFormData((prev) => {
//       const updatedSections = [...prev.sections];
//       updatedSections[0] = {
//         ...updatedSections[0],
//         level1: null,
//         level2: null,
//         level1Options: [],
//         level2Options: [],
//         question_selection_rule: 'rule_based',
//         total_question_no: null,
//         total_marks: totalMarks,
//         questions: [],
//       };
//       return { ...prev, sections: updatedSections };
//     });

//     setRuleBasedSectionState((prev) =>
//       prev
//         ? { ...prev, total_marks: totalMarks, total_question_no: null, questions: [] }
//         : prev
//     );
//   };

//   const generatePayload = () => ({
//     institute_id: formData.institute_id,
//     assessmentType: formData.sections.length > 1 ? 'multiple' : 'single',
//     test_name: formData.test_name,
//     question_bank_id: formData.question_bank_id || '',
//     question_selection_rule: formData.question_selection_rule || '',
//     result_display_type: formData.result_display_type || '',
//     start_date: formData.start_date,
//     end_date: formData.end_date,
//     test_creater_id: userData?.user_id,
//     assessment_information: formData.assessment_information || '',
//     questions: formData.questions || [],
//     sections: formData.sections,
//     shuffle_rule: shuffleType,
//     subscription_id: formData.subscription_id,
//     is_mock_test: formData.is_mock_test || false,
//     exam_type_weightage_id:
//       formData.exam_type_weightage_id === undefined ||
//         formData.exam_type_weightage_id === null ||
//         formData.exam_type_weightage_id === ''
//         ? null
//         : Number(formData.exam_type_weightage_id),
//   });

//   const handleSubmit = async (e) => {
//     e.preventDefault();

//     // ── Rule-based path: skip question bank creation entirely, go straight
//     // to testUpdateApiCall(null) with the rule set UUID, mirroring CreateTest.
//     if (isRuleBased) {
//       if (!selectedRuleSet) {
//         toast.error('Please select a question selection rule set.');
//         setActiveTab('questions');
//         return;
//       }
//       const section = formData.sections[0];
//       if (!section?.duration) {
//         toast.error('Please provide a duration for the section.');
//         setActiveTab('questions');
//         return;
//       }
//       await testUpdateApiCall(null);
//       return;
//     }

//     const payload = generatePayload();

//     const questionBankPayload = {
//       institute_id: payload.institute_id,
//       test_id: id,
//       section: payload.sections.map((section, idx) => {
//         const section_no = idx + 1;
//         const isCoding = section.section_type === 'coding';
//         const isPsycometric = section.section_type === 'psycometric';
//         const isNonCoding = section.section_type === 'non-coding';

//         let questionsField = section.questions;

//         if (isPsycometric) {
//           questionsField = Array.isArray(section.questions)
//             ? section.questions.map((q) => (typeof q === 'object' ? q.id || q.question_id || q : q))
//             : [];
//         } else if (isCoding) {
//           questionsField = Array.isArray(section.questions)
//             ? section.questions.map((q) => ({
//               id: q.id || q.question_id || null,
//               type: q.type || 'static',
//               difficulty: q.difficulty || 'easy',
//               marks: q.marks,
//               negative_marks: q.negative_marks,
//               order_number: q.order_number,
//             }))
//             : [];
//         } else if (isNonCoding) {
//           questionsField = Array.isArray(section.questions)
//             ? section.questions.map((q) => ({
//               question_id: q.question_id || q.id || null,
//               order: q.order,
//               child_questions: q.child_questions || null,
//               type: q.type || 'static',
//               difficulty: q.difficulty || 'easy',
//               marks: q.marks,
//               negative_marks: q.negative_marks,
//               order_number: q.order_number,
//             }))
//             : [];
//         }

//         return {
//           uuid: section.uuid || null,
//           selection_type: section.question_selection_rule || null,
//           section_type: section.section_type || null,
//           section_no,
//           section_name: section.section_name || null,
//           level1: section.level1 !== undefined ? section.level1 : null,
//           level2: section.level2 !== undefined ? section.level2 : null,
//           level3: section.level3 !== undefined ? section.level3 : null,
//           level4: section.level4 !== undefined ? section.level4 : null,
//           question_no:
//             section.question_no !== undefined
//               ? section.question_no
//               : section.total_question_no !== undefined
//                 ? section.total_question_no
//                 : null,
//           marks:
//             section.question_selection_rule === 'automatic'
//               ? parseInt(section.total_marks_auto || 0)
//               : parseInt(section.total_marks || 0),
//           duration: section.duration || null,
//           question_type:
//             section.question_selection_rule === 'automatic'
//               ? section.question_type || null
//               : null,
//           complexity:
//             section.question_selection_rule === 'automatic'
//               ? section.complexity || null
//               : null,
//           easy_question_no:
//             section.question_selection_rule === 'automatic'
//               ? section.easy_question_no || 0
//               : null,
//           medium_question_no:
//             section.question_selection_rule === 'automatic'
//               ? section.medium_question_no || 0
//               : null,
//           hard_question_no:
//             section.question_selection_rule === 'automatic'
//               ? section.hard_question_no || 0
//               : null,
//           questions: questionsField,
//         };
//       }),
//     };

//     try {
//       setIsLoading(true);
//       const response = await createAssessmentQuestionsBank(questionBankPayload);

//       if (response.success) {
//         await testUpdateApiCall(response.data.question_bank_id);
//       } else {
//         const warningMessages = response.warnings?.length
//           ? response.warnings.join(' | ')
//           : 'Something went wrong';
//         toast.error(`Warning(s): ${warningMessages}`);
//       }
//     } catch (error) {
//       toast.error(error.toString() || 'Failed to update assessment!');
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // ── is_rule_based / question_selection_rule_uuid sent only here, exactly
//   // like CreateTest's testCreateApiCall. question_bank_id is omitted/null in
//   // the rule-based case since no test_question_bank row is created/updated.
//   const testUpdateApiCall = async (questionBankId) => {
//     try {
//       setIsLoading(true);
//       const payload = generatePayload();

//       const requestBody = {
//         test_id: formData.test_id,
//         institute_id: parseInt(payload.institute_id),
//         test_name: payload.test_name,
//         test_creater_id: userData.user_id,
//         start_date: payload.start_date,
//         end_date: payload.end_date,
//         result_rule: payload.result_display_type,
//         shuffle_rule: shuffleType,
//         question_bank_id: questionBankId,
//         assessment_information: payload.assessment_information,
//         assessmentType: payload.assessmentType,
//         subscription_id: payload.subscription_id,
//         is_mock_test: payload.is_mock_test,
//         exam_type_weightage_id: payload.exam_type_weightage_id,

//         // ── Rule-based fields ──
//         is_rule_based: isRuleBased,
//         question_selection_rule_uuid: isRuleBased ? (selectedRuleSet?.set_uuid || null) : null,
//       };

//       if (isRuleBased) {
//         requestBody.question_bank_id = null;
//         requestBody.duration = formData.sections[0]?.duration || null;
//         requestBody.total_marks = formData.sections[0]?.total_marks || 0;
//       }

//       const response = await updateAssessment(requestBody);

//       if (response.success) {
//         toast.success('Assessment updated successfully!');
//         setTimeout(() => navigate(-1), 500);
//       } else {
//         toast.error(response.message || 'Something went wrong while updating the assessment.');
//       }
//     } catch (error) {
//       toast.error(error.message || 'An error occurred while updating the assessment.');
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   function getDefaultSectionType(value) {
//     if (!value) return null;
//     const found = sectionTypes.find((s) => s.value === value);
//     return found ? { value: found.value, label: found.label } : null;
//   }

//   const tabIndex = TABS.findIndex((t) => t.key === activeTab);
//   const progressPct = Math.round(((tabIndex + 1) / TABS.length) * 100);

//   if (pageLoading) {
//     return (
//       <RootLayout title="Edit Assessment">
//         <div className="w-full min-h-[30vh] flex justify-center items-center">
//           <Spinner />
//         </div>
//       </RootLayout>
//     );
//   }

//   const ruleBasedSection = formData.sections[0];

//   return (
//     <RootLayout title="Edit Assessment">
//       <StyleInject />
//       <div className="et-root" style={{ padding: '24px' }}>
//         {challengeQuestionsShow && (
//           <CodingChallengesPopup
//             onClose={handelClose}
//             sectionIndex={challengePopupSectionIndex}
//             popUpData={popupData}
//             selectedQuestionsList={formData.sections[challengePopupSectionIndex]?.questions || []}
//           />
//         )}

//         {psycometricQuestionPopupOpen && (
//           <PsycometricQuestionPopup
//             onClose={handelClose}
//             sectionIndex={psycometricPopupSectionIndex}
//             popUpData={popupData}
//             selectedQuestionsList={formData.sections[psycometricPopupSectionIndex]?.questions || []}
//             institute_id={formData.institute_id}
//           />
//         )}

//         <div className="et-header">
//           <button className="et-back-btn" type="button" onClick={() => navigate(-1)}>
//             <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
//               <path d="M9 2L4 7L9 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
//             </svg>
//             Back
//           </button>

//           <div className="et-steps">
//             {TABS.map((tab, i) => {
//               const isActive = activeTab === tab.key;
//               const isDone = tabIndex > i;

//               return (
//                 <React.Fragment key={tab.key}>
//                   {i > 0 && <div className="et-step-divider" />}
//                   <button
//                     type="button"
//                     className={['et-step', isActive ? 'et-step--active' : '', isDone ? 'et-step--done' : ''].join(' ')}
//                     onClick={() => setActiveTab(tab.key)}
//                   >
//                     <span className="et-step-num">
//                       {isDone ? (
//                         <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
//                           <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
//                         </svg>
//                       ) : i + 1}
//                     </span>
//                     {tab.label}
//                   </button>
//                 </React.Fragment>
//               );
//             })}
//           </div>

//           <div style={{ width: 80 }} />
//         </div>

//         <div className="et-progress-bar-wrap">
//           <div className="et-progress-bar" style={{ width: `${progressPct}%` }} />
//         </div>

//         {activeTab === 'basic' && (
//           <div className="et-card">
//             <h2 className="et-section-heading">Exam Information</h2>
//             <p className="et-section-sub">Update the core details about this assessment.</p>

//             <div className="et-grid-2">
//               <div>
//                 <MultiSelectDropdown
//                   label="Select Institute"
//                   options={institutes}
//                   value={formData.institute_id ? [formData.institute_id] : []}
//                   onChange={(value) => setFormData((prev) => ({ ...prev, institute_id: value[0] || '' }))}
//                   multiple={false}
//                 />
//               </div>

//               <div>
//                 <InputField
//                   label="Assessment Name"
//                   name="test_name"
//                   placeholder="Enter Assessment name"
//                   value={formData.test_name}
//                   onChange={(e) => handleSectionChange(-1, 'test_name', e.target.value)}
//                 />
//               </div>

//               <div>
//                 <InputField
//                   label="Start Date & Time"
//                   name="start_date"
//                   type="datetime-local"
//                   value={formData.start_date}
//                   onChange={(e) => handleSectionChange(-1, 'start_date', e.target.value)}
//                 />
//               </div>

//               <div>
//                 <InputField
//                   label="End Date & Time"
//                   name="end_date"
//                   type="datetime-local"
//                   value={formData.end_date}
//                   onChange={(e) => handleSectionChange(-1, 'end_date', e.target.value)}
//                 />
//               </div>

//               <div>
//                 <MultiSelectDropdown
//                   label="Select Exam Type Weightage"
//                   options={buildWeightageOptions()}
//                   value={
//                     formData.exam_type_weightage_id === null ||
//                       formData.exam_type_weightage_id === undefined ||
//                       formData.exam_type_weightage_id === ''
//                       ? ['NO_WEIGHTAGE']
//                       : [Number(formData.exam_type_weightage_id)]
//                   }
//                   onChange={handleWeightageChange}
//                   multiple={false}
//                 />
//               </div>
//             </div>

//             <div style={{ marginTop: 20, display: 'flex', flexWrap: 'wrap', gap: 12 }}>
//               <div
//                 className={`et-toggle-row${formData.is_mock_test ? ' et-toggle-row--active' : ''}`}
//                 onClick={handleMockToggle}
//               >
//                 <Toggle checked={formData.is_mock_test} onChange={handleMockToggle} />
//                 <span className="et-toggle-label">Mark as Mock Test</span>
//               </div>

//               {/* ── Rule Based toggle ── */}
//               <div
//                 className={`et-toggle-row${isRuleBased ? ' et-toggle-row--active' : ''}`}
//                 onClick={handleRuleBasedToggle}
//               >
//                 <Toggle checked={isRuleBased} onChange={handleRuleBasedToggle} />
//                 <span className="et-toggle-label">Rule Based Question Selection</span>
//               </div>
//             </div>

//             {isRuleBased && (
//               <p style={{ marginTop: 10, fontSize: 12, color: '#9aa0b2' }}>
//                 Rule-based exams use a single aptitude section. Manual question / level selection is disabled — questions
//                 are pulled automatically based on the rule set you choose on the next step.
//               </p>
//             )}

//             {checkSelectedInstitutePersonalSubOrNot() && (
//               <div style={{ marginTop: 20 }}>
//                 <MultiSelectDropdown
//                   label="Select Subscription Type"
//                   options={subscriptionsList}
//                   value={formData.subscription_id}
//                   onChange={(value) => {
//                     const selectedId = value[0]?.toString();
//                     setFormData((prev) => ({ ...prev, subscription_id: selectedId }));
//                   }}
//                   multiple={false}
//                 />
//               </div>
//             )}

//             <div className="et-divider" />

//             <div>
//               <span className="et-radio-group-label">Result Display Option</span>
//               <div className="et-radio-pills">
//                 {[
//                   { value: 'No result', label: 'No Result' },
//                   { value: 'Result immediately after exam submission', label: 'Automatic' },
//                   { value: 'Result immediately after exam completion', label: 'Manual' },
//                 ].map((opt) => (
//                   <RadioPill
//                     key={opt.value}
//                     label={opt.label}
//                     name="result_display_type"
//                     value={opt.value}
//                     checked={formData.result_display_type === opt.value}
//                     onChange={(e) => handleSectionChange(-1, 'result_display_type', e.target.value)}
//                   />
//                 ))}
//               </div>
//             </div>

//             <div style={{ marginTop: 22 }}>
//               <span className="et-radio-group-label">Shuffle Type</span>
//               <div className="et-radio-pills">
//                 {[
//                   { value: 'No shuffle', label: 'No Shuffle' },
//                   { value: 'Shuffle when students will attempt the exam', label: 'Shuffle on Attempt' },
//                 ].map((opt) => (
//                   <RadioPill
//                     key={opt.value}
//                     label={opt.label}
//                     name="shuffle_type"
//                     value={opt.value}
//                     checked={shuffleType === opt.value}
//                     onChange={() => setShuffleType(opt.value)}
//                   />
//                 ))}
//               </div>
//             </div>

//             <div className="et-footer-actions">
//               <button type="button" className="et-primary-btn" onClick={() => setActiveTab('questions')}>
//                 Continue to Questions
//                 <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
//                   <path d="M3 8H13M9 4L13 8L9 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
//                 </svg>
//               </button>
//             </div>
//           </div>
//         )}

//         {activeTab === 'questions' && (
//           <div>
//             <div className="et-card" style={{ padding: '20px 32px 16px' }}>
//               <h2 className="et-section-heading">Choose Questions</h2>
//               <p className="et-section-sub">
//                 {isRuleBased
//                   ? 'Select a question selection rule set below. Questions will be picked automatically according to that rule set.'
//                   : 'Configure each section — add question types, levels, and select questions.'}
//               </p>
//             </div>

//             {/* ══════════════ RULE-BASED FLOW ══════════════ */}
//             {isRuleBased ? (
//               <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 16 }}>
//                 <div className="et-section-block">
//                   <div className="et-section-block-header">
//                     <span className="et-section-badge">
//                       <span className="et-section-badge-num">1</span>
//                       {ruleBasedSection?.section_name || 'Aptitude (Rule Based)'}
//                     </span>
//                   </div>

//                   <div className="et-stat-row">
//                     <div className="et-stat-chip">
//                       <span className="et-stat-chip-label">Questions Required</span>
//                       <span className="et-stat-chip-value">
//                         {selectedRuleSet
//                           ? (selectedRuleSet.total_questions_to_select ??
//                             selectedRuleSet.total_question_count ??
//                             (selectedRuleSet.rules || []).reduce((s, r) => s + Number(r.question_count || 0), 0))
//                           : '—'}
//                       </span>
//                     </div>
//                     <div className="et-stat-chip">
//                       <span className="et-stat-chip-label">Total Marks (1 / question)</span>
//                       <span className="et-stat-chip-value">{ruleBasedSection?.total_marks || '—'}</span>
//                     </div>
//                     <div className="et-stat-chip" style={{ flex: 1, minWidth: 160 }}>
//                       <span className="et-stat-chip-label">Duration (min)</span>
//                       <input
//                         type="number"
//                         className="et-stat-chip-input"
//                         value={ruleBasedSection?.duration || ''}
//                         placeholder="e.g. 60"
//                         onChange={(e) => handleRuleSectionChange('duration', e.target.value)}
//                       />
//                     </div>
//                   </div>

//                   <div className="et-divider" />

//                   {selectedRuleSet && (
//                     <div className="et-rule-summary-banner">
//                       <FaCheckCircle color="#16a34a" size={14} />
//                       <span className="et-rule-summary-item">
//                         Selected rule set: <b>{selectedRuleSet.set_name}</b>
//                       </span>
//                       {originalRuleUuid && originalRuleUuid !== selectedRuleSet.set_uuid && (
//                         <span className="et-rule-summary-item" style={{ color: '#b45309' }}>
//                           (changed from the rule set currently assigned to this test)
//                         </span>
//                       )}
//                     </div>
//                   )}

//                   <span className="et-radio-group-label" style={{ marginBottom: 12 }}>
//                     <FaListUl style={{ marginRight: 6, verticalAlign: 'middle' }} />
//                     Available Rule Sets
//                   </span>

//                   {ruleSetLoading ? (
//                     <div style={{ padding: '24px 0', display: 'flex', justifyContent: 'center' }}><Spinner /></div>
//                   ) : ruleSetList.length === 0 ? (
//                     <div className="et-choose-hint">No question selection rule sets found for this institute.</div>
//                   ) : (
//                     <div className="et-rule-list">
//                       {ruleSetList.map((ruleSet) => (
//                         <RuleSetRow
//                           key={ruleSet.set_uuid}
//                           ruleSet={ruleSet}
//                           isSelected={selectedRuleSet?.set_uuid === ruleSet.set_uuid}
//                           isOriginal={!!originalRuleUuid && originalRuleUuid === ruleSet.set_uuid}
//                           onSelect={handleSelectRuleSet}
//                         />
//                       ))}
//                     </div>
//                   )}

//                   {ruleSetPagination.total_pages > 1 && (
//                     <div className="et-rule-pagination">
//                       <button
//                         type="button"
//                         className="et-rule-page-btn"
//                         disabled={!ruleSetPagination.has_previous_page}
//                         onClick={() => setRuleSetPage((p) => Math.max(1, p - 1))}
//                       >
//                         Previous
//                       </button>
//                       <span className="et-rule-page-label">
//                         Page {ruleSetPagination.current_page} of {ruleSetPagination.total_pages}
//                       </span>
//                       <button
//                         type="button"
//                         className="et-rule-page-btn"
//                         disabled={!ruleSetPagination.has_next_page}
//                         onClick={() => setRuleSetPage((p) => p + 1)}
//                       >
//                         Next
//                       </button>
//                     </div>
//                   )}
//                 </div>
//               </div>
//             ) : (
//               /* ══════════════ EXISTING NON-RULE-BASED FLOW (untouched) ══════════════ */
//               <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 16 }}>
//                 {formData.sections.map((section, index) => (
//                   <div key={index} className="et-section-block">
//                     <div className="et-section-block-header">
//                       <span className="et-section-badge">
//                         <span className="et-section-badge-num">{index + 1}</span>
//                         {section.section_name || `Section ${index + 1}`}
//                       </span>
//                       <button className="et-remove-btn" type="button" onClick={() => removeSection(index)}>
//                         <FaTrash size={12} /> Remove
//                       </button>
//                     </div>

//                     <div style={{ marginBottom: 16 }}>
//                       <InputField
//                         label="Section Name"
//                         name={`section_name_${index}`}
//                         value={section.section_name}
//                         onChange={(e) => handleSectionChange(index, 'section_name', e.target.value)}
//                       />
//                     </div>

//                     <div className="et-grid-3" style={{ marginBottom: 16 }}>
//                       <div>
//                         <CustomSelect
//                           label="Please select the section type"
//                           data={sectionTypes}
//                           config={{ key: 'value', label: 'label' }}
//                           onSelect={(val) => handleSectionChange(index, 'section_type', val?.value)}
//                           defaultValue={getDefaultSectionType(section.section_type)}
//                         />
//                       </div>

//                       {section.section_type === 'non-coding' && (
//                         <>
//                           <div>
//                             <MultiSelectDropdown
//                               label="Level 1"
//                               options={level1Options}
//                               value={[Number(section.level1)]}
//                               onChange={async (value) => {
//                                 const selectedLevel1 = value[0]?.toString() || '';
//                                 await handleLevel1Select(index, selectedLevel1);
//                               }}
//                               multiple={false}
//                             />
//                           </div>

//                           <div>
//                             {section.level1Loading ? (
//                               <div style={{ paddingTop: 24 }}><Spinner /></div>
//                             ) : (
//                               section.level1 && section.level2Options?.length > 0 && (
//                                 <MultiSelectDropdown
//                                   label="Level 2"
//                                   options={section.level2Options}
//                                   value={[Number(section.level2)]}
//                                   onChange={(value) => {
//                                     const selectedLevel2 = value[0]?.toString() || '';
//                                     handleLevel2Select(index, selectedLevel2);
//                                   }}
//                                   multiple={false}
//                                 />
//                               )
//                             )}
//                           </div>
//                         </>
//                       )}
//                     </div>

//                     <div className="et-stat-row">
//                       <div className="et-stat-chip">
//                         <span className="et-stat-chip-label">Questions</span>
//                         <span className="et-stat-chip-value">{section.total_question_no || '—'}</span>
//                       </div>

//                       {section.section_type !== 'psycometric' && (
//                         <div className="et-stat-chip">
//                           <span className="et-stat-chip-label">Total Marks</span>
//                           <span className="et-stat-chip-value">{section.total_marks || '—'}</span>
//                         </div>
//                       )}

//                       <div className="et-stat-chip" style={{ flex: 1, minWidth: 160 }}>
//                         <span className="et-stat-chip-label">Duration (min)</span>
//                         <input
//                           type="number"
//                           className="et-stat-chip-input"
//                           value={section.duration}
//                           placeholder="e.g. 60"
//                           onChange={(e) => handleSectionChange(index, 'duration', e.target.value)}
//                         />
//                       </div>
//                     </div>

//                     {section.section_type === 'non-coding' && (
//                       <div style={{ marginTop: 20 }}>
//                         <span className="et-radio-group-label">Question Selection (Section {index + 1})</span>
//                         <div className="et-radio-pills">
//                           {['manual', 'automatic', 'upload'].map((rule) => (
//                             <RadioPill
//                               key={rule}
//                               label={rule.charAt(0).toUpperCase() + rule.slice(1)}
//                               name={`question_selection_rule_${index}`}
//                               value={rule}
//                               checked={section.question_selection_rule === rule}
//                               onChange={(e) => handleSectionChange(index, 'question_selection_rule', e.target.value)}
//                             />
//                           ))}
//                         </div>
//                       </div>
//                     )}

//                     <div className="et-choose-area" style={{ marginTop: 20 }}>
//                       {section.section_type === 'coding' ? (
//                         <button className="et-primary-btn" type="button" onClick={() => handleChallengeQuestionsShow(index)}>
//                           Choose Coding Challenges
//                         </button>
//                       ) : section.section_type === 'psycometric' ? (
//                         <button className="et-primary-btn" type="button" onClick={() => handlePsycometricQuestionsShow(index)}>
//                           Choose Psychometric Questions
//                         </button>
//                       ) : (section.level1 && section.level2) ? (
//                         <button className="et-primary-btn" type="button" onClick={() => handleChooseQueston(index)}>
//                           Choose Questions
//                         </button>
//                       ) : (
//                         <div className="et-choose-hint">Select at least two levels to choose questions</div>
//                       )}
//                     </div>

//                     {showAutoSelectionSection.includes(index) && (
//                       <div style={{ marginTop: 16, padding: 16, background: '#ffffff', border: '1.5px solid #e2e5ef', borderRadius: 8 }}>
//                         <AutoSelectQuestions
//                           data={formData.sections[index]}
//                           handleSetData={(data) => handleAutomaticQuestionData(index, data)}
//                         />
//                       </div>
//                     )}
//                   </div>
//                 ))}
//               </div>
//             )}

//             {!isRuleBased && (
//               <button type="button" className="et-add-section-btn" style={{ marginTop: 16 }} onClick={addNewSection}>
//                 Add New Section
//               </button>
//             )}

//             <div className="et-footer-actions" style={{ marginTop: 20 }}>
//               <button type="button" className="et-outline-btn" onClick={() => setActiveTab('basic')}>
//                 Back
//               </button>
//               <button
//                 type="button"
//                 className="et-primary-btn"
//                 onClick={() => {
//                   if (isRuleBased && !selectedRuleSet) {
//                     toast.error('Please select a question selection rule set before continuing.');
//                     return;
//                   }
//                   setActiveTab('instruction');
//                 }}
//               >
//                 Continue to Instructions
//               </button>
//             </div>
//           </div>
//         )}

//         {activeTab === 'instruction' && (
//           <form onSubmit={handleSubmit}>
//             <div className="et-card">
//               <h2 className="et-section-heading">Assessment Instructions</h2>
//               <p className="et-section-sub">Update instructions or information students should read before starting the exam.</p>

//               <div className="et-instruction-wrap">
//                 <div className="et-instruction-header">Instruction Content</div>
//                 <div className="et-instruction-body">
//                   <TextEditor
//                     label="Assessment Instruction"
//                     value={formData.assessment_information}
//                     onChange={(value) => setFormData((prev) => ({ ...prev, assessment_information: value }))}
//                   />
//                 </div>
//               </div>

//               <div className="et-footer-actions">
//                 <button type="button" className="et-outline-btn" onClick={() => setActiveTab('questions')}>
//                   Back
//                 </button>

//                 <button type="submit" className="et-primary-btn" disabled={isLoading}>
//                   {isLoading ? 'Updating Assessment…' : 'Update Assessment'}
//                 </button>
//               </div>
//             </div>
//           </form>
//         )}

//         <QuestionPopup isOpen={showPopup} onClose={(result) => handelClose(result)} popupData={popupData} />
//       </div>
//     </RootLayout>
//   );
// }

import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { v4 as uuidv4 } from 'uuid';
import { AnimatePresence, motion } from 'framer-motion';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import {
  FaCheckCircle,
  FaChevronDown,
  FaChevronUp,
  FaLayerGroup,
  FaListUl,
  FaTrash,
} from 'react-icons/fa';

import RootLayout from '../../../components/RootLayout';
import InputField from '../../../components/InputField';
import MultiSelectDropdown from '../../../components/MultiSelectDropdown';
import CustomSelect from '../../../components/Select';
import QuestionPopup from '../../../components/QuestionPopup';
import TextEditor from '../../../components/TextEditor';
import AutoSelectQuestions from '../../../components/AutoSelectQuestions';
import CodingChallengesPopup from '../../../components/CodingChallengesPopup';
import PsycometricQuestionPopup from '../../../components/PsycometricQuestionPopup';
import Spinner from '../../../components/Spinner';

import { fetchInstitutes } from '../../../api/institute/instituteApi';

import {
  getAssessmentById,
  createAssessmentQuestionsBank,
  updateAssessment,
} from '../../../api/assessment/assessmentApi';

import { fetchRuleSetList } from '../../../api/question/questionApi';
import { getExamTypeWeightages } from '../../../api/exam/examApi';
import { getAllSubscriptions } from '../../../api/subscriptions/subscriptionApi';

import { VITE_BASE_URL } from '../../../config/configuration';

const STYLES = `
  .et-root * {
    box-sizing: border-box;
  }

  .et-root {
    font-family: inherit;
    color: #0f1117;
    background: #f5f6fa;
    min-height: 100vh;
  }

  .et-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
  }

  .et-back-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 8px 18px;
    background: #ffffff;
    border: 1.5px solid #e2e5ef;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 500;
    color: #4a5063;
    cursor: pointer;
    transition: all 200ms cubic-bezier(.4,0,.2,1);
    font-family: inherit;
  }

  .et-back-btn:hover {
    border-color: #2563eb;
    color: #2563eb;
    background: #eff4ff;
  }

  .et-steps {
    display: flex;
    align-items: flex-start;
    background: #ffffff;
    border: 1.5px solid #e2e5ef;
    border-radius: 12px;
    padding: 6px;
    box-shadow:
      0 1px 3px rgba(15,17,23,.06),
      0 1px 2px rgba(15,17,23,.04);
  }

  .et-step {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 10px 20px;
    border-radius: 8px;
    cursor: pointer;
    transition: all 200ms cubic-bezier(.4,0,.2,1);
    border: none;
    background: transparent;
    font-family: inherit;
    font-size: 14px;
    font-weight: 500;
    color: #9aa0b2;
  }

  .et-step:hover {
    background: #f5f6fa;
    color: #4a5063;
  }

  .et-step--active {
    background: #eff4ff !important;
    color: #2563eb !important;
  }

  .et-step-num {
    width: 26px;
    height: 26px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 700;
    background: #e2e5ef;
    color: #4a5063;
    transition: all 200ms cubic-bezier(.4,0,.2,1);
    flex-shrink: 0;
  }

  .et-step--active .et-step-num {
    background: #2563eb;
    color: #fff;
  }

  .et-step--done .et-step-num {
    background: #16a34a;
    color: #fff;
  }

  .et-step-divider {
    width: 28px;
    height: 1.5px;
    background: #e2e5ef;
    margin-top: 22px;
    flex-shrink: 0;
  }

  .et-progress-bar-wrap {
    height: 3px;
    background: #e2e5ef;
    border-radius: 4px;
    margin-bottom: 24px;
    overflow: hidden;
  }

  .et-progress-bar {
    height: 100%;
    background: linear-gradient(90deg, #2563eb, #60a5fa);
    border-radius: 4px;
    transition: width 400ms ease;
  }

  .et-card {
    background: #ffffff;
    border: 1.5px solid #e2e5ef;
    border-radius: 12px;
    box-shadow:
      0 4px 16px rgba(15,17,23,.08),
      0 2px 6px rgba(15,17,23,.05);
    padding: 32px;
    margin-top: 20px;
  }

  .et-section-heading {
    font-size: 20px;
    font-weight: 700;
    color: #0f1117;
    margin: 0 0 4px 0;
  }

  .et-section-sub {
    font-size: 14px;
    color: #9aa0b2;
    margin: 0 0 28px 0;
  }

  .et-grid-2 {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 20px;
  }

  .et-grid-3 {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 16px;
  }

  @media (max-width: 768px) {
    .et-grid-2 {
      grid-template-columns: 1fr;
    }

    .et-grid-3 {
      grid-template-columns: 1fr;
    }
  }

  .et-divider {
    height: 1px;
    background: #e2e5ef;
    margin: 24px 0;
  }

  .et-radio-group-label {
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: .06em;
    color: #4a5063;
    margin-bottom: 10px;
    display: block;
  }

  .et-radio-pills {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  .et-radio-pill {
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 8px 16px;
    border-radius: 40px;
    border: 1.5px solid #e2e5ef;
    cursor: pointer;
    font-size: 14px;
    font-weight: 500;
    color: #4a5063;
    transition: all 200ms cubic-bezier(.4,0,.2,1);
    background: #ffffff;
    user-select: none;
    font-family: inherit;
  }

  .et-radio-pill input[type="radio"] {
    display: none;
  }

  .et-radio-pill:hover {
    border-color: #2563eb;
    color: #2563eb;
    background: #eff4ff;
  }

  .et-radio-pill--selected {
    border-color: #2563eb;
    background: #eff4ff;
    color: #2563eb;
  }

  .et-radio-pill--selected::before {
    content: '';
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: #2563eb;
    display: inline-block;
    flex-shrink: 0;
  }

  .et-toggle-row {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 12px 16px;
    border-radius: 8px;
    border: 1.5px solid #e2e5ef;
    background: #f5f6fa;
    cursor: pointer;
    transition: all 200ms cubic-bezier(.4,0,.2,1);
    width: fit-content;
    user-select: none;
  }

  .et-toggle-row:hover {
    border-color: #2563eb;
    background: #eff4ff;
  }

  .et-toggle-row--active {
    border-color: #2563eb !important;
    background: #eff4ff !important;
  }

  .et-toggle-row--active .et-toggle-label {
    color: #2563eb;
  }

  .et-toggle-track {
    position: relative;
    width: 40px;
    height: 22px;
    flex-shrink: 0;
    border-radius: 40px;
    background: #e2e5ef;
    transition: background 200ms cubic-bezier(.4,0,.2,1);
    cursor: pointer;
  }

  .et-toggle-track--on {
    background: #2563eb;
  }

  .et-toggle-thumb {
    position: absolute;
    top: 3px;
    left: 3px;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: #fff;
    box-shadow: 0 1px 3px rgba(0,0,0,.2);
    transition: left 200ms cubic-bezier(.4,0,.2,1);
  }

  .et-toggle-track--on .et-toggle-thumb {
    left: 21px;
  }

  .et-toggle-label {
    font-size: 14px;
    font-weight: 500;
    color: #4a5063;
    font-family: inherit;
  }

  .et-section-block {
    background: #f5f6fa;
    border: 1.5px solid #e2e5ef;
    border-radius: 12px;
    padding: 24px;
    transition: box-shadow 200ms cubic-bezier(.4,0,.2,1);
  }

  .et-section-block:hover {
    box-shadow:
      0 4px 16px rgba(15,17,23,.08),
      0 2px 6px rgba(15,17,23,.05);
  }

  .et-section-block-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
  }

  .et-section-badge {
    font-size: 16px;
    font-weight: 700;
    color: #0f1117;
    display: flex;
    align-items: center;
    gap: 10px;
  }

  .et-section-badge-num {
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: #2563eb;
    color: #fff;
    font-size: 13px;
    font-weight: 700;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .et-remove-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 7px 14px;
    border-radius: 8px;
    border: 1.5px solid #fecaca;
    background: #fff5f5;
    color: #ef4444;
    font-size: 13px;
    font-weight: 500;
    cursor: pointer;
    transition: all 200ms cubic-bezier(.4,0,.2,1);
    font-family: inherit;
  }

  .et-remove-btn:hover:not(:disabled) {
    background: #ef4444;
    color: #fff;
    border-color: #ef4444;
  }

  .et-stat-row {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 8px;
  }

  .et-stat-chip {
    display: flex;
    flex-direction: column;
    gap: 3px;
    padding: 12px 16px;
    background: #ffffff;
    border: 1.5px solid #e2e5ef;
    border-radius: 8px;
    min-width: 120px;
  }

  .et-stat-chip-label {
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: .06em;
    color: #9aa0b2;
  }

  .et-stat-chip-value {
    font-size: 22px;
    font-weight: 700;
    color: #0f1117;
  }

  .et-stat-chip-input {
    border: none;
    outline: none;
    font-size: 22px;
    font-weight: 700;
    font-family: inherit;
    color: #0f1117;
    background: transparent;
    width: 100%;
  }

  .et-choose-area {
    padding: 20px;
    border-radius: 8px;
    border: 1.5px dashed #e2e5ef;
    background: #ffffff;
    text-align: center;
    transition: all 200ms cubic-bezier(.4,0,.2,1);
  }

  .et-choose-area:hover {
    border-color: #2563eb;
    background: #eff4ff;
  }

  .et-choose-hint {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 10px 20px;
    border-radius: 8px;
    background: #f5f6fa;
    border: 1.5px solid #e2e5ef;
    color: #9aa0b2;
    font-size: 14px;
    font-family: inherit;
  }

  .et-primary-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 11px 28px;
    background: #2563eb;
    color: #fff;
    border: none;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: all 200ms cubic-bezier(.4,0,.2,1);
    font-family: inherit;
    box-shadow: 0 2px 8px rgba(37,99,235,.3);
  }

  .et-primary-btn:hover:not(:disabled) {
    background: #1d4ed8;
    box-shadow: 0 4px 16px rgba(37,99,235,.4);
    transform: translateY(-1px);
  }

  .et-primary-btn:disabled {
    opacity: .55;
    cursor: not-allowed;
    transform: none;
  }

  .et-outline-btn {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    padding: 11px 24px;
    background: #ffffff;
    color: #2563eb;
    border: 1.5px solid #2563eb;
    border-radius: 8px;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: all 200ms cubic-bezier(.4,0,.2,1);
    font-family: inherit;
  }

  .et-outline-btn:hover {
    background: #eff4ff;
  }

  .et-add-section-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    width: 100%;
    padding: 14px;
    border: 1.5px dashed #2563eb;
    border-radius: 12px;
    background: #eff4ff;
    color: #2563eb;
    font-size: 14px;
    font-weight: 600;
    cursor: pointer;
    transition: all 200ms cubic-bezier(.4,0,.2,1);
    font-family: inherit;
  }

  .et-add-section-btn:hover {
    background: #2563eb;
    color: #fff;
    border-style: solid;
  }

  .et-footer-actions {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    padding-top: 24px;
    border-top: 1.5px solid #e2e5ef;
    margin-top: 28px;
  }

  .et-instruction-wrap {
    border: 1.5px solid #e2e5ef;
    border-radius: 12px;
    overflow: hidden;
  }

  .et-instruction-header {
    padding: 14px 20px;
    background: #f5f6fa;
    border-bottom: 1.5px solid #e2e5ef;
    font-size: 12px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: .06em;
    color: #4a5063;
  }

  .et-instruction-body {
    padding: 20px;
    background: #ffffff;
  }

  .et-rule-list {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  .et-rule-row {
    border: 1.5px solid #e2e5ef;
    border-radius: 8px;
    background: #ffffff;
    overflow: hidden;
    transition:
      border-color 200ms cubic-bezier(.4,0,.2,1),
      box-shadow 200ms cubic-bezier(.4,0,.2,1);
  }

  .et-rule-row:hover {
    box-shadow:
      0 1px 3px rgba(15,17,23,.06),
      0 1px 2px rgba(15,17,23,.04);
  }

  .et-rule-row--selected {
    border-color: #2563eb;
    box-shadow: 0 0 0 3px #eff4ff;
  }

  .et-rule-row--original {
    border-color: #d97706;
  }

  .et-rule-row--original.et-rule-row--selected {
    border-color: #2563eb;
    box-shadow:
      0 0 0 3px #eff4ff,
      inset 0 0 0 1.5px #d97706;
  }

  .et-rule-row-main {
    display: flex;
    align-items: center;
    gap: 14px;
    padding: 14px 16px;
    cursor: pointer;
    user-select: none;
  }

  .et-rule-original-badge {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 11px;
    font-weight: 700;
    padding: 3px 10px;
    border-radius: 20px;
    background: #fffbeb;
    color: #b45309;
    border: 1px solid #fde68a;
    flex-shrink: 0;
    white-space: nowrap;
  }

  .et-rule-radio-dot {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    flex-shrink: 0;
    border: 2px solid #e2e5ef;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 200ms cubic-bezier(.4,0,.2,1);
  }

  .et-rule-radio-dot--on {
    border-color: #2563eb;
    background: #2563eb;
  }

  .et-rule-row-icon {
    width: 34px;
    height: 34px;
    border-radius: 8px;
    flex-shrink: 0;
    background: #eff4ff;
    color: #2563eb;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .et-rule-row-title {
    font-size: 14px;
    font-weight: 600;
    color: #0f1117;
  }

  .et-rule-row-meta {
    font-size: 12px;
    color: #9aa0b2;
    margin-top: 2px;
  }

  .et-rule-row-spacer {
    flex: 1;
  }

  .et-rule-expand-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    border-radius: 50%;
    border: none;
    background: transparent;
    color: #9aa0b2;
    cursor: pointer;
    transition: all 200ms cubic-bezier(.4,0,.2,1);
    flex-shrink: 0;
  }

  .et-rule-expand-btn:hover {
    background: #f5f6fa;
    color: #0f1117;
  }

  .et-rule-row-details {
    padding: 0 16px 16px 64px;
    border-top: 1px solid #e2e5ef;
  }

  .et-rule-subrow {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 10px;
    padding: 8px 0;
    font-size: 13px;
    color: #4a5063;
    border-bottom: 1px dashed #e2e5ef;
  }

  .et-rule-subrow:last-child {
    border-bottom: none;
  }

  .et-rule-subrow-badge {
    font-size: 11px;
    font-weight: 600;
    padding: 2px 8px;
    border-radius: 20px;
    background: #eff4ff;
    color: #2563eb;
    flex-shrink: 0;
  }

  .et-rule-pagination {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    margin-top: 16px;
  }

  .et-rule-page-btn {
    padding: 6px 14px;
    border-radius: 8px;
    border: 1.5px solid #e2e5ef;
    background: #ffffff;
    font-size: 13px;
    font-weight: 500;
    color: #4a5063;
    cursor: pointer;
    transition: all 200ms cubic-bezier(.4,0,.2,1);
    font-family: inherit;
  }

  .et-rule-page-btn:hover:not(:disabled) {
    border-color: #2563eb;
    color: #2563eb;
  }

  .et-rule-page-btn:disabled {
    opacity: .4;
    cursor: not-allowed;
  }

  .et-rule-page-label {
    font-size: 13px;
    color: #9aa0b2;
  }

  .et-rule-summary-banner {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    align-items: center;
    padding: 14px 16px;
    border-radius: 8px;
    background: #eff4ff;
    border: 1.5px solid #e2e5ef;
    margin-bottom: 16px;
  }

  .et-rule-summary-item {
    font-size: 13px;
    color: #4a5063;
  }

  .et-rule-summary-item b {
    color: #0f1117;
  }

  @keyframes et-spin {
    to {
      transform: rotate(360deg);
    }
  }
`;

function StyleInject() {
  useEffect(() => {
    if (document.getElementById('et-styles')) {
      return;
    }

    const tag = document.createElement('style');

    tag.id = 'et-styles';
    tag.textContent = STYLES;

    document.head.appendChild(tag);
  }, []);

  return null;
}

function RadioPill({
  label,
  name,
  value,
  checked,
  onChange,
}) {
  return (
    <label
      className={`et-radio-pill${checked
          ? ' et-radio-pill--selected'
          : ''
        }`}
    >
      <input
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={onChange}
      />

      {label}
    </label>
  );
}

function Toggle({
  checked,
  onChange,
}) {
  return (
    <div
      className={`et-toggle-track${checked
          ? ' et-toggle-track--on'
          : ''
        }`}
      onClick={(event) => {
        event.stopPropagation();
        onChange();
      }}
      role="switch"
      aria-checked={checked}
    >
      <div className="et-toggle-thumb" />
    </div>
  );
}

function RuleSetRow({
  ruleSet,
  isSelected,
  isOriginal,
  onSelect,
}) {
  const [expanded, setExpanded] =
    useState(false);

  const totalQuestionsToSelect =
    ruleSet.total_questions_to_select ??
    ruleSet.total_question_count ??
    (
      Array.isArray(
        ruleSet.rules
      )
        ? ruleSet.rules.reduce(
          (
            sum,
            rule
          ) =>
            sum +
            Number(
              rule.question_count ||
              0
            ),
          0
        )
        : 0
    );

  return (
    <div
      className={[
        'et-rule-row',
        isSelected
          ? 'et-rule-row--selected'
          : '',
        isOriginal
          ? 'et-rule-row--original'
          : '',
      ]
        .join(' ')
        .trim()}
    >
      <div
        className="et-rule-row-main"
        onClick={() =>
          onSelect(
            ruleSet
          )
        }
      >
        <div
          className={`et-rule-radio-dot${isSelected
              ? ' et-rule-radio-dot--on'
              : ''
            }`}
        />

        <div className="et-rule-row-icon">
          <FaLayerGroup
            size={15}
          />
        </div>

        <div>
          <div className="et-rule-row-title">
            {ruleSet.set_name ||
              'Untitled Rule Set'}
          </div>

          <div className="et-rule-row-meta">
            {ruleSet.rules?.length ||
              ruleSet.total_rules ||
              0}{' '}
            rule(s) &middot;{' '}
            {totalQuestionsToSelect}{' '}
            question(s) required

            {ruleSet.institute_name
              ? (
                <>
                  {' '}
                  &middot;{' '}
                  {ruleSet.institute_name}
                </>
              )
              : null}
          </div>
        </div>

        <div className="et-rule-row-spacer" />

        {isOriginal && (
          <span
            className="et-rule-original-badge"
            title="This rule set was assigned to this section when the assessment was loaded"
          >
            Currently Assigned
          </span>
        )}

        {isSelected && (
          <FaCheckCircle
            color="#16a34a"
            size={16}
            style={{
              marginRight: 6,
            }}
          />
        )}

        <button
          type="button"
          className="et-rule-expand-btn"
          onClick={(
            event
          ) => {
            event.stopPropagation();

            setExpanded(
              (
                previous
              ) =>
                !previous
            );
          }}
          title={
            expanded
              ? 'Hide details'
              : 'Show details'
          }
        >
          {expanded
            ? (
              <FaChevronUp
                size={12}
              />
            )
            : (
              <FaChevronDown
                size={12}
              />
            )}
        </button>
      </div>

      <AnimatePresence
        initial={false}
      >
        {expanded && (
          <motion.div
            key="details"
            initial={{
              height: 0,
              opacity: 0,
            }}
            animate={{
              height:
                'auto',
              opacity: 1,
            }}
            exit={{
              height: 0,
              opacity: 0,
            }}
            transition={{
              duration:
                0.22,
              ease: [
                0.4,
                0,
                0.2,
                1,
              ],
            }}
            style={{
              overflow:
                'hidden',
            }}
          >
            <div className="et-rule-row-details">
              {(ruleSet.rules ||
                []).map(
                  (
                    rule
                  ) => (
                    <div
                      className="et-rule-subrow"
                      key={
                        rule.id
                      }
                    >
                      <span>
                        {rule.hierarchy
                          ? [
                            rule
                              .hierarchy
                              .level1,
                            rule
                              .hierarchy
                              .level2,
                            rule
                              .hierarchy
                              .level3,
                            rule
                              .hierarchy
                              .level4,
                          ]
                            .filter(
                              Boolean
                            )
                            .join(
                              ' → '
                            )
                          : rule.leaf_level_name ||
                          `Leaf level ${rule.leaf_level}`}

                        {rule.difficulty_name
                          ? ` (${rule.difficulty_name})`
                          : ''}
                      </span>

                      <span className="et-rule-subrow-badge">
                        {rule.question_count ||
                          0}{' '}
                        q
                      </span>
                    </div>
                  )
                )}

              {(!ruleSet.rules ||
                ruleSet.rules
                  .length ===
                0) && (
                  <div className="et-rule-subrow">
                    <span>
                      No sub-rules
                      found in this
                      set.
                    </span>
                  </div>
                )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const TABS = [
  {
    key: 'basic',
    label:
      'Exam Information',
  },
  {
    key: 'questions',
    label:
      'Choose Questions',
  },
  {
    key: 'instruction',
    label:
      'Instructions',
  },
];

export default function EditTest() {
  const { id } =
    useParams();

  const navigate =
    useNavigate();

  const { userData } =
    useSelector(
      (
        state
      ) =>
        state.auth
    );

  const [
    pageLoading,
    setPageLoading,
  ] = useState(true);

  const [
    isLoading,
    setIsLoading,
  ] = useState(false);

  const [
    showPopup,
    setShowPopup,
  ] = useState(false);

  const [
    popupData,
    setPopupData,
  ] = useState({});

  const [
    activeTab,
    setActiveTab,
  ] = useState(
    'basic'
  );

  const [
    institutes,
    setInstitutes,
  ] = useState([]);

  const [
    level1Options,
    setLevel1Options,
  ] = useState([]);

  const [
    examTypeWeightages,
    setExamTypeWeightages,
  ] = useState([]);

  const [
    subscriptionsList,
    setSubscriptionsList,
  ] = useState([]);

  const [
    showAutoSelectionSection,
    setShowAutoSelectionSection,
  ] = useState([]);

  const [
    challengeQuestionsShow,
    setChallengeQuestionsShow,
  ] = useState(false);

  const [
    challengePopupSectionIndex,
    setChallengePopupSectionIndex,
  ] = useState(null);

  const [
    psycometricQuestionPopupOpen,
    setPsycometricQuestionPopupOpen,
  ] = useState(false);

  const [
    psycometricPopupSectionIndex,
    setPsycometricPopupSectionIndex,
  ] = useState(null);

  const [
    shuffleType,
    setShuffleType,
  ] = useState(
    'No shuffle'
  );

  const [
    isRuleBased,
    setIsRuleBased,
  ] = useState(false);

  const [
    ruleSetList,
    setRuleSetList,
  ] = useState([]);

  const [
    ruleSetLoading,
    setRuleSetLoading,
  ] = useState(false);

  const [
    ruleSetPage,
    setRuleSetPage,
  ] = useState(1);

  const [
    ruleSetPagination,
    setRuleSetPagination,
  ] = useState({
    current_page: 1,
    per_page: 10,
    total_items: 0,
    total_pages: 1,
    has_next_page: false,
    has_previous_page: false,
  });

  /*
   * IMPORTANT:
   *
   * These are UI-only backups.
   *
   * When switching:
   *
   * manual -> rule-based
   *
   * the old question-bank-backed sections remain available here.
   * Nothing gets deleted from the backend.
   *
   * When switching back:
   *
   * rule-based -> manual
   *
   * those previous manual sections can be restored.
   */
  const [
    manualSectionsBackup,
    setManualSectionsBackup,
  ] = useState(null);

  const [
    ruleBasedSectionsBackup,
    setRuleBasedSectionsBackup,
  ] = useState(null);

  const [
    formData,
    setFormData,
  ] = useState({
    test_id:
      id,

    assessmentType:
      'single',

    end_date:
      '',

    start_date:
      '',

    institute_id:
      '',

    isActive:
      true,

    test_name:
      '',

    result_display_type:
      '',

    shuffle_rule:
      '',

    status:
      1,

    assessment_information:
      '',

    sections:
      [],

    is_mock_test:
      false,

    exam_type_weightage_id:
      null,

    subscription_id:
      '',
  });

  const sectionTypes = [
    {
      id: 1,
      label:
        'Coding',
      value:
        'coding',
    },

    {
      id: 2,
      label:
        'Non-Coding',
      value:
        'non-coding',
    },

    {
      id: 3,
      label:
        'Psychometric Questions',
      value:
        'psycometric',
    },
  ];

  const getManualSectionTemplate =
    () => ({
      id:
        uuidv4(),

      section_name:
        '',

      section_type:
        '',

      question_selection_rule:
        'manual',

      level1:
        '',

      level2:
        '',

      total_question_no:
        '',

      total_marks:
        '',

      duration:
        '',

      questions:
        [],

      question_type:
        [],

      selectedTypes:
        [],

      total_marks_auto:
        '',

      easy_question_no:
        0,

      medium_question_no:
        0,

      hard_question_no:
        0,

      difficulty_counts:
      {
        Easy: 0,
        Medium: 0,
        Hard: 0,
      },

      level1Options:
        level1Options,

      level2Options:
        [],

      level1Loading:
        false,
    });

  const getRuleBasedSectionTemplate =
    (
      overrides = {}
    ) => ({
      id:
        uuidv4(),

      section_no:
        null,

      section_name:
        'Aptitude (Rule Based)',

      section_type:
        'non-coding',

      question_selection_rule:
        'rule_based',

      level1:
        null,

      level2:
        null,

      total_question_no:
        '',

      total_marks:
        '',

      duration:
        '',

      questions:
        [],

      question_type:
        [],

      selectedTypes:
        [],

      total_marks_auto:
        '',

      level1Options:
        [],

      level2Options:
        [],

      level1Loading:
        false,

      easy_question_no:
        0,

      medium_question_no:
        0,

      hard_question_no:
        0,

      difficulty_counts:
      {
        Easy: 0,
        Medium: 0,
        Hard: 0,
      },

      rule_set_uuid:
        null,

      /*
       * UI-only full rule-set object.
       * Never sent to editTest API.
       */
      selectedRuleSet:
        null,

      /*
       * UI-only.
       * Used for "Currently Assigned".
       */
      original_rule_set_uuid:
        null,

      ...overrides,
    });

  // ================================================================
  // DIFFICULTY HELPERS
  // ================================================================

  const normalizeDifficultyName =
    (
      value
    ) => {
      if (
        value ===
        null ||
        value ===
        undefined ||
        value ===
        ''
      ) {
        return null;
      }

      if (
        typeof value ===
        'object'
      ) {
        const objectName =
          value?.name ||
          value?.difficulty ||
          value?.difficulty_name;

        return objectName
          ? normalizeDifficultyName(
            objectName
          )
          : null;
      }

      const text =
        String(
          value
        ).trim();

      if (!text) {
        return null;
      }

      const lower =
        text.toLowerCase();

      if (
        lower ===
        '1' ||
        lower ===
        'easy'
      ) {
        return 'Easy';
      }

      if (
        lower ===
        '2' ||
        lower ===
        'medium'
      ) {
        return 'Medium';
      }

      if (
        lower ===
        '3' ||
        lower ===
        'hard'
      ) {
        return 'Hard';
      }

      return (
        text
          .charAt(0)
          .toUpperCase() +
        text
          .slice(1)
          .toLowerCase()
      );
    };

  const calculateDifficultyCounts =
    (
      questions = []
    ) => {
      const counts =
      {
        Easy: 0,
        Medium: 0,
        Hard: 0,
      };

      const countQuestion =
        (
          question
        ) => {
          if (
            !question ||
            typeof question !==
            'object'
          ) {
            return;
          }

          const groupedChildren =
            question.type ===
              'grouped' &&
              Array.isArray(
                question
                  .child_questions
              )
              ? question
                .child_questions
              : [];

          if (
            groupedChildren.length >
            0
          ) {
            groupedChildren.forEach(
              countQuestion
            );

            return;
          }

          const difficulty =
            normalizeDifficultyName(
              question.difficulty ??
              question
                ?.coding_details
                ?.difficulty ??
              question
                ?.difficulty_ref
                ?.name ??
              question
                ?.difficultyDetails
                ?.name
            );

          if (
            difficulty ===
            'Easy'
          ) {
            counts.Easy +=
              1;
          }

          if (
            difficulty ===
            'Medium'
          ) {
            counts.Medium +=
              1;
          }

          if (
            difficulty ===
            'Hard'
          ) {
            counts.Hard +=
              1;
          }
        };

      if (
        Array.isArray(
          questions
        )
      ) {
        questions.forEach(
          countQuestion
        );
      }

      return counts;
    };

  const withDifficultyCounts =
    (
      section = {}
    ) => {
      const questions =
        Array.isArray(
          section?.questions
        )
          ? section.questions
          : [];

      const calculated =
        calculateDifficultyCounts(
          questions
        );

      const hasExplicitCounts =
        section
          ?.easy_question_no !==
        undefined ||
        section
          ?.medium_question_no !==
        undefined ||
        section
          ?.hard_question_no !==
        undefined ||
        section
          ?.difficulty_counts !==
        undefined;

      const counts =
        hasExplicitCounts
          ? {
            Easy:
              Number(
                section
                  ?.easy_question_no ??
                section
                  ?.difficulty_counts
                  ?.Easy ??
                calculated.Easy ??
                0
              ),

            Medium:
              Number(
                section
                  ?.medium_question_no ??
                section
                  ?.difficulty_counts
                  ?.Medium ??
                calculated.Medium ??
                0
              ),

            Hard:
              Number(
                section
                  ?.hard_question_no ??
                section
                  ?.difficulty_counts
                  ?.Hard ??
                calculated.Hard ??
                0
              ),
          }
          : calculated;

      return {
        ...section,

        easy_question_no:
          Number.isFinite(
            counts.Easy
          )
            ? counts.Easy
            : 0,

        medium_question_no:
          Number.isFinite(
            counts.Medium
          )
            ? counts.Medium
            : 0,

        hard_question_no:
          Number.isFinite(
            counts.Hard
          )
            ? counts.Hard
            : 0,

        difficulty_counts:
        {
          Easy:
            Number.isFinite(
              counts.Easy
            )
              ? counts.Easy
              : 0,

          Medium:
            Number.isFinite(
              counts.Medium
            )
              ? counts.Medium
              : 0,

          Hard:
            Number.isFinite(
              counts.Hard
            )
              ? counts.Hard
              : 0,
        },
      };
    };

  const getRuleSetTotals =
    (
      ruleSet
    ) => {
      if (!ruleSet) {
        return {
          totalQuestions:
            0,

          totalMarks:
            0,

          difficultyCounts:
          {
            Easy: 0,
            Medium: 0,
            Hard: 0,
          },
        };
      }

      const rules =
        Array.isArray(
          ruleSet.rules
        )
          ? ruleSet.rules
          : [];

      const calculatedQuestions =
        rules.reduce(
          (
            sum,
            rule
          ) =>
            sum +
            Number(
              rule.question_count ||
              0
            ),
          0
        );

      const totalQuestions =
        Number(
          ruleSet
            .total_questions_to_select ??
          ruleSet
            .total_question_count ??
          calculatedQuestions ??
          0
        );

      const calculatedMarks =
        rules.reduce(
          (
            sum,
            rule
          ) =>
            sum +
            (
              Number(
                rule.question_count ||
                0
              ) *
              Number(
                rule.marks_per_question ??
                1
              )
            ),
          0
        );

      const totalMarks =
        Number(
          ruleSet.total_marks ??
          calculatedMarks ??
          totalQuestions
        );

      const difficultyCounts =
      {
        Easy: 0,
        Medium: 0,
        Hard: 0,
      };

      rules.forEach(
        (
          rule
        ) => {
          const difficulty =
            normalizeDifficultyName(
              rule.difficulty_name ??
              rule
                ?.difficulty_details
                ?.name ??
              rule.difficulty
            );

          if (
            Object.prototype.hasOwnProperty.call(
              difficultyCounts,
              difficulty
            )
          ) {
            difficultyCounts[
              difficulty
            ] +=
              Number(
                rule.question_count ||
                0
              );
          }
        }
      );

      return {
        totalQuestions,
        totalMarks,
        difficultyCounts,
      };
    };

  // ================================================================
  // EXAM TYPE / MOCK HELPERS
  // ================================================================

  const getMockWeightageId =
    (
      list =
        examTypeWeightages
    ) => {
      const mockRow =
        list.find(
          (
            item
          ) =>
            String(
              item.exam_type ||
              ''
            )
              .trim()
              .toLowerCase() ===
            'mock_test'
        );

      return mockRow?.id ??
        null;
    };

  const isMockWeightageId =
    (
      value,
      list =
        examTypeWeightages
    ) => {
      if (
        value === null ||
        value === undefined ||
        value === ''
      ) {
        return false;
      }

      const row =
        list.find(
          (
            item
          ) =>
            Number(
              item.id
            ) ===
            Number(
              value
            )
        );

      return (
        String(
          row?.exam_type ||
          ''
        )
          .trim()
          .toLowerCase() ===
        'mock_test'
      );
    };

  const buildWeightageOptions =
    () => [
      {
        id:
          'NO_WEIGHTAGE',

        name:
          'No Weightage',
      },

      ...examTypeWeightages.map(
        (
          item
        ) => ({
          id:
            item.id,

          name:
            `${item.exam_type_label || item.exam_type} (${item.weightage}%)`,

          raw:
            item,
        })
      ),
    ];

  const handleWeightageChange =
    (
      value
    ) => {
      const selected =
        Array.isArray(
          value
        )
          ? value[0]
          : value;

      const normalizedValue =
        selected ===
          undefined ||
          selected ===
          null ||
          selected ===
          '' ||
          selected ===
          'NO_WEIGHTAGE'
          ? null
          : Number(
            selected
          );

      setFormData(
        (
          previous
        ) => ({
          ...previous,

          exam_type_weightage_id:
            normalizedValue,

          is_mock_test:
            isMockWeightageId(
              normalizedValue
            ),
        })
      );
    };

  const handleMockToggle =
    () => {
      setFormData(
        (
          previous
        ) => {
          const nextMock =
            !previous
              .is_mock_test;

          const mockWeightageId =
            getMockWeightageId();

          return {
            ...previous,

            is_mock_test:
              nextMock,

            exam_type_weightage_id:
              nextMock
                ? mockWeightageId
                : null,
          };
        }
      );
    };

  // ================================================================
  // INITIAL DATA
  // ================================================================

  useEffect(() => {
    (
      async () => {
        await fetchInstitutesData();

        const weightageList =
          await fetchExamTypeWeightageList();

        await fetchAssessmentAndLevels(
          weightageList
        );

        await fetchSubscriptionsList();
      }
    )();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // ================================================================
  // RULE SET LIST
  // ================================================================

  useEffect(() => {
    if (!isRuleBased) {
      return;
    }

    (
      async function loadRuleSets() {
        setRuleSetLoading(
          true
        );

        try {
          const response =
            await fetchRuleSetList({
              page:
                ruleSetPage,

              institute_id:
                formData.institute_id ||
                undefined,
            });

          const rows =
            Array.isArray(
              response?.data
            )
              ? response.data
              : [];

          setRuleSetList(
            rows
          );

          if (
            response?.pagination
          ) {
            setRuleSetPagination(
              response.pagination
            );
          }

          /*
           * Hydrate each section's selectedRuleSet stub if that UUID
           * exists on the currently-loaded rule-set page.
           */
          setFormData(
            (
              previous
            ) => ({
              ...previous,

              sections:
                (
                  previous.sections ||
                  []
                ).map(
                  (
                    section
                  ) => {
                    if (
                      !section
                        ?.rule_set_uuid
                    ) {
                      return section;
                    }

                    const match =
                      rows.find(
                        (
                          ruleSet
                        ) =>
                          String(
                            ruleSet.set_uuid
                          ) ===
                          String(
                            section.rule_set_uuid
                          )
                      );

                    if (!match) {
                      return section;
                    }

                    return {
                      ...section,

                      selectedRuleSet:
                        match,
                    };
                  }
                ),
            })
          );
        } catch (
        error
        ) {
          toast.error(
            'Failed to fetch question selection rule sets.'
          );

          setRuleSetList(
            []
          );
        } finally {
          setRuleSetLoading(
            false
          );
        }
      }
    )();
  }, [
    isRuleBased,
    ruleSetPage,
    formData.institute_id,
  ]);

  const fetchInstitutesData =
    async () => {
      try {
        const {
          data,
        } =
          await fetchInstitutes();

        const options =
          data?.rows?.map(
            (
              institute
            ) => ({
              id:
                institute.child_institute_id,

              name:
                institute.name,

              is_personal_subscription:
                institute.is_personal_subscription,
            })
          ) ||
          [];

        setInstitutes([
          {
            id: 0,
            name:
              'Global',

            is_personal_subscription:
              false,
          },

          ...options,
        ]);
      } catch (
      error
      ) {
        toast.error(
          'Failed to fetch institutes'
        );
      }
    };

  const fetchExamTypeWeightageList =
    async () => {
      try {
        const response =
          await getExamTypeWeightages();

        const list =
          Array.isArray(
            response?.data
          )
            ? response.data
            : [];

        setExamTypeWeightages(
          list
        );

        return list;
      } catch (
      error
      ) {
        toast.error(
          'Failed to fetch exam type weightages'
        );

        setExamTypeWeightages(
          []
        );

        return [];
      }
    };

  const fetchSubscriptionsList =
    async () => {
      try {
        const subscriptions =
          await getAllSubscriptions();

        setSubscriptionsList(
          (
            subscriptions.data ||
            []
          ).map(
            (
              subscription
            ) => ({
              id:
                subscription.id,

              name:
                subscription.name,
            })
          )
        );
      } catch (
      error
      ) {
        toast.error(
          'Failed to fetch subscriptions'
        );
      }
    };

  // ================================================================
  // HYDRATE EXISTING ASSESSMENT
  // ================================================================

  const fetchAssessmentAndLevels =
    async (
      weightageList = []
    ) => {
      setPageLoading(
        true
      );

      const token =
        localStorage.getItem(
          'access_token'
        );

      try {
        const levelResponse =
          await fetch(
            `${VITE_BASE_URL}/child-institutes/all-levels`,
            {
              headers:
              {
                'Content-Type':
                  'application/json',

                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        const levelData =
          await levelResponse.json();

        const levelOneOptions =
          Array.isArray(
            levelData
              ?.data
              ?.tree
          )
            ? levelData.data.tree.map(
              (
                node
              ) => ({
                id:
                  node.id ||
                  Date.now() +
                  Math.random(),

                name:
                  node.name ||
                  '',
              })
            )
            : [];

        setLevel1Options(
          levelOneOptions
        );

        const {
          data,
        } =
          await getAssessmentById(
            id
          );

        const assessmentData =
          data?.[0];

        if (
          !assessmentData
        ) {
          toast.error(
            'No assessment data found'
          );

          return;
        }

        setShuffleType(
          assessmentData.shuffle_rule ||
          'No shuffle'
        );

        const existingWeightageId =
          assessmentData
            .exam_type_weightage_id ===
            undefined ||
            assessmentData
              .exam_type_weightage_id ===
            null ||
            assessmentData
              .exam_type_weightage_id ===
            ''
            ? null
            : Number(
              assessmentData
                .exam_type_weightage_id
            );

        const mockFromWeightage =
          isMockWeightageId(
            existingWeightageId,
            weightageList
          );

        const hydratedFormData =
        {
          test_id:
            assessmentData.test_id,

          assessmentType:
            assessmentData.assessmentType ||
            'single',

          end_date:
            assessmentData.end_date
              ? new Date(
                assessmentData.end_date
              )
                .toISOString()
                .slice(
                  0,
                  16
                )
              : '',

          start_date:
            assessmentData.start_date
              ? new Date(
                assessmentData.start_date
              )
                .toISOString()
                .slice(
                  0,
                  16
                )
              : '',

          institute_id:
            assessmentData.institute_id,

          isActive:
            assessmentData.isActive,

          test_name:
            assessmentData.name,

          result_display_type:
            assessmentData.result_rule,

          shuffle_rule:
            assessmentData.shuffle_rule,

          status:
            assessmentData.status,

          assessment_information:
            assessmentData.assessment_information ||
            '',

          subscription_id:
            assessmentData
              ?.subscription
              ?.id
              ? [
                assessmentData
                  .subscription
                  .id,
              ]
              : [],

          is_mock_test:
            mockFromWeightage ||
            !!assessmentData.is_mock_test,

          exam_type_weightage_id:
            existingWeightageId,

          sections:
            [],
        };

        // ============================================================
        // HYDRATE OLD / MANUAL QUESTION BANK
        // ============================================================

        const manualSections =
          [];

        for (
          const questionBank of
          assessmentData.test_question_bank ||
          []
        ) {
          const bankSections =
            Array.isArray(
              questionBank.test_questions
            )
              ? questionBank.test_questions
              : [];

          for (
            const sectionParam of
            bankSections
          ) {
            let totalQuestionCount =
              0;

            if (
              Array.isArray(
                sectionParam.questions
              )
            ) {
              sectionParam.questions.forEach(
                (
                  question
                ) => {
                  if (
                    question.type ===
                    'grouped' &&
                    Array.isArray(
                      question.child_questions
                    ) &&
                    question
                      .child_questions
                      .length >
                    0
                  ) {
                    totalQuestionCount +=
                      question
                        .child_questions
                        .length;
                  } else {
                    totalQuestionCount +=
                      1;
                  }
                }
              );
            }

            manualSections.push(
              withDifficultyCounts({
                id:
                  uuidv4(),

                uuid:
                  sectionParam.uuid,

                section_name:
                  sectionParam.section_name ||
                  '',

                section_type:
                  sectionParam.section_type ||
                  '',

                question_selection_rule:
                  sectionParam.selection_type ||
                  'manual',

                level1:
                  sectionParam.level1 ||
                  '',

                level2:
                  sectionParam.level2 ||
                  '',

                level3:
                  sectionParam.level3 ??
                  null,

                level4:
                  sectionParam.level4 ??
                  null,

                total_question_no:
                  sectionParam.question_no ??
                  totalQuestionCount,

                total_marks:
                  sectionParam.marks ||
                  0,

                duration:
                  sectionParam.duration ||
                  '',

                questions:
                  sectionParam.questions ||
                  [],

                question_type:
                  sectionParam.question_type ||
                  [],

                selectedTypes:
                  sectionParam.selectedTypes ||
                  [],

                total_marks_auto:
                  sectionParam.total_marks_auto ||
                  '',

                complexity:
                  sectionParam.complexity ??
                  null,

                easy_question_no:
                  sectionParam.easy_question_no ??
                  sectionParam
                    ?.difficulty_counts
                    ?.Easy,

                medium_question_no:
                  sectionParam.medium_question_no ??
                  sectionParam
                    ?.difficulty_counts
                    ?.Medium,

                hard_question_no:
                  sectionParam.hard_question_no ??
                  sectionParam
                    ?.difficulty_counts
                    ?.Hard,

                difficulty_counts:
                  sectionParam.difficulty_counts ||
                  undefined,

                level1Options:
                  levelOneOptions,

                level2Options:
                  [],

                level1Loading:
                  false,
              })
            );
          }
        }

        const hydratedManualSections =
          await Promise.all(
            manualSections.map(
              async (
                section
              ) => {
                if (
                  section.section_type ===
                  'non-coding' &&
                  section.level1
                ) {
                  try {
                    const levelTwoResponse =
                      await fetch(
                        `${VITE_BASE_URL}/child-institutes/get-level?level_id=${section.level1}`,
                        {
                          method:
                            'GET',

                          headers:
                          {
                            'Content-Type':
                              'application/json',

                            Authorization:
                              `Bearer ${token}`,
                          },
                        }
                      );

                    const levelTwoData =
                      await levelTwoResponse.json();

                    const options =
                      levelTwoData
                        ?.data
                        ?.[0]
                        ?.sublevels
                        ?.map(
                          (
                            level
                          ) => ({
                            id:
                              level.id,

                            name:
                              level.name,
                          })
                        ) ||
                      [];

                    return {
                      ...section,

                      level2Options:
                        options,

                      level1Loading:
                        false,
                    };
                  } catch (
                  error
                  ) {
                    return {
                      ...section,

                      level2Options:
                        [],

                      level1Loading:
                        false,
                    };
                  }
                }

                return {
                  ...section,

                  level2Options:
                    [],

                  level1Loading:
                    false,
                };
              }
            )
          );

        // ============================================================
        // RULE-BASED DETECTION
        // ============================================================

        const isRuleBasedTest =
          !!(
            assessmentData.is_rule_based ||
            assessmentData.question_selection_rule ===
            'automated' ||
            assessmentData.question_selection_rule ===
            'rule_based' ||
            assessmentData.question_selection_rule_uuid ||
            (
              Array.isArray(
                assessmentData.rule_based_sections
              ) &&
              assessmentData
                .rule_based_sections
                .length >
              0
            ) ||
            (
              Array.isArray(
                assessmentData.section_rule_mappings
              ) &&
              assessmentData
                .section_rule_mappings
                .length >
              0
            )
          );

        if (
          isRuleBasedTest
        ) {
          // ==========================================================
          // NEW MULTI-SECTION RESPONSE
          // ==========================================================

          const apiRuleSections =
            (
              Array.isArray(
                assessmentData.rule_based_sections
              ) &&
                assessmentData
                  .rule_based_sections
                  .length >
                0
                ? assessmentData.rule_based_sections
                : null
            ) ||
            (
              Array.isArray(
                assessmentData.section_rule_mappings
              ) &&
                assessmentData
                  .section_rule_mappings
                  .length >
                0
                ? assessmentData.section_rule_mappings
                : null
            ) ||
            (
              Array.isArray(
                assessmentData.sections
              ) &&
                assessmentData
                  .sections
                  .length >
                0
                ? assessmentData.sections
                : null
            );

          let hydratedRuleSections =
            [];

          if (
            apiRuleSections &&
            apiRuleSections.length >
            0
          ) {
            hydratedRuleSections =
              apiRuleSections.map(
                (
                  section,
                  index
                ) => {
                  const ruleSummary =
                    section.rule_summary ||
                    {};

                  const ruleDetails =
                    Array.isArray(
                      section.rule_details
                    )
                      ? section.rule_details
                      : (
                        Array.isArray(
                          ruleSummary.rules
                        )
                          ? ruleSummary.rules
                          : []
                      );

                  const ruleUuid =
                    section.rule_set_uuid ||
                    section.question_selection_rule_uuid ||
                    ruleSummary.set_uuid ||
                    null;

                  const questionCount =
                    Number(
                      section.total_question_no ??
                      section.question_no ??
                      ruleSummary.total_question_count ??
                      0
                    );

                  const totalMarks =
                    Number(
                      section.total_marks ??
                      section.marks ??
                      ruleSummary.total_marks ??
                      0
                    );

                  const selectedRuleSet =
                    ruleUuid
                      ? {
                        set_uuid:
                          ruleUuid,

                        set_name:
                          section.rule_set_name ||
                          ruleSummary.set_name ||
                          'Loading rule set…',

                        total_questions_to_select:
                          questionCount,

                        total_question_count:
                          questionCount,

                        total_marks:
                          ruleSummary.total_marks ??
                          totalMarks,

                        rules:
                          ruleDetails,
                      }
                      : null;

                  return getRuleBasedSectionTemplate({
                    id:
                      section.id ||
                      uuidv4(),

                    section_no:
                      Number(
                        section.section_no ||
                        index + 1
                      ),

                    section_name:
                      section.section_name ||
                      `Rule Based Section ${index + 1}`,

                    section_type:
                      'non-coding',

                    question_selection_rule:
                      'rule_based',

                    rule_set_uuid:
                      ruleUuid,

                    original_rule_set_uuid:
                      ruleUuid,

                    selectedRuleSet,

                    duration:
                      section.duration ??
                      '',

                    total_marks:
                      totalMarks ||
                      '',

                    total_question_no:
                      questionCount ||
                      '',

                    easy_question_no:
                      Number(
                        section.easy_question_no ??
                        ruleSummary.easy_question_no ??
                        section
                          ?.difficulty_counts
                          ?.Easy ??
                        0
                      ),

                    medium_question_no:
                      Number(
                        section.medium_question_no ??
                        ruleSummary.medium_question_no ??
                        section
                          ?.difficulty_counts
                          ?.Medium ??
                        0
                      ),

                    hard_question_no:
                      Number(
                        section.hard_question_no ??
                        ruleSummary.hard_question_no ??
                        section
                          ?.difficulty_counts
                          ?.Hard ??
                        0
                      ),

                    difficulty_counts:
                      section.difficulty_counts ||
                      ruleSummary.difficulty_counts ||
                      {
                        Easy:
                          0,

                        Medium:
                          0,

                        Hard:
                          0,
                      },
                  });
                }
              );
          } else {
            // ========================================================
            // LEGACY SINGLE-RULE RESPONSE
            // ========================================================

            const summary =
              assessmentData.question_selection_rule_summary ||
              {};

            const ruleDetails =
              Array.isArray(
                assessmentData.question_selection_rule_details
              )
                ? assessmentData.question_selection_rule_details
                : [];

            const ruleUuid =
              assessmentData.question_selection_rule_uuid ||
              summary.set_uuid ||
              null;

            const totalQuestions =
              Number(
                summary.total_question_count ??
                assessmentData.total_question_no ??
                ruleDetails.reduce(
                  (
                    sum,
                    rule
                  ) =>
                    sum +
                    Number(
                      rule.question_count ||
                      0
                    ),
                  0
                )
              );

            const calculatedMarks =
              ruleDetails.reduce(
                (
                  sum,
                  rule
                ) =>
                  sum +
                  (
                    Number(
                      rule.question_count ||
                      0
                    ) *
                    Number(
                      rule.marks_per_question ??
                      1
                    )
                  ),
                0
              );

            const totalMarks =
              Number(
                assessmentData.total_marks ??
                summary.total_marks ??
                calculatedMarks ??
                totalQuestions
              );

            hydratedRuleSections =
              [
                getRuleBasedSectionTemplate({
                  section_no:
                    1,

                  section_name:
                    'Aptitude (Rule Based)',

                  rule_set_uuid:
                    ruleUuid,

                  original_rule_set_uuid:
                    ruleUuid,

                  duration:
                    assessmentData.duration ||
                    '',

                  total_marks:
                    totalMarks ||
                    '',

                  total_question_no:
                    totalQuestions ||
                    '',

                  easy_question_no:
                    Number(
                      summary.easy_question_no ||
                      0
                    ),

                  medium_question_no:
                    Number(
                      summary.medium_question_no ||
                      0
                    ),

                  hard_question_no:
                    Number(
                      summary.hard_question_no ||
                      0
                    ),

                  difficulty_counts:
                    summary.difficulty_counts ||
                    {
                      Easy:
                        0,

                      Medium:
                        0,

                      Hard:
                        0,
                    },

                  selectedRuleSet:
                    ruleUuid
                      ? {
                        set_uuid:
                          ruleUuid,

                        set_name:
                          summary.set_name ||
                          'Loading rule set…',

                        total_questions_to_select:
                          totalQuestions,

                        total_question_count:
                          totalQuestions,

                        total_marks:
                          totalMarks,

                        rules:
                          ruleDetails,
                      }
                      : null,
                }),
              ];
          }

          setIsRuleBased(
            true
          );

          setRuleBasedSectionsBackup(
            hydratedRuleSections
          );

          /*
           * Important for manual -> rule-based converted tests:
           * test_question_bank may still be returned by getTest.
           * Keep it locally so user can switch back to manual.
           */
          setManualSectionsBackup(
            hydratedManualSections.length >
              0
              ? hydratedManualSections
              : null
          );

          hydratedFormData.sections =
            hydratedRuleSections;
        } else {
          setIsRuleBased(
            false
          );

          setManualSectionsBackup(
            hydratedManualSections
          );

          setRuleBasedSectionsBackup(
            null
          );

          hydratedFormData.sections =
            hydratedManualSections.length >
              0
              ? hydratedManualSections
              : [
                {
                  ...getManualSectionTemplate(),

                  level1Options:
                    levelOneOptions,
                },
              ];
        }

        setFormData(
          hydratedFormData
        );
      } catch (
      error
      ) {
        console.error(
          'EditTest hydration error:',
          error
        );

        toast.error(
          'Failed to fetch test or levels'
        );
      } finally {
        setPageLoading(
          false
        );
      }
    };

  // ================================================================
  // BASIC HELPERS
  // ================================================================

  function checkSelectedInstitutePersonalSubOrNot() {
    const targetInstitute =
      institutes.find(
        (
          institute
        ) =>
          Number(
            institute.id
          ) ===
          Number(
            formData.institute_id
          )
      );

    return !!targetInstitute
      ?.is_personal_subscription;
  }

  const handleSectionChange =
    (
      index,
      key,
      value
    ) => {
      if (
        index ===
        -1
      ) {
        setFormData(
          (
            previous
          ) => ({
            ...previous,

            [key]:
              value,
          })
        );

        return;
      }

      setFormData(
        (
          previous
        ) => {
          const updatedSections =
            [
              ...(
                previous.sections ||
                []
              ),
            ];

          updatedSections[
            index
          ] =
          {
            ...updatedSections[
            index
            ],

            [key]:
              value,
          };

          return {
            ...previous,

            sections:
              updatedSections,
          };
        }
      );
    };

  const handleRuleSectionChange =
    (
      index,
      key,
      value
    ) => {
      setFormData(
        (
          previous
        ) => {
          const updatedSections =
            [
              ...(
                previous.sections ||
                []
              ),
            ];

          updatedSections[
            index
          ] =
          {
            ...updatedSections[
            index
            ],

            [key]:
              value,
          };

          return {
            ...previous,

            sections:
              updatedSections,
          };
        }
      );
    };

  // ================================================================
  // MANUAL SECTION LEVELS
  // ================================================================

  const handleLevel1Select =
    async (
      index,
      selectedLevel1
    ) => {
      setFormData(
        (
          previous
        ) => {
          const updatedSections =
            [
              ...previous.sections,
            ];

          updatedSections[
            index
          ] =
          {
            ...updatedSections[
            index
            ],

            level1:
              selectedLevel1,

            level2:
              '',

            level2Options:
              [],

            level1Loading:
              true,
          };

          return {
            ...previous,

            sections:
              updatedSections,
          };
        }
      );

      try {
        const token =
          localStorage.getItem(
            'access_token'
          );

        const response =
          await fetch(
            `${VITE_BASE_URL}/child-institutes/get-level?level_id=${selectedLevel1}`,
            {
              method:
                'GET',

              headers:
              {
                'Content-Type':
                  'application/json',

                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        const data =
          await response.json();

        const options =
          data
            ?.data
            ?.[0]
            ?.sublevels
            ?.map(
              (
                level
              ) => ({
                id:
                  level.id,

                name:
                  level.name,
              })
            ) ||
          [];

        setFormData(
          (
            previous
          ) => {
            const updatedSections =
              [
                ...previous.sections,
              ];

            updatedSections[
              index
            ] =
            {
              ...updatedSections[
              index
              ],

              level1:
                selectedLevel1,

              level2:
                '',

              level2Options:
                options,

              level1Loading:
                false,
            };

            return {
              ...previous,

              sections:
                updatedSections,
            };
          }
        );
      } catch (
      error
      ) {
        setFormData(
          (
            previous
          ) => {
            const updatedSections =
              [
                ...previous.sections,
              ];

            updatedSections[
              index
            ] =
            {
              ...updatedSections[
              index
              ],

              level1Loading:
                false,
            };

            return {
              ...previous,

              sections:
                updatedSections,
            };
          }
        );
      }
    };

  const handleLevel2Select =
    (
      index,
      selectedLevel2
    ) => {
      handleSectionChange(
        index,
        'level2',
        selectedLevel2
      );
    };

  // ================================================================
  // ADD / REMOVE SECTIONS
  // ================================================================

  const addNewSection =
    () => {
      setFormData(
        (
          previous
        ) => ({
          ...previous,

          sections:
            [
              ...previous.sections,

              getManualSectionTemplate(),
            ],
        })
      );
    };

  const addNewRuleBasedSection =
    () => {
      setFormData(
        (
          previous
        ) => {
          const nextNumber =
            (
              previous.sections
                ?.length ||
              0
            ) +
            1;

          return {
            ...previous,

            sections:
              [
                ...(
                  previous.sections ||
                  []
                ),

                getRuleBasedSectionTemplate({
                  section_no:
                    nextNumber,

                  section_name:
                    `Rule Based Section ${nextNumber}`,
                }),
              ],
          };
        }
      );
    };

  const removeSection =
    (
      index
    ) => {
      if (
        formData.sections.length <=
        1
      ) {
        toast.error(
          'At least one section is required.'
        );

        return;
      }

      setFormData(
        (
          previous
        ) => ({
          ...previous,

          sections:
            previous.sections
              .filter(
                (
                  _,
                  currentIndex
                ) =>
                  currentIndex !==
                  index
              )
              .map(
                (
                  section,
                  currentIndex
                ) =>
                  isRuleBased
                    ? {
                      ...section,

                      section_no:
                        currentIndex +
                        1,
                    }
                    : section
              ),
        })
      );
    };

  // ================================================================
  // RULE MODE TOGGLE
  // ================================================================

  const handleRuleBasedToggle =
    () => {
      setIsRuleBased(
        (
          previousIsRuleBased
        ) => {
          const next =
            !previousIsRuleBased;

          if (next) {
            /*
             * Manual -> rule-based.
             *
             * Preserve manual UI state.
             * The actual old DB question bank remains untouched too.
             */
            setManualSectionsBackup(
              formData.sections
            );

            const sectionsToRestore =
              Array.isArray(
                ruleBasedSectionsBackup
              ) &&
                ruleBasedSectionsBackup.length >
                0
                ? ruleBasedSectionsBackup
                : [
                  getRuleBasedSectionTemplate({
                    section_no:
                      1,
                  }),
                ];

            setFormData(
              (
                previous
              ) => ({
                ...previous,

                sections:
                  sectionsToRestore,
              })
            );
          } else {
            /*
             * Rule-based -> manual.
             */
            setRuleBasedSectionsBackup(
              formData.sections
            );

            const sectionsToRestore =
              Array.isArray(
                manualSectionsBackup
              ) &&
                manualSectionsBackup.length >
                0
                ? manualSectionsBackup
                : [
                  getManualSectionTemplate(),
                ];

            setFormData(
              (
                previous
              ) => ({
                ...previous,

                sections:
                  sectionsToRestore,
              })
            );
          }

          setRuleSetPage(
            1
          );

          return next;
        }
      );
    };

  // ================================================================
  // SELECT RULE SET FOR ONE SECTION
  // ================================================================

  const handleSelectRuleSet =
    (
      sectionIndex,
      ruleSet
    ) => {
      const {
        totalQuestions,
        totalMarks,
        difficultyCounts,
      } =
        getRuleSetTotals(
          ruleSet
        );

      setFormData(
        (
          previous
        ) => {
          const updatedSections =
            [
              ...(
                previous.sections ||
                []
              ),
            ];

          updatedSections[
            sectionIndex
          ] =
          {
            ...updatedSections[
            sectionIndex
            ],

            section_no:
              sectionIndex +
              1,

            section_type:
              'non-coding',

            question_selection_rule:
              'rule_based',

            level1:
              null,

            level2:
              null,

            level1Options:
              [],

            level2Options:
              [],

            rule_set_uuid:
              ruleSet.set_uuid,

            selectedRuleSet:
              ruleSet,

            total_question_no:
              Number(
                totalQuestions ||
                0
              ),

            total_marks:
              Number(
                totalMarks ||
                0
              ),

            easy_question_no:
              difficultyCounts.Easy,

            medium_question_no:
              difficultyCounts.Medium,

            hard_question_no:
              difficultyCounts.Hard,

            difficulty_counts:
              difficultyCounts,

            questions:
              [],
          };

          return {
            ...previous,

            sections:
              updatedSections,
          };
        }
      );
    };

  // ================================================================
  // MANUAL QUESTION POPUPS
  // ================================================================

  const handleChooseQueston =
    (
      index
    ) => {
      const payload =
        generatePayload();

      setPopupData({
        ...payload,

        sectionIndex:
          index,

        questions:
          payload.sections
            ?.[index]
            ?.questions ||
          [],
      });

      const rule =
        payload.sections[
          index
        ].question_selection_rule;

      if (
        rule ===
        'manual'
      ) {
        setShowAutoSelectionSection(
          (
            previous
          ) =>
            previous.filter(
              (
                item
              ) =>
                item !==
                index
            )
        );

        setShowPopup(
          true
        );
      } else {
        setShowAutoSelectionSection(
          (
            previous
          ) =>
            previous.includes(
              index
            )
              ? previous
              : [
                ...previous,
                index,
              ]
        );

        setShowPopup(
          false
        );
      }
    };

  const handleChallengeQuestionsShow =
    (
      index
    ) => {
      setChallengePopupSectionIndex(
        index
      );

      setChallengeQuestionsShow(
        true
      );
    };

  const handlePsycometricQuestionsShow =
    (
      index
    ) => {
      setPsycometricPopupSectionIndex(
        index
      );

      setPsycometricQuestionPopupOpen(
        true
      );
    };

  const handelClose =
    (
      result,
      type
    ) => {
      setShowPopup(
        false
      );

      setChallengeQuestionsShow(
        false
      );

      setPsycometricQuestionPopupOpen(
        false
      );

      if (!result) {
        return;
      }

      setFormData(
        (
          previous
        ) => {
          const updatedSections =
            [
              ...previous.sections,
            ];

          const sectionIndex =
            result.sectionIndex;

          if (
            type ===
            'psycometric'
          ) {
            updatedSections[
              sectionIndex
            ] =
            {
              ...updatedSections[
              sectionIndex
              ],

              questions:
                result.questions,

              total_marks:
                result.questions.length *
                5,

              total_question_no:
                result.questions.length,

              easy_question_no:
                0,

              medium_question_no:
                0,

              hard_question_no:
                0,

              difficulty_counts:
              {
                Easy: 0,
                Medium: 0,
                Hard: 0,
              },
            };
          } else if (
            type ===
            'coding'
          ) {
            const nextQuestions =
              Array.isArray(
                result.questions
              )
                ? result.questions
                : [];

            const difficultyCounts =
              calculateDifficultyCounts(
                nextQuestions
              );

            updatedSections[
              sectionIndex
            ] =
            {
              ...updatedSections[
              sectionIndex
              ],

              questions:
                nextQuestions,

              total_marks:
                result.marks,

              total_question_no:
                result.total_questions,

              easy_question_no:
                difficultyCounts.Easy,

              medium_question_no:
                difficultyCounts.Medium,

              hard_question_no:
                difficultyCounts.Hard,

              difficulty_counts:
                difficultyCounts,
            };
          } else {
            const nextQuestions =
              Array.isArray(
                result.questions
              )
                ? result.questions
                : [];

            const difficultyCounts =
              calculateDifficultyCounts(
                nextQuestions
              );

            updatedSections[
              sectionIndex
            ] =
            {
              ...updatedSections[
              sectionIndex
              ],

              questions:
                nextQuestions,

              total_marks:
                result.marks,

              total_question_no:
                result.total_questions,

              level3:
                result.level3,

              level4:
                result.level4,

              easy_question_no:
                difficultyCounts.Easy,

              medium_question_no:
                difficultyCounts.Medium,

              hard_question_no:
                difficultyCounts.Hard,

              difficulty_counts:
                difficultyCounts,
            };
          }

          return {
            ...previous,

            sections:
              updatedSections,
          };
        }
      );
    };

  const handleAutomaticQuestionData =
    (
      index,
      data
    ) => {
      setFormData(
        (
          previous
        ) => {
          const updatedSections =
            [
              ...previous.sections,
            ];

          const mergedSection =
          {
            ...updatedSections[
            index
            ],

            ...data,
          };

          if (
            Array.isArray(
              data?.questions
            )
          ) {
            const difficultyCounts =
              calculateDifficultyCounts(
                data.questions
              );

            mergedSection.easy_question_no =
              difficultyCounts.Easy;

            mergedSection.medium_question_no =
              difficultyCounts.Medium;

            mergedSection.hard_question_no =
              difficultyCounts.Hard;

            mergedSection.difficulty_counts =
              difficultyCounts;
          }

          updatedSections[
            index
          ] =
            mergedSection;

          return {
            ...previous,

            sections:
              updatedSections,
          };
        }
      );
    };

  // ================================================================
  // PAYLOAD
  // ================================================================

  const generatePayload =
    () => ({
      institute_id:
        formData.institute_id,

      assessmentType:
        formData.sections.length >
          1
          ? 'multiple'
          : 'single',

      test_name:
        formData.test_name,

      question_bank_id:
        formData.question_bank_id ||
        '',

      question_selection_rule:
        isRuleBased
          ? 'rule_based'
          : 'manual',

      result_display_type:
        formData.result_display_type ||
        '',

      start_date:
        formData.start_date,

      end_date:
        formData.end_date,

      test_creater_id:
        userData?.user_id,

      assessment_information:
        formData.assessment_information ||
        '',

      questions:
        formData.questions ||
        [],

      /*
       * Strip rule UI-only state before any API request.
       */
      sections:
        (
          formData.sections ||
          []
        ).map(
          ({
            selectedRuleSet,
            original_rule_set_uuid,
            level1Options,
            level2Options,
            level1Loading,
            ...section
          }) =>
            section
        ),

      shuffle_rule:
        shuffleType,

      subscription_id:
        formData.subscription_id,

      is_mock_test:
        formData.is_mock_test ||
        false,

      exam_type_weightage_id:
        formData.exam_type_weightage_id ===
          undefined ||
          formData.exam_type_weightage_id ===
          null ||
          formData.exam_type_weightage_id ===
          ''
          ? null
          : Number(
            formData.exam_type_weightage_id
          ),
    });

  // ================================================================
  // RULE-BASED VALIDATION
  // ================================================================

  const validateRuleBasedSections =
    () => {
      if (
        !Array.isArray(
          formData.sections
        ) ||
        formData.sections.length ===
        0
      ) {
        toast.error(
          'At least one rule-based section is required.'
        );

        return false;
      }

      for (
        let index = 0;
        index <
        formData.sections.length;
        index += 1
      ) {
        const section =
          formData.sections[
          index
          ];

        if (
          !String(
            section
              ?.section_name ||
            ''
          ).trim()
        ) {
          toast.error(
            `Please enter a name for rule-based section ${index + 1}.`
          );

          return false;
        }

        if (
          String(
            section
              ?.section_type ||
            ''
          )
            .trim()
            .toLowerCase() !==
          'non-coding'
        ) {
          toast.error(
            `Rule-based section ${index + 1} must be non-coding.`
          );

          return false;
        }

        if (
          !section
            ?.rule_set_uuid
        ) {
          toast.error(
            `Please select a question selection rule set for section ${index + 1}.`
          );

          return false;
        }

        if (
          !section
            ?.duration ||
          Number(
            section.duration
          ) <= 0
        ) {
          toast.error(
            `Please provide a valid duration for rule-based section ${index + 1}.`
          );

          return false;
        }
      }

      return true;
    };

  // ================================================================
  // SUBMIT
  // ================================================================

  const handleSubmit =
    async (
      event
    ) => {
      event.preventDefault();

      /*
       * Rule-based update:
       *
       * Do NOT create a test_question_bank.
       *
       * The backend will update exam_section_rule_mappings.
       * Any old question-bank row already attached to this exam remains
       * untouched in the database.
       */
      if (
        isRuleBased
      ) {
        if (
          !validateRuleBasedSections()
        ) {
          setActiveTab(
            'questions'
          );

          return;
        }

        await testUpdateApiCall(
          null
        );

        return;
      }

      const payload =
        generatePayload();

      const questionBankPayload =
      {
        institute_id:
          payload.institute_id,

        test_id:
          id,

        section:
          payload.sections.map(
            (
              section,
              index
            ) => {
              const section_no =
                index + 1;

              const isCoding =
                section.section_type ===
                'coding';

              const isPsycometric =
                section.section_type ===
                'psycometric';

              const isNonCoding =
                section.section_type ===
                'non-coding';

              let questionsField =
                section.questions;

              if (
                isPsycometric
              ) {
                questionsField =
                  Array.isArray(
                    section.questions
                  )
                    ? section.questions.map(
                      (
                        question
                      ) =>
                        typeof question ===
                          'object'
                          ? (
                            question.id ||
                            question.question_id ||
                            question
                          )
                          : question
                    )
                    : [];
              } else if (
                isCoding
              ) {
                questionsField =
                  Array.isArray(
                    section.questions
                  )
                    ? section.questions.map(
                      (
                        question
                      ) => ({
                        id:
                          question.id ||
                          question.question_id ||
                          null,

                        type:
                          question.type ||
                          'static',

                        difficulty:
                          question.difficulty ||
                          'easy',

                        marks:
                          question.marks,

                        negative_marks:
                          question.negative_marks,

                        order_number:
                          question.order_number,
                      })
                    )
                    : [];
              } else if (
                isNonCoding
              ) {
                questionsField =
                  Array.isArray(
                    section.questions
                  )
                    ? section.questions.map(
                      (
                        question
                      ) => ({
                        question_id:
                          question.question_id ||
                          question.id ||
                          null,

                        order:
                          question.order,

                        child_questions:
                          question.child_questions ||
                          null,

                        type:
                          question.type ||
                          'static',

                        difficulty:
                          question.difficulty ||
                          'easy',

                        marks:
                          question.marks,

                        negative_marks:
                          question.negative_marks,

                        order_number:
                          question.order_number,
                      })
                    )
                    : [];
              }

              return {
                uuid:
                  section.uuid ||
                  null,

                selection_type:
                  section.question_selection_rule ||
                  null,

                section_type:
                  section.section_type ||
                  null,

                section_no,

                section_name:
                  section.section_name ||
                  null,

                level1:
                  section.level1 !==
                    undefined
                    ? section.level1
                    : null,

                level2:
                  section.level2 !==
                    undefined
                    ? section.level2
                    : null,

                level3:
                  section.level3 !==
                    undefined
                    ? section.level3
                    : null,

                level4:
                  section.level4 !==
                    undefined
                    ? section.level4
                    : null,

                question_no:
                  section.question_no !==
                    undefined
                    ? section.question_no
                    : section.total_question_no !==
                      undefined
                      ? section.total_question_no
                      : null,

                marks:
                  section.question_selection_rule ===
                    'automatic'
                    ? parseInt(
                      section.total_marks_auto ||
                      0
                    )
                    : parseInt(
                      section.total_marks ||
                      0
                    ),

                duration:
                  section.duration ||
                  null,

                question_type:
                  section.question_selection_rule ===
                    'automatic'
                    ? section.question_type ||
                    null
                    : null,

                complexity:
                  section.question_selection_rule ===
                    'automatic'
                    ? section.complexity ||
                    null
                    : null,

                easy_question_no:
                  section.question_selection_rule ===
                    'automatic'
                    ? section.easy_question_no ||
                    0
                    : null,

                medium_question_no:
                  section.question_selection_rule ===
                    'automatic'
                    ? section.medium_question_no ||
                    0
                    : null,

                hard_question_no:
                  section.question_selection_rule ===
                    'automatic'
                    ? section.hard_question_no ||
                    0
                    : null,

                questions:
                  questionsField,
              };
            }
          ),
      };

      try {
        setIsLoading(
          true
        );

        const response =
          await createAssessmentQuestionsBank(
            questionBankPayload
          );

        if (
          response.success
        ) {
          await testUpdateApiCall(
            response.data
              .question_bank_id
          );
        } else {
          const warningMessages =
            response.warnings
              ?.length
              ? response.warnings.join(
                ' | '
              )
              : 'Something went wrong';

          toast.error(
            `Warning(s): ${warningMessages}`
          );
        }
      } catch (
      error
      ) {
        toast.error(
          error?.message ||
          error?.toString() ||
          'Failed to update assessment!'
        );
      } finally {
        setIsLoading(
          false
        );
      }
    };

  // ================================================================
  // EDIT TEST API
  // ================================================================

  const testUpdateApiCall =
    async (
      questionBankId
    ) => {
      try {
        setIsLoading(
          true
        );

        const payload =
          generatePayload();

        const requestBody =
        {
          test_id:
            formData.test_id,

          institute_id:
            parseInt(
              payload.institute_id
            ),

          test_name:
            payload.test_name,

          test_creater_id:
            userData.user_id,

          start_date:
            payload.start_date,

          end_date:
            payload.end_date,

          result_rule:
            payload.result_display_type,

          shuffle_rule:
            shuffleType,

          question_bank_id:
            questionBankId,

          assessment_information:
            payload.assessment_information,

          assessmentType:
            payload.assessmentType,

          subscription_id:
            payload.subscription_id,

          is_mock_test:
            payload.is_mock_test,

          exam_type_weightage_id:
            payload.exam_type_weightage_id,

          is_rule_based:
            isRuleBased,

          /*
           * Legacy compatibility:
           *
           * 1 rule section -> old field remains populated.
           * >1 sections    -> NULL, because section mapping table is source.
           */
          question_selection_rule_uuid:
            isRuleBased &&
              formData.sections.length ===
              1
              ? (
                formData
                  .sections[0]
                  ?.rule_set_uuid ||
                null
              )
              : null,
        };

        if (
          isRuleBased
        ) {
          /*
           * Critical:
           *
           * Sending null here does NOT mean delete the previous question bank.
           * Our updated backend deliberately leaves the previous DB record
           * untouched when switching into rule-based mode.
           */
          requestBody.question_bank_id =
            null;

          requestBody.sections =
            formData.sections.map(
              (
                section,
                index
              ) => ({
                section_no:
                  index +
                  1,

                section_name:
                  String(
                    section.section_name ||
                    `Section ${index + 1}`
                  ).trim(),

                section_type:
                  'non-coding',

                rule_set_uuid:
                  section.rule_set_uuid,

                duration:
                  Number(
                    section.duration ||
                    0
                  ),

                total_marks:
                  Number(
                    section.total_marks ||
                    0
                  ),

                total_question_no:
                  Number(
                    section.total_question_no ||
                    0
                  ),
              })
            );

          requestBody.duration =
            formData.sections.reduce(
              (
                sum,
                section
              ) =>
                sum +
                Number(
                  section.duration ||
                  0
                ),
              0
            );

          requestBody.total_marks =
            formData.sections.reduce(
              (
                sum,
                section
              ) =>
                sum +
                Number(
                  section.total_marks ||
                  0
                ),
              0
            );

          requestBody.total_question_no =
            formData.sections.reduce(
              (
                sum,
                section
              ) =>
                sum +
                Number(
                  section.total_question_no ||
                  0
                ),
              0
            );
        }

        const response =
          await updateAssessment(
            requestBody
          );

        if (
          response.success
        ) {
          toast.success(
            'Assessment updated successfully!'
          );

          setTimeout(
            () =>
              navigate(
                -1
              ),
            500
          );
        } else {
          toast.error(
            response.message ||
            'Something went wrong while updating the assessment.'
          );
        }
      } catch (
      error
      ) {
        toast.error(
          error?.response
            ?.data
            ?.message ||
          error?.message ||
          'An error occurred while updating the assessment.'
        );
      } finally {
        setIsLoading(
          false
        );
      }
    };

  // ================================================================
  // UI HELPERS
  // ================================================================

  function getDefaultSectionType(
    value
  ) {
    if (!value) {
      return null;
    }

    const found =
      sectionTypes.find(
        (
          section
        ) =>
          section.value ===
          value
      );

    return found
      ? {
        value:
          found.value,

        label:
          found.label,
      }
      : null;
  }

  const tabIndex =
    TABS.findIndex(
      (
        tab
      ) =>
        tab.key ===
        activeTab
    );

  const progressPct =
    Math.round(
      (
        (
          tabIndex +
          1
        ) /
        TABS.length
      ) *
      100
    );

  // ================================================================
  // LOADING
  // ================================================================

  if (
    pageLoading
  ) {
    return (
      <RootLayout title="Edit Assessment">
        <div className="w-full min-h-[30vh] flex justify-center items-center">
          <Spinner />
        </div>
      </RootLayout>
    );
  }

  // ================================================================
  // RENDER
  // ================================================================

  return (
    <RootLayout title="Edit Assessment">
      <StyleInject />

      <div
        className="et-root"
        style={{
          padding:
            '24px',
        }}
      >
        {challengeQuestionsShow && (
          <CodingChallengesPopup
            onClose={
              handelClose
            }
            sectionIndex={
              challengePopupSectionIndex
            }
            popUpData={
              popupData
            }
            selectedQuestionsList={
              formData
                .sections[
                challengePopupSectionIndex
              ]
                ?.questions ||
              []
            }
          />
        )}

        {psycometricQuestionPopupOpen && (
          <PsycometricQuestionPopup
            onClose={
              handelClose
            }
            sectionIndex={
              psycometricPopupSectionIndex
            }
            popUpData={
              popupData
            }
            selectedQuestionsList={
              formData
                .sections[
                psycometricPopupSectionIndex
              ]
                ?.questions ||
              []
            }
            institute_id={
              formData.institute_id
            }
          />
        )}

        {/* ============================================================
            HEADER
        ============================================================ */}

        <div className="et-header">
          <button
            className="et-back-btn"
            type="button"
            onClick={() =>
              navigate(
                -1
              )
            }
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 14 14"
              fill="none"
            >
              <path
                d="M9 2L4 7L9 12"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            Back
          </button>

          <div className="et-steps">
            {TABS.map(
              (
                tab,
                index
              ) => {
                const isActive =
                  activeTab ===
                  tab.key;

                const isDone =
                  tabIndex >
                  index;

                return (
                  <React.Fragment
                    key={
                      tab.key
                    }
                  >
                    {index >
                      0 && (
                        <div className="et-step-divider" />
                      )}

                    <button
                      type="button"
                      className={[
                        'et-step',

                        isActive
                          ? 'et-step--active'
                          : '',

                        isDone
                          ? 'et-step--done'
                          : '',
                      ]
                        .join(
                          ' '
                        )
                        .trim()}
                      onClick={() =>
                        setActiveTab(
                          tab.key
                        )
                      }
                    >
                      <span className="et-step-num">
                        {isDone
                          ? (
                            <svg
                              width="12"
                              height="12"
                              viewBox="0 0 12 12"
                              fill="none"
                            >
                              <path
                                d="M2 6L5 9L10 3"
                                stroke="white"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          )
                          : index +
                          1}
                      </span>

                      {tab.label}
                    </button>
                  </React.Fragment>
                );
              }
            )}
          </div>

          <div
            style={{
              width:
                80,
            }}
          />
        </div>

        <div className="et-progress-bar-wrap">
          <div
            className="et-progress-bar"
            style={{
              width:
                `${progressPct}%`,
            }}
          />
        </div>

        {/* ============================================================
            BASIC TAB
        ============================================================ */}

        {activeTab ===
          'basic' && (
            <div className="et-card">
              <h2 className="et-section-heading">
                Exam Information
              </h2>

              <p className="et-section-sub">
                Update the core
                details about this
                assessment.
              </p>

              <div className="et-grid-2">
                <div>
                  <MultiSelectDropdown
                    label="Select Institute"
                    options={
                      institutes
                    }
                    value={
                      formData.institute_id !==
                        '' &&
                        formData.institute_id !==
                        null &&
                        formData.institute_id !==
                        undefined
                        ? [
                          Number(
                            formData.institute_id
                          ),
                        ]
                        : []
                    }
                    onChange={(
                      value
                    ) => {
                      const selected =
                        value?.[0];

                      const selectedId =
                        typeof selected ===
                          'object'
                          ? (
                            selected.id ??
                            selected.value
                          )
                          : selected;

                      setFormData(
                        (
                          previous
                        ) => ({
                          ...previous,

                          institute_id:
                            selectedId ??
                            '',
                        })
                      );
                    }}
                    multiple={
                      false
                    }
                  />
                </div>

                <div>
                  <InputField
                    label="Assessment Name"
                    name="test_name"
                    placeholder="Enter Assessment name"
                    value={
                      formData.test_name
                    }
                    onChange={(
                      event
                    ) =>
                      handleSectionChange(
                        -1,
                        'test_name',
                        event.target
                          .value
                      )
                    }
                  />
                </div>

                <div>
                  <InputField
                    label="Start Date & Time"
                    name="start_date"
                    type="datetime-local"
                    value={
                      formData.start_date
                    }
                    onChange={(
                      event
                    ) =>
                      handleSectionChange(
                        -1,
                        'start_date',
                        event.target
                          .value
                      )
                    }
                  />
                </div>

                <div>
                  <InputField
                    label="End Date & Time"
                    name="end_date"
                    type="datetime-local"
                    value={
                      formData.end_date
                    }
                    onChange={(
                      event
                    ) =>
                      handleSectionChange(
                        -1,
                        'end_date',
                        event.target
                          .value
                      )
                    }
                  />
                </div>

                <div>
                  <MultiSelectDropdown
                    label="Select Exam Type Weightage"
                    options={
                      buildWeightageOptions()
                    }
                    value={
                      formData.exam_type_weightage_id ===
                        null ||
                        formData.exam_type_weightage_id ===
                        undefined ||
                        formData.exam_type_weightage_id ===
                        ''
                        ? [
                          'NO_WEIGHTAGE',
                        ]
                        : [
                          Number(
                            formData.exam_type_weightage_id
                          ),
                        ]
                    }
                    onChange={
                      handleWeightageChange
                    }
                    multiple={
                      false
                    }
                  />
                </div>
              </div>

              {/* ========================================================
                TOGGLES
            ======================================================== */}

              <div
                style={{
                  marginTop:
                    20,

                  display:
                    'flex',

                  flexWrap:
                    'wrap',

                  gap:
                    12,
                }}
              >
                <div
                  className={`et-toggle-row${formData.is_mock_test
                      ? ' et-toggle-row--active'
                      : ''
                    }`}
                  onClick={
                    handleMockToggle
                  }
                >
                  <Toggle
                    checked={
                      formData.is_mock_test
                    }
                    onChange={
                      handleMockToggle
                    }
                  />

                  <span className="et-toggle-label">
                    Mark as Mock
                    Test
                  </span>
                </div>

                <div
                  className={`et-toggle-row${isRuleBased
                      ? ' et-toggle-row--active'
                      : ''
                    }`}
                  onClick={
                    handleRuleBasedToggle
                  }
                >
                  <Toggle
                    checked={
                      isRuleBased
                    }
                    onChange={
                      handleRuleBasedToggle
                    }
                  />

                  <span className="et-toggle-label">
                    Rule Based
                    Question
                    Selection
                  </span>
                </div>
              </div>

              {isRuleBased && (
                <p
                  style={{
                    marginTop:
                      10,

                    fontSize:
                      12,

                    color:
                      '#9aa0b2',
                  }}
                >
                  Rule-based exams
                  can contain
                  multiple
                  non-coding
                  sections. Choose
                  a separate rule
                  set for each
                  section on the
                  next step.
                  Manual question
                  and level
                  selection are
                  disabled for
                  rule-based
                  sections.
                </p>
              )}

              {checkSelectedInstitutePersonalSubOrNot() && (
                <div
                  style={{
                    marginTop:
                      20,
                  }}
                >
                  <MultiSelectDropdown
                    label="Select Subscription Type"
                    options={
                      subscriptionsList
                    }
                    value={
                      Array.isArray(
                        formData.subscription_id
                      )
                        ? formData.subscription_id
                        : formData.subscription_id
                          ? [
                            Number(
                              formData.subscription_id
                            ),
                          ]
                          : []
                    }
                    onChange={(
                      value
                    ) => {
                      const selected =
                        value?.[0];

                      const selectedId =
                        typeof selected ===
                          'object'
                          ? (
                            selected.id ??
                            selected.value
                          )
                          : selected;

                      setFormData(
                        (
                          previous
                        ) => ({
                          ...previous,

                          subscription_id:
                            selectedId ??
                            '',
                        })
                      );
                    }}
                    multiple={
                      false
                    }
                  />
                </div>
              )}

              <div className="et-divider" />

              <div>
                <span className="et-radio-group-label">
                  Result Display
                  Option
                </span>

                <div className="et-radio-pills">
                  {[
                    {
                      value:
                        'No result',

                      label:
                        'No Result',
                    },

                    {
                      value:
                        'Result immediately after exam submission',

                      label:
                        'Automatic',
                    },

                    {
                      value:
                        'Result immediately after exam completion',

                      label:
                        'Manual',
                    },
                  ].map(
                    (
                      option
                    ) => (
                      <RadioPill
                        key={
                          option.value
                        }
                        label={
                          option.label
                        }
                        name="result_display_type"
                        value={
                          option.value
                        }
                        checked={
                          formData.result_display_type ===
                          option.value
                        }
                        onChange={(
                          event
                        ) =>
                          handleSectionChange(
                            -1,
                            'result_display_type',
                            event
                              .target
                              .value
                          )
                        }
                      />
                    )
                  )}
                </div>
              </div>

              <div
                style={{
                  marginTop:
                    22,
                }}
              >
                <span className="et-radio-group-label">
                  Shuffle Type
                </span>

                <div className="et-radio-pills">
                  {[
                    {
                      value:
                        'No shuffle',

                      label:
                        'No Shuffle',
                    },

                    {
                      value:
                        'Shuffle when students will attempt the exam',

                      label:
                        'Shuffle on Attempt',
                    },
                  ].map(
                    (
                      option
                    ) => (
                      <RadioPill
                        key={
                          option.value
                        }
                        label={
                          option.label
                        }
                        name="shuffle_type"
                        value={
                          option.value
                        }
                        checked={
                          shuffleType ===
                          option.value
                        }
                        onChange={() =>
                          setShuffleType(
                            option.value
                          )
                        }
                      />
                    )
                  )}
                </div>
              </div>

              <div className="et-footer-actions">
                <button
                  type="button"
                  className="et-primary-btn"
                  onClick={() =>
                    setActiveTab(
                      'questions'
                    )
                  }
                >
                  Continue to
                  Questions

                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    fill="none"
                  >
                    <path
                      d="M3 8H13M9 4L13 8L9 12"
                      stroke="white"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </div>
            </div>
          )}

        {/* ============================================================
            QUESTIONS TAB
        ============================================================ */}

        {activeTab ===
          'questions' && (
            <div>
              <div
                className="et-card"
                style={{
                  padding:
                    '20px 32px 16px',
                }}
              >
                <h2 className="et-section-heading">
                  Choose Questions
                </h2>

                <p className="et-section-sub">
                  {isRuleBased
                    ? 'Create one or more non-coding sections and select a separate question selection rule set for each section.'
                    : 'Configure each section — add question types, levels, and select questions.'}
                </p>
              </div>

              {/* ========================================================
                RULE-BASED FLOW
            ======================================================== */}

              {isRuleBased
                ? (
                  <div
                    style={{
                      display:
                        'flex',

                      flexDirection:
                        'column',

                      gap:
                        16,

                      marginTop:
                        16,
                    }}
                  >
                    {formData.sections.map(
                      (
                        section,
                        index
                      ) => {
                        const selectedRuleSet =
                          section.selectedRuleSet ||
                          null;

                        const originalRuleUuid =
                          section.original_rule_set_uuid ||
                          null;

                        return (
                          <div
                            key={
                              section.id ||
                              `${section.section_no}-${index}`
                            }
                            className="et-section-block"
                          >
                            <div className="et-section-block-header">
                              <span className="et-section-badge">
                                <span className="et-section-badge-num">
                                  {index +
                                    1}
                                </span>

                                {section.section_name ||
                                  `Rule Based Section ${index + 1}`}
                              </span>

                              <button
                                className="et-remove-btn"
                                type="button"
                                disabled={
                                  formData.sections.length <=
                                  1
                                }
                                style={
                                  formData.sections.length <=
                                    1
                                    ? {
                                      opacity:
                                        0.45,

                                      cursor:
                                        'not-allowed',
                                    }
                                    : undefined
                                }
                                onClick={() =>
                                  removeSection(
                                    index
                                  )
                                }
                              >
                                <FaTrash
                                  size={
                                    12
                                  }
                                />

                                Remove
                              </button>
                            </div>

                            <div
                              className="et-grid-2"
                              style={{
                                marginBottom:
                                  16,
                              }}
                            >
                              <div>
                                <InputField
                                  label="Section Name"
                                  name={`rule_section_name_${section.id || index}`}
                                  value={
                                    section.section_name ||
                                    ''
                                  }
                                  placeholder={`Section ${index + 1}`}
                                  onChange={(
                                    event
                                  ) =>
                                    handleRuleSectionChange(
                                      index,
                                      'section_name',
                                      event
                                        .target
                                        .value
                                    )
                                  }
                                />
                              </div>

                              <div>
                                <span
                                  className="et-radio-group-label"
                                  style={{
                                    marginBottom:
                                      8,
                                  }}
                                >
                                  Section
                                  Type
                                </span>

                                <div
                                  className="et-choose-hint"
                                  style={{
                                    width:
                                      '100%',

                                    justifyContent:
                                      'flex-start',
                                  }}
                                >
                                  Non-Coding
                                </div>
                              </div>
                            </div>

                            <div className="et-stat-row">
                              <div className="et-stat-chip">
                                <span className="et-stat-chip-label">
                                  Questions
                                  Required
                                </span>

                                <span className="et-stat-chip-value">
                                  {section.total_question_no !==
                                    '' &&
                                    section.total_question_no !==
                                    null &&
                                    section.total_question_no !==
                                    undefined
                                    ? section.total_question_no
                                    : selectedRuleSet
                                      ?.total_questions_to_select ??
                                    selectedRuleSet
                                      ?.total_question_count ??
                                    '—'}
                                </span>
                              </div>

                              <div className="et-stat-chip">
                                <span className="et-stat-chip-label">
                                  Total
                                  Marks
                                </span>

                                <span className="et-stat-chip-value">
                                  {section.total_marks !==
                                    '' &&
                                    section.total_marks !==
                                    null &&
                                    section.total_marks !==
                                    undefined
                                    ? section.total_marks
                                    : '—'}
                                </span>
                              </div>

                              <div
                                className="et-stat-chip"
                                style={{
                                  flex:
                                    1,

                                  minWidth:
                                    160,
                                }}
                              >
                                <span className="et-stat-chip-label">
                                  Duration
                                  (min)
                                </span>

                                <input
                                  type="number"
                                  min="1"
                                  className="et-stat-chip-input"
                                  value={
                                    section.duration ||
                                    ''
                                  }
                                  placeholder="e.g. 30"
                                  onChange={(
                                    event
                                  ) =>
                                    handleRuleSectionChange(
                                      index,
                                      'duration',
                                      event
                                        .target
                                        .value
                                    )
                                  }
                                />
                              </div>
                            </div>

                            <div
                              className="et-stat-row"
                              style={{
                                marginTop:
                                  12,
                              }}
                            >
                              <div className="et-stat-chip">
                                <span className="et-stat-chip-label">
                                  Easy
                                </span>

                                <span
                                  className="et-stat-chip-value"
                                  style={{
                                    color:
                                      '#16a34a',
                                  }}
                                >
                                  {Number(
                                    section.easy_question_no ??
                                    section
                                      ?.difficulty_counts
                                      ?.Easy ??
                                    0
                                  )}
                                </span>
                              </div>

                              <div className="et-stat-chip">
                                <span className="et-stat-chip-label">
                                  Medium
                                </span>

                                <span
                                  className="et-stat-chip-value"
                                  style={{
                                    color:
                                      '#d97706',
                                  }}
                                >
                                  {Number(
                                    section.medium_question_no ??
                                    section
                                      ?.difficulty_counts
                                      ?.Medium ??
                                    0
                                  )}
                                </span>
                              </div>

                              <div className="et-stat-chip">
                                <span className="et-stat-chip-label">
                                  Hard
                                </span>

                                <span
                                  className="et-stat-chip-value"
                                  style={{
                                    color:
                                      '#dc2626',
                                  }}
                                >
                                  {Number(
                                    section.hard_question_no ??
                                    section
                                      ?.difficulty_counts
                                      ?.Hard ??
                                    0
                                  )}
                                </span>
                              </div>
                            </div>

                            <div className="et-divider" />

                            {selectedRuleSet && (
                              <div className="et-rule-summary-banner">
                                <FaCheckCircle
                                  color="#16a34a"
                                  size={
                                    14
                                  }
                                />

                                <span className="et-rule-summary-item">
                                  Selected
                                  rule
                                  set:{' '}
                                  <b>
                                    {selectedRuleSet.set_name ||
                                      'Selected Rule Set'}
                                  </b>
                                </span>

                                {originalRuleUuid &&
                                  String(
                                    originalRuleUuid
                                  ) !==
                                  String(
                                    section.rule_set_uuid
                                  ) && (
                                    <span
                                      className="et-rule-summary-item"
                                      style={{
                                        color:
                                          '#b45309',
                                      }}
                                    >
                                      (changed
                                      from
                                      the
                                      rule
                                      set
                                      originally
                                      assigned
                                      to
                                      this
                                      section)
                                    </span>
                                  )}
                              </div>
                            )}

                            <span
                              className="et-radio-group-label"
                              style={{
                                marginBottom:
                                  12,
                              }}
                            >
                              <FaListUl
                                style={{
                                  marginRight:
                                    6,

                                  verticalAlign:
                                    'middle',
                                }}
                              />

                              Available
                              Rule Sets
                              for Section{' '}
                              {index +
                                1}
                            </span>

                            {ruleSetLoading
                              ? (
                                <div
                                  style={{
                                    padding:
                                      '24px 0',

                                    display:
                                      'flex',

                                    justifyContent:
                                      'center',
                                  }}
                                >
                                  <Spinner />
                                </div>
                              )
                              : ruleSetList.length ===
                                0
                                ? (
                                  <div className="et-choose-hint">
                                    No
                                    question
                                    selection
                                    rule
                                    sets
                                    found
                                    for
                                    this
                                    institute.
                                  </div>
                                )
                                : (
                                  <div className="et-rule-list">
                                    {ruleSetList.map(
                                      (
                                        ruleSet
                                      ) => (
                                        <RuleSetRow
                                          key={`${section.id || index}-${ruleSet.set_uuid}`}
                                          ruleSet={
                                            ruleSet
                                          }
                                          isSelected={
                                            String(
                                              section.rule_set_uuid ||
                                              ''
                                            ) ===
                                            String(
                                              ruleSet.set_uuid ||
                                              ''
                                            )
                                          }
                                          isOriginal={
                                            !!originalRuleUuid &&
                                            String(
                                              originalRuleUuid
                                            ) ===
                                            String(
                                              ruleSet.set_uuid
                                            )
                                          }
                                          onSelect={(
                                            selected
                                          ) =>
                                            handleSelectRuleSet(
                                              index,
                                              selected
                                            )
                                          }
                                        />
                                      )
                                    )}
                                  </div>
                                )}

                            {ruleSetPagination.total_pages >
                              1 && (
                                <div className="et-rule-pagination">
                                  <button
                                    type="button"
                                    className="et-rule-page-btn"
                                    disabled={
                                      !ruleSetPagination.has_previous_page
                                    }
                                    onClick={() =>
                                      setRuleSetPage(
                                        (
                                          previous
                                        ) =>
                                          Math.max(
                                            1,
                                            previous -
                                            1
                                          )
                                      )
                                    }
                                  >
                                    Previous
                                  </button>

                                  <span className="et-rule-page-label">
                                    Page{' '}
                                    {ruleSetPagination.current_page}{' '}
                                    of{' '}
                                    {ruleSetPagination.total_pages}
                                  </span>

                                  <button
                                    type="button"
                                    className="et-rule-page-btn"
                                    disabled={
                                      !ruleSetPagination.has_next_page
                                    }
                                    onClick={() =>
                                      setRuleSetPage(
                                        (
                                          previous
                                        ) =>
                                          previous +
                                          1
                                      )
                                    }
                                  >
                                    Next
                                  </button>
                                </div>
                              )}
                          </div>
                        );
                      }
                    )}

                    <button
                      type="button"
                      className="et-add-section-btn"
                      onClick={
                        addNewRuleBasedSection
                      }
                    >
                      <svg
                        width="18"
                        height="18"
                        viewBox="0 0 18 18"
                        fill="none"
                      >
                        <circle
                          cx="9"
                          cy="9"
                          r="8"
                          stroke="currentColor"
                          strokeWidth="1.5"
                        />

                        <path
                          d="M9 5v8M5 9h8"
                          stroke="currentColor"
                          strokeWidth="1.5"
                          strokeLinecap="round"
                        />
                      </svg>

                      Add Rule-Based
                      Section
                    </button>
                  </div>
                )
                : (
                  /* ====================================================
                     EXISTING MANUAL / AUTOMATIC / CODING FLOW
                  ==================================================== */

                  <div
                    style={{
                      display:
                        'flex',

                      flexDirection:
                        'column',

                      gap:
                        16,

                      marginTop:
                        16,
                    }}
                  >
                    {formData.sections.map(
                      (
                        section,
                        index
                      ) => (
                        <div
                          key={
                            section.id ||
                            section.uuid ||
                            index
                          }
                          className="et-section-block"
                        >
                          <div className="et-section-block-header">
                            <span className="et-section-badge">
                              <span className="et-section-badge-num">
                                {index +
                                  1}
                              </span>

                              {section.section_name ||
                                `Section ${index + 1}`}
                            </span>

                            <button
                              className="et-remove-btn"
                              type="button"
                              onClick={() =>
                                removeSection(
                                  index
                                )
                              }
                            >
                              <FaTrash
                                size={
                                  12
                                }
                              />

                              Remove
                            </button>
                          </div>

                          <div
                            style={{
                              marginBottom:
                                16,
                            }}
                          >
                            <InputField
                              label="Section Name"
                              name={`section_name_${index}`}
                              value={
                                section.section_name
                              }
                              onChange={(
                                event
                              ) =>
                                handleSectionChange(
                                  index,
                                  'section_name',
                                  event
                                    .target
                                    .value
                                )
                              }
                            />
                          </div>

                          <div
                            className="et-grid-3"
                            style={{
                              marginBottom:
                                16,
                            }}
                          >
                            <div>
                              <CustomSelect
                                label="Please select the section type"
                                data={
                                  sectionTypes
                                }
                                config={{
                                  key:
                                    'value',

                                  label:
                                    'label',
                                }}
                                onSelect={(
                                  value
                                ) =>
                                  handleSectionChange(
                                    index,
                                    'section_type',
                                    value?.value ??
                                    value?.id ??
                                    value
                                  )
                                }
                                defaultValue={
                                  getDefaultSectionType(
                                    section.section_type
                                  )
                                }
                              />
                            </div>

                            {section.section_type ===
                              'non-coding' && (
                                <>
                                  <div>
                                    <MultiSelectDropdown
                                      label="Level 1"
                                      options={
                                        level1Options
                                      }
                                      value={
                                        section.level1
                                          ? [
                                            Number(
                                              section.level1
                                            ),
                                          ]
                                          : []
                                      }
                                      onChange={async (
                                        value
                                      ) => {
                                        const selected =
                                          value?.[0];

                                        const selectedLevel1 =
                                          typeof selected ===
                                            'object'
                                            ? (
                                              selected.id ??
                                              selected.value ??
                                              ''
                                            )
                                            : (
                                              selected ??
                                              ''
                                            );

                                        await handleLevel1Select(
                                          index,
                                          String(
                                            selectedLevel1
                                          )
                                        );
                                      }}
                                      multiple={
                                        false
                                      }
                                    />
                                  </div>

                                  <div>
                                    {section.level1Loading
                                      ? (
                                        <div
                                          style={{
                                            paddingTop:
                                              24,
                                          }}
                                        >
                                          <Spinner />
                                        </div>
                                      )
                                      : (
                                        section.level1 &&
                                        section
                                          .level2Options
                                          ?.length >
                                        0 && (
                                          <MultiSelectDropdown
                                            label="Level 2"
                                            options={
                                              section.level2Options
                                            }
                                            value={
                                              section.level2
                                                ? [
                                                  Number(
                                                    section.level2
                                                  ),
                                                ]
                                                : []
                                            }
                                            onChange={(
                                              value
                                            ) => {
                                              const selected =
                                                value?.[0];

                                              const selectedLevel2 =
                                                typeof selected ===
                                                  'object'
                                                  ? (
                                                    selected.id ??
                                                    selected.value ??
                                                    ''
                                                  )
                                                  : (
                                                    selected ??
                                                    ''
                                                  );

                                              handleLevel2Select(
                                                index,
                                                String(
                                                  selectedLevel2
                                                )
                                              );
                                            }}
                                            multiple={
                                              false
                                            }
                                          />
                                        )
                                      )}
                                  </div>
                                </>
                              )}
                          </div>

                          <div className="et-stat-row">
                            <div className="et-stat-chip">
                              <span className="et-stat-chip-label">
                                Questions
                              </span>

                              <span className="et-stat-chip-value">
                                {section.total_question_no ??
                                  section.questions
                                    ?.length ??
                                  '—'}
                              </span>
                            </div>

                            {section.section_type !==
                              'psycometric' && (
                                <div className="et-stat-chip">
                                  <span className="et-stat-chip-label">
                                    Total
                                    Marks
                                  </span>

                                  <span className="et-stat-chip-value">
                                    {section.total_marks ??
                                      '—'}
                                  </span>
                                </div>
                              )}

                            {section.section_type !==
                              'psycometric' && (
                                <>
                                  <div className="et-stat-chip">
                                    <span className="et-stat-chip-label">
                                      Easy
                                    </span>

                                    <span
                                      className="et-stat-chip-value"
                                      style={{
                                        color:
                                          '#16a34a',
                                      }}
                                    >
                                      {Number(
                                        section.easy_question_no ??
                                        section
                                          ?.difficulty_counts
                                          ?.Easy ??
                                        0
                                      )}
                                    </span>
                                  </div>

                                  <div className="et-stat-chip">
                                    <span className="et-stat-chip-label">
                                      Medium
                                    </span>

                                    <span
                                      className="et-stat-chip-value"
                                      style={{
                                        color:
                                          '#d97706',
                                      }}
                                    >
                                      {Number(
                                        section.medium_question_no ??
                                        section
                                          ?.difficulty_counts
                                          ?.Medium ??
                                        0
                                      )}
                                    </span>
                                  </div>

                                  <div className="et-stat-chip">
                                    <span className="et-stat-chip-label">
                                      Hard
                                    </span>

                                    <span
                                      className="et-stat-chip-value"
                                      style={{
                                        color:
                                          '#dc2626',
                                      }}
                                    >
                                      {Number(
                                        section.hard_question_no ??
                                        section
                                          ?.difficulty_counts
                                          ?.Hard ??
                                        0
                                      )}
                                    </span>
                                  </div>
                                </>
                              )}

                            <div
                              className="et-stat-chip"
                              style={{
                                flex:
                                  1,

                                minWidth:
                                  160,
                              }}
                            >
                              <span className="et-stat-chip-label">
                                Duration
                                (min)
                              </span>

                              <input
                                type="number"
                                className="et-stat-chip-input"
                                value={
                                  section.duration ||
                                  ''
                                }
                                placeholder="e.g. 60"
                                onChange={(
                                  event
                                ) =>
                                  handleSectionChange(
                                    index,
                                    'duration',
                                    event
                                      .target
                                      .value
                                  )
                                }
                              />
                            </div>
                          </div>

                          {section.section_type ===
                            'non-coding' && (
                              <div
                                style={{
                                  marginTop:
                                    20,
                                }}
                              >
                                <span className="et-radio-group-label">
                                  Question
                                  Selection
                                  (Section{' '}
                                  {index +
                                    1}
                                  )
                                </span>

                                <div className="et-radio-pills">
                                  {[
                                    'manual',
                                    'automatic',
                                    'upload',
                                  ].map(
                                    (
                                      rule
                                    ) => (
                                      <RadioPill
                                        key={
                                          rule
                                        }
                                        label={
                                          rule
                                            .charAt(
                                              0
                                            )
                                            .toUpperCase() +
                                          rule.slice(
                                            1
                                          )
                                        }
                                        name={`question_selection_rule_${index}`}
                                        value={
                                          rule
                                        }
                                        checked={
                                          section.question_selection_rule ===
                                          rule
                                        }
                                        onChange={(
                                          event
                                        ) =>
                                          handleSectionChange(
                                            index,
                                            'question_selection_rule',
                                            event
                                              .target
                                              .value
                                          )
                                        }
                                      />
                                    )
                                  )}
                                </div>
                              </div>
                            )}

                          <div
                            className="et-choose-area"
                            style={{
                              marginTop:
                                20,
                            }}
                          >
                            {section.section_type ===
                              'coding'
                              ? (
                                <button
                                  className="et-primary-btn"
                                  type="button"
                                  onClick={() =>
                                    handleChallengeQuestionsShow(
                                      index
                                    )
                                  }
                                >
                                  Choose Coding
                                  Challenges
                                </button>
                              )
                              : section.section_type ===
                                'psycometric'
                                ? (
                                  <button
                                    className="et-primary-btn"
                                    type="button"
                                    onClick={() =>
                                      handlePsycometricQuestionsShow(
                                        index
                                      )
                                    }
                                  >
                                    Choose
                                    Psychometric
                                    Questions
                                  </button>
                                )
                                : (
                                  section.level1 &&
                                    section.level2
                                    ? (
                                      <button
                                        className="et-primary-btn"
                                        type="button"
                                        onClick={() =>
                                          handleChooseQueston(
                                            index
                                          )
                                        }
                                      >
                                        Choose
                                        Questions
                                      </button>
                                    )
                                    : (
                                      <div className="et-choose-hint">
                                        Select at
                                        least two
                                        levels to
                                        choose
                                        questions
                                      </div>
                                    )
                                )}
                          </div>

                          {showAutoSelectionSection.includes(
                            index
                          ) && (
                              <div
                                style={{
                                  marginTop:
                                    16,

                                  padding:
                                    16,

                                  background:
                                    '#ffffff',

                                  border:
                                    '1.5px solid #e2e5ef',

                                  borderRadius:
                                    8,
                                }}
                              >
                                <AutoSelectQuestions
                                  data={
                                    formData.sections[
                                    index
                                    ]
                                  }
                                  handleSetData={(
                                    data
                                  ) =>
                                    handleAutomaticQuestionData(
                                      index,
                                      data
                                    )
                                  }
                                />
                              </div>
                            )}
                        </div>
                      )
                    )}

                    <button
                      type="button"
                      className="et-add-section-btn"
                      onClick={
                        addNewSection
                      }
                    >
                      Add New
                      Section
                    </button>
                  </div>
                )}

              <div
                className="et-footer-actions"
                style={{
                  marginTop:
                    20,
                }}
              >
                <button
                  type="button"
                  className="et-outline-btn"
                  onClick={() =>
                    setActiveTab(
                      'basic'
                    )
                  }
                >
                  Back
                </button>

                <button
                  type="button"
                  className="et-primary-btn"
                  onClick={() => {
                    if (
                      isRuleBased &&
                      !validateRuleBasedSections()
                    ) {
                      return;
                    }

                    setActiveTab(
                      'instruction'
                    );
                  }}
                >
                  Continue to
                  Instructions
                </button>
              </div>
            </div>
          )}

        {/* ============================================================
            INSTRUCTIONS TAB
        ============================================================ */}

        {activeTab ===
          'instruction' && (
            <form
              onSubmit={
                handleSubmit
              }
            >
              <div className="et-card">
                <h2 className="et-section-heading">
                  Assessment
                  Instructions
                </h2>

                <p className="et-section-sub">
                  Update
                  instructions or
                  information
                  students should
                  read before
                  starting the
                  exam.
                </p>

                <div className="et-instruction-wrap">
                  <div className="et-instruction-header">
                    Instruction
                    Content
                  </div>

                  <div className="et-instruction-body">
                    <TextEditor
                      label="Assessment Instruction"
                      value={
                        formData.assessment_information
                      }
                      onChange={(
                        value
                      ) =>
                        setFormData(
                          (
                            previous
                          ) => ({
                            ...previous,

                            assessment_information:
                              value,
                          })
                        )
                      }
                    />
                  </div>
                </div>

                <div className="et-footer-actions">
                  <button
                    type="button"
                    className="et-outline-btn"
                    onClick={() =>
                      setActiveTab(
                        'questions'
                      )
                    }
                  >
                    Back
                  </button>

                  <button
                    type="submit"
                    className="et-primary-btn"
                    disabled={
                      isLoading
                    }
                  >
                    {isLoading
                      ? 'Updating Assessment…'
                      : 'Update Assessment'}
                  </button>
                </div>
              </div>
            </form>
          )}

        <QuestionPopup
          isOpen={
            showPopup
          }
          onClose={(
            result
          ) =>
            handelClose(
              result
            )
          }
          popupData={
            popupData
          }
        />
      </div>
    </RootLayout>
  );
}