// import React, { useEffect, useState } from 'react';
// import { v4 as uuidv4 } from 'uuid';
// import { motion, AnimatePresence } from 'framer-motion';
// import RootLayout from '../../../components/RootLayout';
// import InputField from '../../../components/InputField';
// import MultiSelectDropdown from '../../../components/MultiSelectDropdown';
// import CustomSelect from '../../../components/Select';
// import { fetchInstitutes } from '../../../api/institute/instituteApi';
// import { createAssessmentQuestionsBank, createAssessment } from '../../../api/assessment/assessmentApi';
// import { getExamTypeWeightages } from '../../../api/exam/examApi';
// import { getAllSubscriptions } from '../../../api/subscriptions/subscriptionApi';
// import { fetchRuleSetList } from '../../../api/question/questionApi';
// import { useSelector } from 'react-redux';
// import { toast } from 'react-toastify';
// import { VITE_BASE_URL } from '../../../config/configuration';
// import Button from '../../../components/Button';
// import QuestionPopup from '../../../components/QuestionPopup';
// import CodingChallengesPopup from '../../../components/CodingChallengesPopup';
// import PsycometricQuestionPopup from '../../../components/PsycometricQuestionPopup';
// import AutoSelectQuestions from '../../../components/AutoSelectQuestions';
// import TextEditor from '../../../components/TextEditor';
// import Spinner from '../../../components/Spinner';
// import { FaTrash, FaChevronDown, FaChevronUp, FaCheckCircle, FaLayerGroup, FaListUl } from 'react-icons/fa';
// import { useNavigate } from 'react-router-dom';

// const STYLES = `
//   :root {
//     --ink:       #0f1117;
//     --ink-soft:  #4a5063;
//     --ink-ghost: #9aa0b2;
//     --surface:   #ffffff;
//     --canvas:    #f5f6fa;
//     --border:    #e2e5ef;
//     --accent:    #2563eb;
//     --accent-lt: #eff4ff;
//     --accent-dk: #1d4ed8;
//     --danger:    #ef4444;
//     --success:   #16a34a;
//     --radius:    12px;
//     --radius-sm: 8px;
//     --shadow-sm: 0 1px 3px rgba(15,17,23,.06), 0 1px 2px rgba(15,17,23,.04);
//     --shadow-md: 0 4px 16px rgba(15,17,23,.08), 0 2px 6px rgba(15,17,23,.05);
//     --transition: 200ms cubic-bezier(.4,0,.2,1);
//   }

//   .ct-root * { box-sizing: border-box; }

//   .ct-root {
//     font-family: inherit;
//     color: var(--ink);
//     background: var(--canvas);
//     min-height: 100vh;
//   }

//   .ct-header {
//     display: flex;
//     align-items: center;
//     justify-content: space-between;
//     margin-bottom: 20px;
//   }

//   .ct-back-btn {
//     display: inline-flex; align-items: center; gap: 6px;
//     padding: 8px 18px; background: var(--surface);
//     border: 1.5px solid var(--border); border-radius: var(--radius-sm);
//     font-size: 14px; font-weight: 500; color: var(--ink-soft);
//     cursor: pointer; transition: all var(--transition); font-family: inherit;
//   }
//   .ct-back-btn:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-lt); }

//   .ct-steps {
//     display: flex; align-items: flex-start;
//     background: var(--surface); border: 1.5px solid var(--border);
//     border-radius: var(--radius); padding: 6px; box-shadow: var(--shadow-sm);
//   }
//   .ct-step {
//     display: flex; align-items: center; gap: 10px;
//     padding: 10px 20px; border-radius: var(--radius-sm);
//     cursor: pointer; transition: all var(--transition);
//     border: none; background: transparent; font-family: inherit;
//     font-size: 14px; font-weight: 500; color: var(--ink-ghost);
//   }
//   .ct-step:not(.ct-step--locked):hover { background: var(--canvas); color: var(--ink-soft); }
//   .ct-step--active { background: var(--accent-lt) !important; color: var(--accent) !important; }
//   .ct-step--locked { cursor: not-allowed; opacity: 0.45; }
//   .ct-step-num {
//     width: 26px; height: 26px; border-radius: 50%;
//     display: flex; align-items: center; justify-content: center;
//     font-size: 12px; font-weight: 700;
//     background: var(--border); color: var(--ink-soft);
//     transition: all var(--transition); flex-shrink: 0;
//   }
//   .ct-step--active .ct-step-num { background: var(--accent); color: #fff; }
//   .ct-step--done .ct-step-num { background: var(--success); color: #fff; }
//   .ct-step-divider { width: 28px; height: 1.5px; background: var(--border); margin-top: 22px; flex-shrink: 0; }

//   .ct-progress-bar-wrap { height: 3px; background: var(--border); border-radius: 4px; margin-bottom: 24px; overflow: hidden; }
//   .ct-progress-bar { height: 100%; background: linear-gradient(90deg, var(--accent), #60a5fa); border-radius: 4px; transition: width 400ms ease; }

//   .ct-card {
//     background: var(--surface); border: 1.5px solid var(--border);
//     border-radius: var(--radius); box-shadow: var(--shadow-md);
//     padding: 32px; margin-top: 20px;
//   }
//   .ct-section-heading { font-size: 20px; font-weight: 700; color: var(--ink); margin: 0 0 4px 0; }
//   .ct-section-sub { font-size: 14px; color: var(--ink-ghost); margin: 0 0 28px 0; }

//   .ct-grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
//   .ct-grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
//   @media (max-width: 768px) {
//     .ct-grid-2 { grid-template-columns: 1fr; }
//     .ct-grid-3 { grid-template-columns: 1fr; }
//   }

//   .ct-field-error { color: var(--danger); font-size: 12px; margin-top: 4px; }
//   .ct-divider { height: 1px; background: var(--border); margin: 24px 0; }

//   .ct-radio-group-label {
//     font-size: 12px; font-weight: 600; text-transform: uppercase;
//     letter-spacing: .06em; color: var(--ink-soft); margin-bottom: 10px; display: block;
//   }
//   .ct-radio-pills { display: flex; flex-wrap: wrap; gap: 8px; }
//   .ct-radio-pill {
//     display: flex; align-items: center; gap: 8px;
//     padding: 8px 16px; border-radius: 40px;
//     border: 1.5px solid var(--border); cursor: pointer;
//     font-size: 14px; font-weight: 500; color: var(--ink-soft);
//     transition: all var(--transition); background: var(--surface);
//     user-select: none; font-family: inherit;
//   }
//   .ct-radio-pill input[type="radio"] { display: none; }
//   .ct-radio-pill:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-lt); }
//   .ct-radio-pill--selected { border-color: var(--accent); background: var(--accent-lt); color: var(--accent); }
//   .ct-radio-pill--selected::before {
//     content: ''; width: 7px; height: 7px; border-radius: 50%;
//     background: var(--accent); display: inline-block; flex-shrink: 0;
//   }

//   .ct-toggle-row {
//     display: flex; align-items: center; gap: 12px;
//     padding: 12px 16px; border-radius: var(--radius-sm);
//     border: 1.5px solid var(--border); background: var(--canvas);
//     cursor: pointer; transition: all var(--transition);
//     width: fit-content; user-select: none;
//   }
//   .ct-toggle-row:hover { border-color: var(--accent); background: var(--accent-lt); }
//   .ct-toggle-row--active { border-color: var(--accent) !important; background: var(--accent-lt) !important; }
//   .ct-toggle-row--active .ct-toggle-label { color: var(--accent); }

//   .ct-toggle-track {
//     position: relative; width: 40px; height: 22px; flex-shrink: 0;
//     border-radius: 40px; background: var(--border);
//     transition: background var(--transition);
//   }
//   .ct-toggle-track--on { background: var(--accent); }
//   .ct-toggle-thumb {
//     position: absolute; top: 3px; left: 3px;
//     width: 16px; height: 16px; border-radius: 50%;
//     background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.2);
//     transition: left var(--transition);
//   }
//   .ct-toggle-track--on .ct-toggle-thumb { left: 21px; }
//   .ct-toggle-label { font-size: 14px; font-weight: 500; color: var(--ink-soft); font-family: inherit; }

//   .ct-section-block {
//     background: var(--canvas); border: 1.5px solid var(--border);
//     border-radius: var(--radius); padding: 24px;
//     transition: box-shadow var(--transition);
//   }
//   .ct-section-block:hover { box-shadow: var(--shadow-md); }
//   .ct-section-block-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
//   .ct-section-badge { font-size: 16px; font-weight: 700; color: var(--ink); display: flex; align-items: center; gap: 10px; }
//   .ct-section-badge-num {
//     width: 28px; height: 28px; border-radius: 50%;
//     background: var(--accent); color: #fff;
//     font-size: 13px; font-weight: 700;
//     display: flex; align-items: center; justify-content: center;
//   }

//   .ct-remove-btn {
//     display: inline-flex; align-items: center; gap: 6px;
//     padding: 7px 14px; border-radius: var(--radius-sm);
//     border: 1.5px solid #fecaca; background: #fff5f5;
//     color: var(--danger); font-size: 13px; font-weight: 500;
//     cursor: pointer; transition: all var(--transition); font-family: inherit;
//   }
//   .ct-remove-btn:hover { background: var(--danger); color: #fff; border-color: var(--danger); }

//   .ct-stat-row { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 8px; }
//   .ct-stat-chip {
//     display: flex; flex-direction: column; gap: 3px;
//     padding: 12px 16px; background: var(--surface);
//     border: 1.5px solid var(--border); border-radius: var(--radius-sm); min-width: 120px;
//   }
//   .ct-stat-chip-label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: .06em; color: var(--ink-ghost); }
//   .ct-stat-chip-value { font-size: 22px; font-weight: 700; color: var(--ink); }
//   .ct-stat-chip-input {
//     border: none; outline: none; font-size: 22px; font-weight: 700;
//     font-family: inherit; color: var(--ink); background: transparent; width: 100%;
//   }

//   .ct-choose-area {
//     padding: 20px; border-radius: var(--radius-sm);
//     border: 1.5px dashed var(--border); background: var(--surface);
//     text-align: center; transition: all var(--transition);
//   }
//   .ct-choose-area:hover { border-color: var(--accent); background: var(--accent-lt); }
//   .ct-choose-hint {
//     display: inline-flex; align-items: center; gap: 8px;
//     padding: 10px 20px; border-radius: var(--radius-sm);
//     background: var(--canvas); border: 1.5px solid var(--border);
//     color: var(--ink-ghost); font-size: 14px; font-family: inherit;
//   }

//   .ct-primary-btn {
//     display: inline-flex; align-items: center; gap: 8px;
//     padding: 11px 28px; background: var(--accent); color: #fff;
//     border: none; border-radius: var(--radius-sm);
//     font-size: 14px; font-weight: 600; cursor: pointer;
//     transition: all var(--transition); font-family: inherit;
//     box-shadow: 0 2px 8px rgba(37,99,235,.3);
//   }
//   .ct-primary-btn:hover:not(:disabled) { background: var(--accent-dk); box-shadow: 0 4px 16px rgba(37,99,235,.4); transform: translateY(-1px); }
//   .ct-primary-btn:disabled { opacity: .55; cursor: not-allowed; transform: none; }

//   .ct-outline-btn {
//     display: inline-flex; align-items: center; gap: 8px;
//     padding: 11px 24px; background: var(--surface); color: var(--accent);
//     border: 1.5px solid var(--accent); border-radius: var(--radius-sm);
//     font-size: 14px; font-weight: 600; cursor: pointer;
//     transition: all var(--transition); font-family: inherit;
//   }
//   .ct-outline-btn:hover { background: var(--accent-lt); }

//   .ct-add-section-btn {
//     display: flex; align-items: center; justify-content: center; gap: 10px;
//     width: 100%; padding: 14px;
//     border: 1.5px dashed var(--accent); border-radius: var(--radius);
//     background: var(--accent-lt); color: var(--accent);
//     font-size: 14px; font-weight: 600; cursor: pointer;
//     transition: all var(--transition); font-family: inherit;
//   }
//   .ct-add-section-btn:hover { background: var(--accent); color: #fff; border-style: solid; }

//   .ct-footer-actions {
//     display: flex; justify-content: flex-end; gap: 12px;
//     padding-top: 24px; border-top: 1.5px solid var(--border); margin-top: 28px;
//   }

//   .ct-instruction-wrap { border: 1.5px solid var(--border); border-radius: var(--radius); overflow: hidden; }
//   .ct-instruction-header {
//     padding: 14px 20px; background: var(--canvas);
//     border-bottom: 1.5px solid var(--border);
//     font-size: 12px; font-weight: 600; text-transform: uppercase;
//     letter-spacing: .06em; color: var(--ink-soft);
//   }
//   .ct-instruction-body { padding: 20px; background: var(--surface); }

//   .ct-val-box { background: #fff5f5; border: 1.5px solid #fecaca; border-radius: var(--radius-sm); padding: 14px 18px; margin-bottom: 20px; }
//   .ct-val-box-title { font-weight: 600; color: var(--danger); margin-bottom: 6px; font-size: 14px; }
//   .ct-val-box ul { margin: 0; padding-left: 20px; }
//   .ct-val-box li { font-size: 13px; color: var(--danger); margin-bottom: 2px; }

//   /* ── Rule-based picker styles ───────────────────────────────── */
//   .ct-rule-list { display: flex; flex-direction: column; gap: 10px; }
//   .ct-rule-row {
//     border: 1.5px solid var(--border); border-radius: var(--radius-sm);
//     background: var(--surface); overflow: hidden;
//     transition: border-color var(--transition), box-shadow var(--transition);
//   }
//   .ct-rule-row:hover { box-shadow: var(--shadow-sm); }
//   .ct-rule-row--selected { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-lt); }
//   .ct-rule-row-main {
//     display: flex; align-items: center; gap: 14px;
//     padding: 14px 16px; cursor: pointer; user-select: none;
//   }
//   .ct-rule-radio-dot {
//     width: 20px; height: 20px; border-radius: 50%; flex-shrink: 0;
//     border: 2px solid var(--border); display: flex; align-items: center; justify-content: center;
//     transition: all var(--transition);
//   }
//   .ct-rule-radio-dot--on { border-color: var(--accent); background: var(--accent); }
//   .ct-rule-row-icon {
//     width: 34px; height: 34px; border-radius: 8px; flex-shrink: 0;
//     background: var(--accent-lt); color: var(--accent);
//     display: flex; align-items: center; justify-content: center;
//   }
//   .ct-rule-row-title { font-size: 14px; font-weight: 600; color: var(--ink); }
//   .ct-rule-row-meta { font-size: 12px; color: var(--ink-ghost); margin-top: 2px; }
//   .ct-rule-row-spacer { flex: 1; }
//   .ct-rule-expand-btn {
//     display: flex; align-items: center; justify-content: center;
//     width: 30px; height: 30px; border-radius: 50%; border: none;
//     background: transparent; color: var(--ink-ghost); cursor: pointer;
//     transition: all var(--transition); flex-shrink: 0;
//   }
//   .ct-rule-expand-btn:hover { background: var(--canvas); color: var(--ink); }
//   .ct-rule-row-details {
//     padding: 0 16px 16px 64px; border-top: 1px solid var(--border);
//     margin-top: 0px;
//   }
//   .ct-rule-subrow {
//     display: flex; align-items: center; justify-content: space-between; gap: 10px;
//     padding: 8px 0; font-size: 13px; color: var(--ink-soft);
//     border-bottom: 1px dashed var(--border);
//   }
//   .ct-rule-subrow:last-child { border-bottom: none; }
//   .ct-rule-subrow-badge {
//     font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 20px;
//     background: var(--accent-lt); color: var(--accent); flex-shrink: 0;
//   }
//   .ct-rule-pagination {
//     display: flex; align-items: center; justify-content: center; gap: 10px;
//     margin-top: 16px;
//   }
//   .ct-rule-page-btn {
//     padding: 6px 14px; border-radius: var(--radius-sm);
//     border: 1.5px solid var(--border); background: var(--surface);
//     font-size: 13px; font-weight: 500; color: var(--ink-soft);
//     cursor: pointer; transition: all var(--transition); font-family: inherit;
//   }
//   .ct-rule-page-btn:hover:not(:disabled) { border-color: var(--accent); color: var(--accent); }
//   .ct-rule-page-btn:disabled { opacity: .4; cursor: not-allowed; }
//   .ct-rule-page-label { font-size: 13px; color: var(--ink-ghost); }
//   .ct-rule-summary-banner {
//     display: flex; flex-wrap: wrap; gap: 12px; align-items: center;
//     padding: 14px 16px; border-radius: var(--radius-sm);
//     background: var(--accent-lt); border: 1.5px solid var(--border);
//     margin-bottom: 16px;
//   }
//   .ct-rule-summary-item { font-size: 13px; color: var(--ink-soft); }
//   .ct-rule-summary-item b { color: var(--ink); }

//   /* ── Difficulty breakdown chips ─────────────────────────────── */
//   .ct-diff-label {
//     font-size: 11px; font-weight: 600; text-transform: uppercase;
//     letter-spacing: .06em; color: var(--ink-ghost); margin-bottom: 8px; display: block;
//   }
//   .ct-diff-row { display: flex; flex-wrap: wrap; gap: 8px; }
//   .ct-diff-chip {
//     display: inline-flex; align-items: center; gap: 4px;
//     padding: 6px 14px; border-radius: 20px;
//     font-size: 12.5px; font-weight: 600;
//     border: 1.5px solid var(--border); background: var(--surface); color: var(--ink-soft);
//   }
//   .ct-diff-chip strong { font-weight: 700; }
//   .ct-diff-chip-easy { border-color: #86efac; background: #f0fdf4; color: #15803d; }
//   .ct-diff-chip-medium { border-color: #fde68a; background: #fffbeb; color: #b45309; }
//   .ct-diff-chip-hard { border-color: #fecaca; background: #fff5f5; color: #b91c1c; }
//   .ct-diff-chip-other { border-color: var(--border); background: var(--canvas); color: var(--ink-ghost); }

//   @keyframes ct-spin { to { transform: rotate(360deg); } }
// `;

// function StyleInject() {
//     useEffect(() => {
//         if (document.getElementById('ct-styles')) return;
//         const tag = document.createElement('style');
//         tag.id = 'ct-styles';
//         tag.textContent = STYLES;
//         document.head.appendChild(tag);
//     }, []);
//     return null;
// }

// function RadioPill({ label, name, value, checked, onChange }) {
//     return (
//         <label className={`ct-radio-pill${checked ? ' ct-radio-pill--selected' : ''}`}>
//             <input type="radio" name={name} value={value} checked={checked} onChange={onChange} />
//             {label}
//         </label>
//     );
// }

// // Pure CSS toggle — no hidden input, no label wrapping issues
// function Toggle({ checked, onChange }) {
//     return (
//         <div
//             className={`ct-toggle-track${checked ? ' ct-toggle-track--on' : ''}`}
//             onClick={onChange}
//             role="switch"
//             aria-checked={checked}
//             style={{ cursor: 'pointer' }}
//         >
//             <div className="ct-toggle-thumb" />
//         </div>
//     );
// }

// /*
//  * ── Rule Set Row ───────────────────────────────────────────────
//  * Renders a single question_selection_rules row from the paginated
//  * fetchRuleSetList response. Collapsed by default; expandable via
//  * framer-motion to reveal the individual leaf-level rules inside it.
//  * The UUID (set_uuid) is never rendered to the user — only used
//  * internally when selecting.
//  */
// function RuleSetRow({ ruleSet, isSelected, onSelect }) {
//     const [expanded, setExpanded] = useState(false);

//     const totalQuestionsToSelect =
//         ruleSet.total_questions_to_select ??
//         ruleSet.total_question_count ??
//         (Array.isArray(ruleSet.rules)
//             ? ruleSet.rules.reduce((sum, r) => sum + Number(r.question_count || 0), 0)
//             : 0);

//     return (
//         <div className={`ct-rule-row${isSelected ? ' ct-rule-row--selected' : ''}`}>
//             <div className="ct-rule-row-main" onClick={() => onSelect(ruleSet)}>
//                 <div className={`ct-rule-radio-dot${isSelected ? ' ct-rule-radio-dot--on' : ''}`} />
//                 <div className="ct-rule-row-icon">
//                     <FaLayerGroup size={15} />
//                 </div>
//                 <div>
//                     <div className="ct-rule-row-title">{ruleSet.set_name || 'Untitled Rule Set'}</div>
//                     <div className="ct-rule-row-meta">
//                         {(ruleSet.rules?.length || ruleSet.total_rules || 0)} rule(s) &middot; {totalQuestionsToSelect} question(s) required
//                         {ruleSet.institute_name ? <> &middot; {ruleSet.institute_name}</> : null}
//                     </div>
//                 </div>
//                 <div className="ct-rule-row-spacer" />
//                 {isSelected && <FaCheckCircle color="var(--success)" size={16} style={{ marginRight: 6 }} />}
//                 <button
//                     type="button"
//                     className="ct-rule-expand-btn"
//                     onClick={(e) => { e.stopPropagation(); setExpanded((p) => !p); }}
//                     title={expanded ? 'Hide details' : 'Show details'}
//                 >
//                     {expanded ? <FaChevronUp size={12} /> : <FaChevronDown size={12} />}
//                 </button>
//             </div>

//             <AnimatePresence initial={false}>
//                 {expanded && (
//                     <motion.div
//                         key="details"
//                         initial={{ height: 0, opacity: 0 }}
//                         animate={{ height: 'auto', opacity: 1 }}
//                         exit={{ height: 0, opacity: 0 }}
//                         transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
//                         style={{ overflow: 'hidden' }}
//                     >
//                         <div className="ct-rule-row-details">
//                             {(ruleSet.rules || []).map((rule) => (
//                                 <div className="ct-rule-subrow" key={rule.id}>
//                                     <span>
//                                         {rule.hierarchy
//                                             ? [rule.hierarchy.level1, rule.hierarchy.level2, rule.hierarchy.level3, rule.hierarchy.level4]
//                                                 .filter(Boolean)
//                                                 .join(' \u2192 ')
//                                             : rule.leaf_level_name || `Leaf level ${rule.leaf_level}`}
//                                         {rule.difficulty_name ? ` (${rule.difficulty_name})` : ''}
//                                     </span>
//                                     <span className="ct-rule-subrow-badge">{rule.question_count || 0} q</span>
//                                 </div>
//                             ))}
//                             {(!ruleSet.rules || ruleSet.rules.length === 0) && (
//                                 <div className="ct-rule-subrow"><span>No sub-rules found in this set.</span></div>
//                             )}
//                         </div>
//                     </motion.div>
//                 )}
//             </AnimatePresence>
//         </div>
//     );
// }

// /*
//  * ── Difficulty breakdown helpers ──────────────────────────────────
//  * Pure, presentation-only helpers. None of this touches formData /
//  * payload construction, so the API request bodies built in
//  * generatePayload() / testCreateApiCall() are completely unaffected.
//  */

// // Aggregates a selected rule set's leaf-level rules into
// // { "Easy": 4, "Medium": 6, "Hard": 2, ... } for a quick summary.
// function computeRuleSetDifficultyBreakdown(ruleSet) {
//     if (!ruleSet || !Array.isArray(ruleSet.rules)) return {};
//     return ruleSet.rules.reduce((acc, r) => {
//         const key = String(r.difficulty_name || 'Unspecified').trim() || 'Unspecified';
//         acc[key] = (acc[key] || 0) + Number(r.question_count || 0);
//         return acc;
//     }, {});
// }

// // Resolves the right breakdown source for a manual/automatic section:
// //  - "automatic" sections already track easy/medium/hard counts on the
// //    section itself (set by AutoSelectQuestions), so reuse those.
// //  - otherwise (manual, coding) use the breakdown captured when the
// //    question popup was closed (section.difficultyBreakdown).
// function getSectionDifficultyBreakdown(section) {
//     if (!section) return {};
//     if (section.question_selection_rule === 'automatic') {
//         const breakdown = {};
//         const easy = Number(section.easy_question_no || 0);
//         const medium = Number(section.medium_question_no || 0);
//         const hard = Number(section.hard_question_no || 0);
//         if (easy > 0) breakdown['Easy'] = easy;
//         if (medium > 0) breakdown['Medium'] = medium;
//         if (hard > 0) breakdown['Hard'] = hard;
//         return breakdown;
//     }
//     return section.difficultyBreakdown || {};
// }

// function getDifficultyChipClass(label) {
//     const l = String(label || '').toLowerCase();
//     if (l.includes('easy')) return 'ct-diff-chip ct-diff-chip-easy';
//     if (l.includes('medium')) return 'ct-diff-chip ct-diff-chip-medium';
//     if (l.includes('hard')) return 'ct-diff-chip ct-diff-chip-hard';
//     return 'ct-diff-chip ct-diff-chip-other';
// }

// // Renders "Easy: 4  Medium: 6  Hard: 2" style chips, sorted Easy → Medium →
// // Hard → anything else alphabetically. Shows emptyHint instead when there's
// // nothing to show yet (e.g. no questions chosen / no rule set selected).
// function DifficultyBreakdown({ breakdown, emptyHint }) {
//     const entries = Object.entries(breakdown || {}).filter(([, count]) => Number(count) > 0);
//     const priority = { easy: 0, medium: 1, hard: 2 };
//     entries.sort((a, b) => {
//         const pa = priority[a[0].toLowerCase()] ?? 99;
//         const pb = priority[b[0].toLowerCase()] ?? 99;
//         if (pa !== pb) return pa - pb;
//         return a[0].localeCompare(b[0]);
//     });

//     if (entries.length === 0) {
//         return emptyHint ? <div className="ct-choose-hint" style={{ marginTop: 10 }}>{emptyHint}</div> : null;
//     }

//     return (
//         <div style={{ marginTop: 14 }}>
//             <span className="ct-diff-label">Difficulty Breakdown</span>
//             <div className="ct-diff-row">
//                 {entries.map(([label, count]) => (
//                     <span key={label} className={getDifficultyChipClass(label)}>
//                         {label}: <strong>{count}</strong>
//                     </span>
//                 ))}
//             </div>
//         </div>
//     );
// }

// const TABS = [
//     { key: 'basic', label: 'Exam Information' },
//     { key: 'questions', label: 'Choose Questions' },
//     { key: 'instruction', label: 'Instructions' },
// ];

// export default function CreateTest() {
//     const navigate = useNavigate ? useNavigate() : null;
//     const { userData } = useSelector((state) => state.auth);
//     const [isLoading, setIsLoading] = useState(false);
//     const [pageLoading, setPageLoading] = useState(true);

//     const [institutes, setInstitutes] = useState([]);
//     const [institutesSecondList, setInstitutesSecondList] = useState([]);
//     const [subscriptionsList, setSubscriptionsList] = useState([]);
//     const [examTypeWeightages, setExamTypeWeightages] = useState([]);
//     const [globalLevel1Options, setGlobalLevel1Options] = useState([]);

//     const [activeTab, setActiveTab] = useState('basic');
//     const [formErrors, setFormErrors] = useState({});
//     const [tabErrors, setTabErrors] = useState([]);

//     // SHUFFLE RULE STATE
//     const [shuffleType, setShuffleType] = useState('No shuffle');

//     // ── PROCTORING STATE — default false ─────────────────────────────────────
//     const [isProctoringEnabled, setIsProctoringEnabled] = useState(false);

//     // ── RULE-BASED EXAM STATE — default false ────────────────────────────────
//     const [isRuleBased, setIsRuleBased] = useState(false);
//     const [selectedRuleSet, setSelectedRuleSet] = useState(null); // full rule set object
//     const [ruleSetList, setRuleSetList] = useState([]);
//     const [ruleSetLoading, setRuleSetLoading] = useState(false);
//     const [ruleSetPage, setRuleSetPage] = useState(1);
//     const [ruleSetPagination, setRuleSetPagination] = useState({
//         current_page: 1,
//         per_page: 10,
//         total_items: 0,
//         total_pages: 1,
//         has_next_page: false,
//         has_previous_page: false,
//     });

//     const sectionTypes = [
//         { id: 'coding', label: 'Coding', value: 'coding' },
//         { id: 'non-coding', label: 'Non-Coding', value: 'non-coding' },
//         { id: 'psycometric', label: 'Psychometric Questions', value: 'psycometric' },
//     ];

//     const getSectionTemplate = () => ({
//         id: uuidv4(),
//         section_name: '',
//         section_type: '',
//         level1: '',
//         level1Options: [],
//         level2: '',
//         level2Options: [],
//         level1Loading: false,
//         level2Loading: false,
//         total_question_no: '',
//         total_marks: '',
//         duration: '',
//         question_selection_rule: 'manual',
//         selectedTypes: [],
//         total_marks_auto: '',
//         questions: [],
//         easy_question_no: 0,
//         medium_question_no: 0,
//         hard_question_no: 0,
//         complexity: null,
//         question_type: null,
//         // UI-only: difficulty counts for whatever is currently selected in this
//         // section (manual / coding). Never sent to the API — see
//         // generatePayload(), which strips this key before building the payload.
//         difficultyBreakdown: {},
//     });

//     // ── Rule-based single section template ───────────────────────────────────
//     // Same shape as getSectionTemplate() so downstream code (payload builder,
//     // question bank builder) does not need to branch on shape — only on
//     // isRuleBased flag / question_selection_rule value.
//     const getRuleBasedSectionTemplate = () => ({
//         id: uuidv4(),
//         section_name: 'Aptitude (Rule Based)',
//         section_type: 'non-coding',
//         level1: null,
//         level1Options: [],
//         level2: null,
//         level2Options: [],
//         level1Loading: false,
//         level2Loading: false,
//         total_question_no: '',
//         total_marks: '',
//         duration: '',
//         question_selection_rule: 'rule_based',
//         selectedTypes: [],
//         total_marks_auto: '',
//         questions: [],
//         easy_question_no: 0,
//         medium_question_no: 0,
//         hard_question_no: 0,
//         complexity: null,
//         question_type: null,
//         difficultyBreakdown: {},
//     });

//     const [formData, setFormData] = useState({
//         assessmentType: '',
//         question_selection_rule: 'manual',
//         sections: [getSectionTemplate()],
//         institute_id: '',
//         test_name: '',
//         test_creater_id: userData?.user_id,
//         start_date: '',
//         end_date: '',
//         question_bank_id: '',
//         result_display_type: 'No result',
//         questions: [],
//         assessment_information: '',
//         subscription_id: '',
//         is_mock_test: false,
//         exam_type_weightage_id: null,
//     });

//     const [showPopup, setShowPopup] = useState(false);
//     const [popupData, setPopupData] = useState({ institute_id: null, levels: [], totalQuestions: 0, totalMarks: 0 });
//     const [showAutoSelectionSection, setShowAutoSelectionSection] = useState([]);
//     const [challengeQuestionsShow, setChallengeQuestionsShow] = useState(false);
//     const [challengePopupSectionId, setChallengePopupSectionId] = useState(null);
//     const [psycometricQuestionPopupOpen, setPsycometricQuestionPopupOpen] = useState(false);
//     const [psycometricPopupSectionId, setPsycometricPopupSectionId] = useState(null);

//     // ── Data loading ────────────────────────────────────────────────────────────
//     useEffect(() => {
//         (async function loadAll() {
//             try {
//                 const inst = await fetchInstitutes();
//                 const formatted = inst.data?.rows?.map((i) => ({ id: i.child_institute_id, name: i.name })) || [];
//                 const globalOption = { id: 0, name: 'Global' };
//                 setInstitutes([globalOption, ...formatted]);
//                 setInstitutesSecondList(inst.data?.rows || []);
//             } catch (err) {
//                 toast.error('Failed to fetch institutes.');
//             }

//             try {
//                 const token = localStorage.getItem('access_token');
//                 const resp = await fetch(`${VITE_BASE_URL}/child-institutes/all-levels`, {
//                     headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
//                 });
//                 const data = await resp.json();
//                 if (resp.ok && Array.isArray(data.data?.tree)) {
//                     const mapped = data.data.tree.map((n) => ({ id: n.id, label: n.name, value: n.id }));
//                     setGlobalLevel1Options(mapped);
//                     setFormData((prev) => ({
//                         ...prev,
//                         sections: prev.sections.map((s) => ({ ...s, level1Options: mapped })),
//                     }));
//                 } else {
//                     setGlobalLevel1Options([]);
//                 }
//             } catch (err) {
//                 toast.error('Failed to fetch levels');
//             }

//             try {
//                 const subs = await getAllSubscriptions();
//                 setSubscriptionsList((subs.data || []).map((s) => ({ id: s.id, name: s.name })));
//             } catch (err) {
//                 toast.error('Failed to fetch subscriptions');
//             }

//             try {
//                 const weightageResp = await getExamTypeWeightages();
//                 const rows = Array.isArray(weightageResp?.data) ? weightageResp.data : [];
//                 const formattedWeightages = rows.map((row) => ({
//                     id: row.id,
//                     value: row.id,
//                     label: `${row.exam_type_label || 'Untitled'}${row.weightage !== undefined && row.weightage !== null ? ` (${row.weightage})` : ''}`,
//                     name: `${row.exam_type || 'Untitled'}${row.weightage !== undefined && row.weightage !== null ? ` (${row.weightage})` : ''}`,
//                     exam_type: row.exam_type,
//                     weightage: row.weightage,
//                 }));
//                 setExamTypeWeightages([{ id: null, value: null, label: 'No Weightage', name: 'No Weightage', exam_type: null, weightage: null }, ...formattedWeightages]);
//             } catch (err) {
//                 toast.error('Failed to fetch exam type weightages');
//                 setExamTypeWeightages([{ id: null, value: null, label: 'No Weightage', name: 'No Weightage', exam_type: null, weightage: null }]);
//             }

//             setPageLoading(false);
//         })();
//     }, []);

//     // ── Rule set list loading (only when rule-based is on & questions tab active) ─
//     useEffect(() => {
//         if (!isRuleBased) return;
//         (async function loadRuleSets() {
//             setRuleSetLoading(true);
//             try {
//                 const resp = await fetchRuleSetList({ page: ruleSetPage, institute_id: formData.institute_id || undefined });
//                 const rows = Array.isArray(resp?.data) ? resp.data : [];
//                 setRuleSetList(rows);
//                 if (resp?.pagination) {
//                     setRuleSetPagination(resp.pagination);
//                 }
//             } catch (err) {
//                 toast.error('Failed to fetch question selection rule sets.');
//                 setRuleSetList([]);
//             } finally {
//                 setRuleSetLoading(false);
//             }
//         })();
//         // eslint-disable-next-line react-hooks/exhaustive-deps
//     }, [isRuleBased, ruleSetPage]);

//     // ── Validation ──────────────────────────────────────────────────────────────
//     const validateBasicTab = () => {
//         const errors = [];
//         if (!formData.institute_id) errors.push('Institute is required.');
//         if (!formData.test_name?.trim()) errors.push('Assessment name is required.');
//         if (!formData.start_date) errors.push('Start date & time is required.');
//         if (!formData.end_date) errors.push('End date & time is required.');
//         if (formData.start_date && formData.end_date && formData.start_date >= formData.end_date)
//             errors.push('End date must be after start date.');
//         return errors;
//     };

//     const isBasicComplete = () => validateBasicTab().length === 0;

//     const handleTabClick = (tabKey) => {
//         if (tabKey === 'basic') { setActiveTab('basic'); setTabErrors([]); return; }
//         const errs = validateBasicTab();
//         if (errs.length > 0) { setTabErrors(errs); setActiveTab('basic'); return; }
//         setTabErrors([]);
//         setActiveTab(tabKey);
//     };

//     const handleNextFromBasic = () => {
//         const errs = validateBasicTab();
//         if (errs.length > 0) { setTabErrors(errs); return; }
//         setTabErrors([]);
//         setActiveTab('questions');
//     };

//     const handleNextFromQuestions = () => {
//         if (isRuleBased && !selectedRuleSet) {
//             toast.error('Please select a question selection rule set before continuing.');
//             return;
//         }
//         setActiveTab('instruction');
//     };

//     // ── Form helpers ────────────────────────────────────────────────────────────
//     const updateSectionById = (sectionId, updater) => {
//         setFormData((prev) => ({
//             ...prev,
//             sections: prev.sections.map((sec) => (sec.id === sectionId ? updater(sec) : sec)),
//         }));
//     };

//     const addNewSection = () => {
//         const newSection = { ...getSectionTemplate(), level1Options: globalLevel1Options };
//         setFormData((prev) => ({ ...prev, sections: [...prev.sections, newSection] }));
//     };

//     const removeSection = (sectionId) => {
//         if (formData.sections.length <= 1) { toast.error('At least one section is required.'); return; }
//         setFormData((prev) => ({ ...prev, sections: prev.sections.filter((s) => s.id !== sectionId) }));
//     };

//     const getMockWeightageOption = () => {
//         return examTypeWeightages.find(
//             (item) => String(item.exam_type || '').trim().toLowerCase() === 'mock_test'
//         );
//     };

//     const getDefaultExamTypeWeightage = () => {
//         const currentId = formData.exam_type_weightage_id;
//         const found = examTypeWeightages.find((item) => {
//             if (currentId === null || currentId === undefined || currentId === '') {
//                 return item.id === null || item.value === null;
//             }
//             return String(item.id) === String(currentId) || String(item.value) === String(currentId);
//         });

//         return found ? { value: found.value, id: found.id, label: found.label || found.name } : null;
//     };

//     const handleMockToggle = () => {
//         setFormData((prev) => {
//             const nextMockValue = !prev.is_mock_test;

//             if (nextMockValue) {
//                 const mockOption = getMockWeightageOption();

//                 if (!mockOption) {
//                     toast.error('Mock test weightage option was not found. Please add mock_test in exam type weightages.');
//                     return prev;
//                 }

//                 return {
//                     ...prev,
//                     is_mock_test: true,
//                     exam_type_weightage_id: mockOption.id ?? mockOption.value ?? null,
//                 };
//             }

//             return {
//                 ...prev,
//                 is_mock_test: false,
//                 exam_type_weightage_id: null,
//             };
//         });
//     };

//     const handleExamTypeWeightageSelect = (selected) => {
//         const selectedId = selected?.value ?? selected?.id ?? selected ?? null;

//         const normalizedId =
//             selectedId === undefined || selectedId === null || selectedId === ''
//                 ? null
//                 : Number(selectedId);

//         const selectedOption = examTypeWeightages.find((item) => {
//             if (normalizedId === null) return item.id === null || item.value === null;
//             return String(item.id) === String(normalizedId) || String(item.value) === String(normalizedId);
//         });

//         const isMockSelected =
//             String(selectedOption?.exam_type || '').trim().toLowerCase() === 'mock_test';

//         setFormData((prev) => ({
//             ...prev,
//             exam_type_weightage_id: normalizedId,
//             is_mock_test: isMockSelected,
//         }));
//     };

//     const handleChange = (e) => {
//         const { name, value } = e.target;
//         setFormData((prev) => ({ ...prev, [name]: value }));
//     };

//     const handleSectionChange = (sectionId, key, value) => {
//         updateSectionById(sectionId, (sec) => ({ ...sec, [key]: value }));
//     };

//     const handleLevel1Select = async (sectionId, selected) => {
//         const levelId = selected?.value ?? selected ?? '';
//         updateSectionById(sectionId, (sec) => ({
//             ...sec, level1: levelId, level2: '', level2Options: [], level1Loading: true,
//         }));
//         try {
//             const token = localStorage.getItem('access_token');
//             const response = await fetch(`${VITE_BASE_URL}/child-institutes/get-level?level_id=${levelId}`, {
//                 method: 'GET',
//                 headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
//             });
//             const data = await response.json();
//             const formatted = data?.data?.[0]?.sublevels?.map((l) => ({ id: l.id, label: l.name, value: l.id })) || [];
//             updateSectionById(sectionId, (sec) => ({ ...sec, level2Options: formatted, level1Loading: false }));
//         } catch (err) {
//             toast.error('Failed to fetch level details');
//             updateSectionById(sectionId, (sec) => ({ ...sec, level1Loading: false }));
//         }
//     };

//     const handleLevel2Select = (sectionId, selected) => {
//         const levelId = selected?.value ?? selected ?? '';
//         updateSectionById(sectionId, (sec) => ({ ...sec, level2: levelId }));
//     };

//     const handleChooseQuestion = (sectionId) => {
//         const payload = generatePayload();
//         const sectionIndex = payload.sections.findIndex((s) => s.id === sectionId);
//         setPopupData({ ...payload, sectionIndex, questions: payload.sections?.[sectionIndex]?.questions || [] });
//         const rule = payload.sections[sectionIndex].question_selection_rule;
//         if (rule === 'manual') {
//             setShowAutoSelectionSection((prev) => prev.filter((i) => i !== sectionId));
//             setShowPopup(true);
//         } else {
//             setShowAutoSelectionSection((prev) => (prev.includes(sectionId) ? prev : [...prev, sectionId]));
//             setShowPopup(false);
//         }
//     };

//     const handelClose = (result, type) => {
//         console.log("jkl");
//         setShowPopup(false);
//         setChallengeQuestionsShow(false);
//         setPsycometricQuestionPopupOpen(false);
//         if (!result) return;

//         if (type !== 'psycometric') {
//             const sectionId = type === 'coding' ? result.sectionIndex : formData.sections[result.sectionIndex]?.id;
//             if (!sectionId) return;
//             updateSectionById(sectionId, (sec) => ({
//                 ...sec,
//                 questions: result.questions,
//                 total_marks: result.marks,
//                 total_question_no: result.total_questions,
//                 // UI-only difficulty counts, captured by QuestionPopup /
//                 // CodingChallengesPopup when the popup is closed. Stripped
//                 // out of the payload in generatePayload() — never sent to
//                 // the API.
//                 difficultyBreakdown: result.difficulty_breakdown || {},
//             }));
//         } else {
//             console.log("result is ", result);
//             const sectionId = result.sectionIndex;
//             updateSectionById(sectionId, (sec) => ({
//                 ...sec,
//                 questions: result.questions,
//                 total_marks: result.questions.length * 5,
//                 total_question_no: result.questions.length,
//             }));
//         }
//     };

//     // ── Rule-based: toggle handler ────────────────────────────────────────────
//     // Switching modes resets the sections array to the appropriate single
//     // template so previously configured manual/automatic/upload sections
//     // (or a rule-based section) never leak into the other mode's payload.
//     const handleRuleBasedToggle = () => {
//         setIsRuleBased((prev) => {
//             const next = !prev;

//             if (next) {
//                 setSelectedRuleSet(null);
//                 setRuleSetPage(1);
//                 setFormData((f) => ({
//                     ...f,
//                     question_selection_rule: 'rule_based',
//                     sections: [getRuleBasedSectionTemplate()],
//                 }));
//             } else {
//                 setSelectedRuleSet(null);
//                 setFormData((f) => ({
//                     ...f,
//                     question_selection_rule: 'manual',
//                     sections: [{ ...getSectionTemplate(), level1Options: globalLevel1Options }],
//                 }));
//             }

//             return next;
//         });
//     };

//     // ── Rule-based: select a rule set row ─────────────────────────────────────
//     // Assumes each question in the DB is worth 1 mark: needed questions per
//     // rule row == total marks contribution of that row. Total exam marks ==
//     // sum of question_count across every rule row in the selected set.
//     const handleSelectRuleSet = (ruleSet) => {
//         setSelectedRuleSet(ruleSet);

//         const totalQuestionsNeeded =
//             ruleSet.total_questions_to_select ??
//             ruleSet.total_question_count ??
//             (Array.isArray(ruleSet.rules)
//                 ? ruleSet.rules.reduce((sum, r) => sum + Number(r.question_count || 0), 0)
//                 : 0);

//         // 1 mark per question, so total marks == total questions needed.
//         const totalMarks = totalQuestionsNeeded;

//         setFormData((prev) => ({
//             ...prev,
//             sections: prev.sections.map((sec) => ({
//                 ...sec,
//                 level1: null,
//                 level2: null,
//                 level1Options: [],
//                 level2Options: [],
//                 question_selection_rule: 'rule_based',
//                 total_question_no: null, // intentionally left null, as before
//                 total_marks: totalMarks,
//                 questions: [],
//             })),
//         }));
//     };

//     const generatePayload = () => ({
//         institute_id: formData.institute_id || '',
//         assessmentType: formData.sections.length > 1 ? 'multiple' : 'single',
//         test_name: formData.test_name || '',
//         question_bank_id: formData.question_bank_id || '',
//         question_selection_rule: formData.question_selection_rule || '',
//         result_display_type: formData.result_display_type || '',
//         start_date: formData.start_date || '',
//         end_date: formData.end_date || '',
//         test_creater_id: formData.test_creater_id || '',
//         assessment_information: formData.assessment_information || '',
//         questions: formData.questions || [],
//         sections: formData.sections.map(
//             ({ level1Options, level2Options, level1Loading, level2Loading, difficultyBreakdown, ...section }) => section
//         ),
//         subscription_id: formData.subscription_id || '',
//         is_mock_test: formData.is_mock_test || false,
//         exam_type_weightage_id:
//             formData.exam_type_weightage_id === undefined ||
//                 formData.exam_type_weightage_id === null ||
//                 formData.exam_type_weightage_id === ''
//                 ? null
//                 : Number(formData.exam_type_weightage_id),
//     });

//     const handleAutomaticQuestionData = (sectionId, data) => {
//         updateSectionById(sectionId, (sec) => ({ ...sec, ...data }));
//     };

//     function handleChallengeQuestionsShow(sectionId) {
//         setChallengePopupSectionId(sectionId);
//         setChallengeQuestionsShow(true);
//     }

//     function handlePsycometricQuestionsShow(sectionId) {
//         setPsycometricPopupSectionId(sectionId);
//         setPsycometricQuestionPopupOpen(true);
//     }

//     function getDefaultSectionType(value) {
//         if (!value) return null;
//         const found = sectionTypes.find((s) => s.value === value || s.id === value);
//         return found ? { value: found.id, label: found.label } : null;
//     }

//     function checkSelectedInstitutePersonalSubOrNot() {
//         const targetInstitute = institutesSecondList.find(
//             (i) => i.child_institute_id === parseInt(formData.institute_id)
//         );
//         return !!targetInstitute?.is_personal_subscription;
//     }

//     // ── Submit ──────────────────────────────────────────────────────────────────
//     const handleSubmit = async (e) => {
//         e.preventDefault();

//         // ── Rule-based path: skip question bank creation entirely, go straight
//         // to createAssessment with the rule set UUID. No test_question_bank row
//         // gets created for rule-based exams.
//         if (isRuleBased) {
//             if (!selectedRuleSet) {
//                 toast.error('Please select a question selection rule set.');
//                 setActiveTab('questions');
//                 return;
//             }
//             const section = formData.sections[0];
//             if (!section?.duration) {
//                 toast.error('Please provide a duration for the section.');
//                 setActiveTab('questions');
//                 return;
//             }
//             await testCreateApiCall(null);
//             return;
//         }

//         const payload = generatePayload();
//         console.log("Generated payload for submission: ", payload.sections[0].questions);

//         const questionBankPayload = {
//             institute_id: payload.institute_id,
//             section: payload.sections.map((section) => ({
//                 uuid: uuidv4(),
//                 level1: section.level1,
//                 level2: section.level2,
//                 level3: null,
//                 level4: null,
//                 section_name: section.section_name,
//                 marks: section.question_selection_rule === 'automatic'
//                     ? parseInt(section.total_marks_auto || 0)
//                     : parseInt(section.total_marks || 0),
//                 duration: section.duration,
//                 questions: section.questions,
//                 selection_type: section.question_selection_rule,
//                 question_type: section.question_selection_rule === 'automatic' ? section.question_type : null,
//                 easy_question_no: section.question_selection_rule === 'automatic' ? section.easy_question_no || 0 : null,
//                 hard_question_no: section.question_selection_rule === 'automatic' ? section.hard_question_no || 0 : null,
//                 question_no: section.question_selection_rule === 'automatic'
//                     ? Number(section.easy_question_no || 0) + Number(section.medium_question_no || 0) + Number(section.hard_question_no || 0)
//                     : section.total_question_no,
//                 medium_question_no: section.question_selection_rule === 'automatic' ? section.medium_question_no || 0 : null,
//                 complexity: section.question_selection_rule === 'automatic' ? section.complexity : null,
//                 section_type: section.section_type,
//             })),
//         };

//         try {
//             setIsLoading(true);
//             console.log(questionBankPayload);
//             const response = await createAssessmentQuestionsBank(questionBankPayload);
//             if (response.success) {
//                 await testCreateApiCall(response.data.question_bank_id);
//             } else {
//                 const warningMessages = response.warnings?.length ? response.warnings.join(' | ') : 'Something went wrong';
//                 toast.error(`Warning(s): ${warningMessages}`);
//             }
//         } catch (error) {
//             if (error.response) {
//                 toast.error(error.response?.data?.message || 'Server error. Please try again later.');
//             } else if (error.request) {
//                 toast.error('Network error. Please check your connection and try again.');
//             } else {
//                 toast.error(error?.message || 'Something went wrong');
//             }
//         } finally {
//             setIsLoading(false);
//         }
//     };

//     // ── is_proctoring_enabled sent ONLY here, in the createAssessment call ──────
//     // Rule-based fields (is_rule_based, question_selection_rule_uuid) are also
//     // sent only here — question_bank_id is omitted/null in the rule-based case
//     // since no test_question_bank row is created.
//     const testCreateApiCall = async (questionBankId) => {
//         try {
//             setIsLoading(true);
//             const payload = generatePayload();

//             const requestBody = {
//                 institute_id: parseInt(payload.institute_id),
//                 test_name: payload.test_name,
//                 test_creater_id: userData.user_id,
//                 start_date: payload.start_date,
//                 end_date: payload.end_date,
//                 result_rule: payload.result_display_type,
//                 shuffle_rule: shuffleType,
//                 assessment_information: payload.assessment_information,
//                 assessmentType: payload.assessmentType,
//                 subscription_id: payload.subscription_id,
//                 is_mock_test: payload.is_mock_test,
//                 exam_type_weightage_id: payload.exam_type_weightage_id,
//                 is_proctoring_enabled: isProctoringEnabled,  // ← added only here

//                 // ── Rule-based fields — added only here ──
//                 is_rule_based: isRuleBased,
//                 question_selection_rule_uuid: isRuleBased ? (selectedRuleSet?.set_uuid || null) : null,
//             };

//             if (isRuleBased) {
//                 // No question bank row exists for rule-based exams.
//                 requestBody.question_bank_id = null;
//                 requestBody.duration = formData.sections[0]?.duration || null;
//                 requestBody.total_marks = formData.sections[0]?.total_marks || 0;
//             } else {
//                 requestBody.question_bank_id = questionBankId;
//             }

//             const response = await createAssessment(requestBody);
//             if (response.success) {
//                 toast.success('Assessment created successfully!');
//                 setTimeout(() => navigate('/admin/all-tests'), 500);
//             } else {
//                 toast.error(response.message || 'Something went wrong while creating the assessment.');
//             }
//         } catch (error) {
//             toast.error(error.message || 'An error occurred while creating the assessment. Please try again.');
//         } finally {
//             setIsLoading(false);
//         }
//     };

//     useEffect(() => { }, [challengePopupSectionId]);

//     const tabIndex = TABS.findIndex((t) => t.key === activeTab);
//     const progressPct = Math.round(((tabIndex + 1) / TABS.length) * 100);

//     // ── Loading state ───────────────────────────────────────────────────────────
//     if (pageLoading) {
//         return (
//             <RootLayout title="Create Assessment">
//                 <div className="w-full min-h-[30vh] flex justify-center items-center">
//                     <Spinner />
//                 </div>
//             </RootLayout>
//         );
//     }

//     const ruleBasedSection = formData.sections[0];

//     // ── Render ──────────────────────────────────────────────────────────────────
//     return (
//         <RootLayout title="Create Assessment">
//             <StyleInject />
//             <div className="ct-root" style={{ padding: '24px' }}>

//                 {/* ── Popups (completely untouched) ── */}
//                 {challengeQuestionsShow && (
//                     <CodingChallengesPopup
//                         onClose={handelClose}
//                         sectionIndex={challengePopupSectionId}
//                         popUpData={popupData}
//                         selectedQuestionsList={formData.sections.find((s) => s.id === challengePopupSectionId)?.questions || []}
//                     />
//                 )}
//                 {psycometricQuestionPopupOpen && (
//                     <PsycometricQuestionPopup
//                         onClose={handelClose}
//                         sectionIndex={psycometricPopupSectionId}
//                         popUpData={popupData}
//                         selectedQuestionsList={formData.sections.find((s) => s.id === psycometricPopupSectionId)?.questions || []}
//                         institute_id={formData.institute_id}
//                     />
//                 )}

//                 {/* ── Header ── */}
//                 <div className="ct-header">
//                     <button className="ct-back-btn" type="button" onClick={() => navigate && navigate(-1)}>
//                         <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
//                             <path d="M9 2L4 7L9 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
//                         </svg>
//                         Back
//                     </button>

//                     {/* Step tabs */}
//                     <div className="ct-steps">
//                         {TABS.map((tab, i) => {
//                             const isActive = activeTab === tab.key;
//                             const isDone = tabIndex > i;
//                             const isLocked = i > 0 && !isBasicComplete();
//                             return (
//                                 <React.Fragment key={tab.key}>
//                                     {i > 0 && <div className="ct-step-divider" />}
//                                     <button
//                                         type="button"
//                                         className={[
//                                             'ct-step',
//                                             isActive ? 'ct-step--active' : '',
//                                             isDone ? 'ct-step--done' : '',
//                                             isLocked ? 'ct-step--locked' : '',
//                                         ].join(' ')}
//                                         onClick={() => handleTabClick(tab.key)}
//                                         title={isLocked ? 'Complete Exam Information first' : ''}
//                                     >
//                                         <span className="ct-step-num">
//                                             {isDone ? (
//                                                 <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
//                                                     <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
//                                                 </svg>
//                                             ) : i + 1}
//                                         </span>
//                                         {tab.label}
//                                         {isLocked && (
//                                             <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ opacity: 0.6 }}>
//                                                 <rect x="2" y="5" width="8" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
//                                                 <path d="M4 5V3.5a2 2 0 114 0V5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
//                                             </svg>
//                                         )}
//                                     </button>
//                                 </React.Fragment>
//                             );
//                         })}
//                     </div>

//                     <div style={{ width: 80 }} />
//                 </div>

//                 {/* Progress bar */}
//                 <div className="ct-progress-bar-wrap">
//                     <div className="ct-progress-bar" style={{ width: `${progressPct}%` }} />
//                 </div>

//                 {/* Validation error box */}
//                 {tabErrors.length > 0 && (
//                     <div className="ct-val-box">
//                         <div className="ct-val-box-title">&#9888; Please fix the following before continuing:</div>
//                         <ul>{tabErrors.map((e, i) => <li key={i}>{e}</li>)}</ul>
//                     </div>
//                 )}

//                 {/* ════════════════════════════════════════════════════
//             TAB 1 — EXAM INFORMATION
//         ════════════════════════════════════════════════════ */}
//                 {activeTab === 'basic' && (
//                     <form onSubmit={(e) => { e.preventDefault(); handleNextFromBasic(); }}>
//                         <div className="ct-card">
//                             <h2 className="ct-section-heading">Exam Information</h2>
//                             <p className="ct-section-sub">Fill in the core details about this assessment before adding questions.</p>

//                             <div className="ct-grid-2">
//                                 <div>
//                                     <MultiSelectDropdown
//                                         label="Select Institute"
//                                         options={institutes}
//                                         value={formData.institute_id ? [Number(formData.institute_id)] : []}
//                                         onChange={(value) => {
//                                             console.log("value is ", value);
//                                             const selectedId = value[0]?.toString();
//                                             setFormData((prev) => ({ ...prev, institute_id: selectedId }));
//                                             setTabErrors([]);
//                                         }}
//                                         multiple={false}
//                                     />
//                                     {formErrors.institute_id && <p className="ct-field-error">&#9888; {formErrors.institute_id}</p>}
//                                 </div>

//                                 <div>
//                                     <InputField
//                                         label="Assessment Name"
//                                         name="test_name"
//                                         placeholder="Enter Assessment name"
//                                         value={formData.test_name}
//                                         onChange={(e) => { handleChange(e); setTabErrors([]); }}
//                                     />
//                                     {formErrors.test_name && <p className="ct-field-error">&#9888; {formErrors.test_name}</p>}
//                                 </div>

//                                 <div>
//                                     <InputField
//                                         label="Start Date & Time"
//                                         name="start_date"
//                                         type="datetime-local"
//                                         value={formData.start_date}
//                                         onChange={(e) => { handleChange(e); setTabErrors([]); }}
//                                     />
//                                     {formErrors.start_date && <p className="ct-field-error">&#9888; {formErrors.start_date}</p>}
//                                 </div>

//                                 <div>
//                                     <InputField
//                                         label="End Date & Time"
//                                         name="end_date"
//                                         type="datetime-local"
//                                         value={formData.end_date}
//                                         onChange={(e) => { handleChange(e); setTabErrors([]); }}
//                                     />
//                                     {formErrors.end_date && <p className="ct-field-error">&#9888; {formErrors.end_date}</p>}
//                                 </div>
//                             </div>

//                             <div style={{ marginTop: 20 }}>
//                                 <CustomSelect
//                                     label="Exam Type / Weightage"
//                                     data={examTypeWeightages}
//                                     config={{ key: 'value', label: 'label' }}
//                                     defaultValue={getDefaultExamTypeWeightage()}
//                                     onSelect={handleExamTypeWeightageSelect}
//                                 />
//                                 <p style={{ marginTop: 6, fontSize: 12, color: 'var(--ink-ghost)' }}>
//                                     Select "No Weightage" to send null. Selecting mock_test automatically marks this as a mock test.
//                                 </p>
//                             </div>

//                             {/* ── Toggle row: Mock Test + Proctoring + Rule Based side by side ── */}
//                             <div style={{ marginTop: 20, display: 'flex', flexWrap: 'wrap', gap: 12 }}>

//                                 {/* Mock Test toggle — completely unchanged */}
//                                 <div
//                                     className={`ct-toggle-row${formData.is_mock_test ? ' ct-toggle-row--active' : ''}`}
//                                     onClick={handleMockToggle}
//                                 >
//                                     <Toggle
//                                         checked={formData.is_mock_test}
//                                         onChange={handleMockToggle}
//                                     />
//                                     <span className="ct-toggle-label">Mark as Mock Test</span>
//                                 </div>

//                                 {/* Proctoring toggle — unchanged, default off */}
//                                 <div
//                                     className={`ct-toggle-row${isProctoringEnabled ? ' ct-toggle-row--active' : ''}`}
//                                     onClick={() => setIsProctoringEnabled((prev) => !prev)}
//                                 >
//                                     <Toggle
//                                         checked={isProctoringEnabled}
//                                         onChange={() => setIsProctoringEnabled((prev) => !prev)}
//                                     />
//                                     <span className="ct-toggle-label">Proctoring Enabled</span>
//                                 </div>

//                                 {/* Rule Based toggle — NEW, default off */}
//                                 <div
//                                     className={`ct-toggle-row${isRuleBased ? ' ct-toggle-row--active' : ''}`}
//                                     onClick={handleRuleBasedToggle}
//                                 >
//                                     <Toggle
//                                         checked={isRuleBased}
//                                         onChange={handleRuleBasedToggle}
//                                     />
//                                     <span className="ct-toggle-label">Rule Based Question Selection</span>
//                                 </div>

//                             </div>

//                             {isRuleBased && (
//                                 <p style={{ marginTop: 10, fontSize: 12, color: 'var(--ink-ghost)' }}>
//                                     Rule-based exams use a single aptitude section. Manual question / level selection is disabled — questions
//                                     are pulled automatically based on the rule set you choose on the next step.
//                                 </p>
//                             )}

//                             {checkSelectedInstitutePersonalSubOrNot() && (
//                                 <div style={{ marginTop: 20 }}>
//                                     <MultiSelectDropdown
//                                         label="Select Subscription Type"
//                                         options={subscriptionsList}
//                                         value={formData.subscription_id}
//                                         onChange={(value) => {
//                                             const selectedId = value[0]?.toString();
//                                             setFormData((prev) => ({ ...prev, subscription_id: selectedId }));
//                                         }}
//                                         multiple={false}
//                                     />
//                                 </div>
//                             )}

//                             <div className="ct-divider" />

//                             {/* Result display */}
//                             <div>
//                                 <span className="ct-radio-group-label">Result Display Option</span>
//                                 <div className="ct-radio-pills">
//                                     {[
//                                         { value: 'No result', label: 'No Result' },
//                                         { value: 'Result immediately after exam submission', label: 'Automatic' },
//                                         { value: 'Result immediately after exam completion', label: 'Manual' },
//                                     ].map((opt) => (
//                                         <RadioPill
//                                             key={opt.value}
//                                             label={opt.label}
//                                             name="result_display_type"
//                                             value={opt.value}
//                                             checked={formData.result_display_type === opt.value}
//                                             onChange={handleChange}
//                                         />
//                                     ))}
//                                 </div>
//                             </div>

//                             {/* Shuffle type */}
//                             <div style={{ marginTop: 22 }}>
//                                 <span className="ct-radio-group-label">Shuffle Type</span>
//                                 <div className="ct-radio-pills">
//                                     {[
//                                         { value: 'No shuffle', label: 'No Shuffle' },
//                                         { value: 'Shuffle when students will attempt the exam', label: 'Shuffle on Attempt' },
//                                     ].map((opt) => (
//                                         <RadioPill
//                                             key={opt.value}
//                                             label={opt.label}
//                                             name="shuffle_type"
//                                             value={opt.value}
//                                             checked={shuffleType === opt.value}
//                                             onChange={() => setShuffleType(opt.value)}
//                                         />
//                                     ))}
//                                 </div>
//                             </div>

//                             <div className="ct-footer-actions">
//                                 <button type="submit" className="ct-primary-btn">
//                                     Continue to Questions
//                                     <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
//                                         <path d="M3 8H13M9 4L13 8L9 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
//                                     </svg>
//                                 </button>
//                             </div>
//                         </div>
//                     </form>
//                 )}

//                 {/* ════════════════════════════════════════════════════
//             TAB 2 — CHOOSE QUESTIONS
//         ════════════════════════════════════════════════════ */}
//                 {activeTab === 'questions' && (
//                     <div>
//                         <div className="ct-card" style={{ padding: '20px 32px 16px' }}>
//                             <h2 className="ct-section-heading">Choose Questions</h2>
//                             <p className="ct-section-sub">
//                                 {isRuleBased
//                                     ? 'Select a question selection rule set below. Questions will be picked automatically according to that rule set.'
//                                     : 'Configure each section — add question types, levels, and select questions.'}
//                             </p>
//                         </div>

//                         {/* ══════════════ RULE-BASED FLOW ══════════════ */}
//                         {isRuleBased ? (
//                             <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 16 }}>
//                                 <div className="ct-section-block">
//                                     <div className="ct-section-block-header">
//                                         <span className="ct-section-badge">
//                                             <span className="ct-section-badge-num">1</span>
//                                             {ruleBasedSection?.section_name || 'Aptitude (Rule Based)'}
//                                         </span>
//                                     </div>

//                                     {/* Duration — still required */}
//                                     <div className="ct-stat-row">
//                                         <div className="ct-stat-chip">
//                                             <span className="ct-stat-chip-label">Questions Required</span>
//                                             <span className="ct-stat-chip-value">
//                                                 {selectedRuleSet
//                                                     ? (selectedRuleSet.total_questions_to_select ??
//                                                         selectedRuleSet.total_question_count ??
//                                                         (selectedRuleSet.rules || []).reduce((s, r) => s + Number(r.question_count || 0), 0))
//                                                     : '—'}
//                                             </span>
//                                         </div>
//                                         <div className="ct-stat-chip">
//                                             <span className="ct-stat-chip-label">Total Marks (1 / question)</span>
//                                             <span className="ct-stat-chip-value">{ruleBasedSection?.total_marks || '—'}</span>
//                                         </div>
//                                         <div className="ct-stat-chip" style={{ flex: 1, minWidth: 160 }}>
//                                             <span className="ct-stat-chip-label">Duration (min)</span>
//                                             <input
//                                                 type="number"
//                                                 className="ct-stat-chip-input"
//                                                 value={ruleBasedSection?.duration || ''}
//                                                 placeholder="e.g. 60"
//                                                 onChange={(e) => handleSectionChange(ruleBasedSection.id, 'duration', e.target.value)}
//                                             />
//                                         </div>
//                                     </div>

//                                     {/* Difficulty breakdown — aggregated from the selected rule set's rules */}
//                                     <DifficultyBreakdown
//                                         breakdown={computeRuleSetDifficultyBreakdown(selectedRuleSet)}
//                                         emptyHint="Select a rule set below to see its difficulty breakdown."
//                                     />

//                                     <div className="ct-divider" />

//                                     {selectedRuleSet && (
//                                         <div className="ct-rule-summary-banner">
//                                             <FaCheckCircle color="var(--success)" size={14} />
//                                             <span className="ct-rule-summary-item">
//                                                 Selected rule set: <b>{selectedRuleSet.set_name}</b>
//                                             </span>
//                                         </div>
//                                     )}

//                                     <span className="ct-radio-group-label" style={{ marginBottom: 12 }}>
//                                         <FaListUl style={{ marginRight: 6, verticalAlign: 'middle' }} />
//                                         Available Rule Sets
//                                     </span>

//                                     {ruleSetLoading ? (
//                                         <div style={{ padding: '24px 0', display: 'flex', justifyContent: 'center' }}><Spinner /></div>
//                                     ) : ruleSetList.length === 0 ? (
//                                         <div className="ct-choose-hint">No question selection rule sets found for this institute.</div>
//                                     ) : (
//                                         <div className="ct-rule-list">
//                                             {ruleSetList.map((ruleSet) => (
//                                                 <RuleSetRow
//                                                     key={ruleSet.set_uuid}
//                                                     ruleSet={ruleSet}
//                                                     isSelected={selectedRuleSet?.set_uuid === ruleSet.set_uuid}
//                                                     onSelect={handleSelectRuleSet}
//                                                 />
//                                             ))}
//                                         </div>
//                                     )}

//                                     {ruleSetPagination.total_pages > 1 && (
//                                         <div className="ct-rule-pagination">
//                                             <button
//                                                 type="button"
//                                                 className="ct-rule-page-btn"
//                                                 disabled={!ruleSetPagination.has_previous_page}
//                                                 onClick={() => setRuleSetPage((p) => Math.max(1, p - 1))}
//                                             >
//                                                 Previous
//                                             </button>
//                                             <span className="ct-rule-page-label">
//                                                 Page {ruleSetPagination.current_page} of {ruleSetPagination.total_pages}
//                                             </span>
//                                             <button
//                                                 type="button"
//                                                 className="ct-rule-page-btn"
//                                                 disabled={!ruleSetPagination.has_next_page}
//                                                 onClick={() => setRuleSetPage((p) => p + 1)}
//                                             >
//                                                 Next
//                                             </button>
//                                         </div>
//                                     )}
//                                 </div>
//                             </div>
//                         ) : (
//                             /* ══════════════ EXISTING NON-RULE-BASED FLOW (untouched) ══════════════ */
//                             <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 16 }}>
//                                 {formData.sections.map((section, idx) => (
//                                     <div key={section.id} className="ct-section-block">

//                                         {/* Section header */}
//                                         <div className="ct-section-block-header">
//                                             <span className="ct-section-badge">
//                                                 <span className="ct-section-badge-num">{idx + 1}</span>
//                                                 {section.section_name || `Section ${idx + 1}`}
//                                             </span>
//                                             <button className="ct-remove-btn" type="button" onClick={() => removeSection(section.id)}>
//                                                 <FaTrash size={12} /> Remove
//                                             </button>
//                                         </div>

//                                         {/* Section name */}
//                                         <div style={{ marginBottom: 16 }}>
//                                             <InputField
//                                                 label="Section Name"
//                                                 name={`section_name_${section.id}`}
//                                                 value={section.section_name}
//                                                 onChange={(e) => handleSectionChange(section.id, 'section_name', e.target.value)}
//                                             />
//                                         </div>

//                                         {/* Section type + levels */}
//                                         <div className="ct-grid-3" style={{ marginBottom: 16 }}>
//                                             <div>
//                                                 <CustomSelect
//                                                     label="Please select the section type"
//                                                     data={sectionTypes}
//                                                     config={{ key: 'id', label: 'label' }}
//                                                     onSelect={(val) => handleSectionChange(section.id, 'section_type', val?.value ?? val?.id ?? val)}
//                                                     defaultValue={getDefaultSectionType(section.section_type)}
//                                                 />
//                                             </div>
//                                             {section.section_type === 'non-coding' && (
//                                                 <>
//                                                     <div>
//                                                         <CustomSelect
//                                                             label="Level 1"
//                                                             data={section.level1Options || globalLevel1Options}
//                                                             config={{ key: 'value', label: 'label' }}
//                                                             defaultValue={section.level1
//                                                                 ? { value: section.level1, label: section.level1Options.find((o) => o.value === section.level1)?.label || '' }
//                                                                 : null}
//                                                             onSelect={(val) => handleLevel1Select(section.id, val)}
//                                                         />
//                                                     </div>
//                                                     <div>
//                                                         {section.level1Loading ? (
//                                                             <div style={{ paddingTop: 24 }}><Spinner /></div>
//                                                         ) : (
//                                                             section.level2Options.length > 0 && section.level1 && (
//                                                                 <CustomSelect
//                                                                     label="Level 2"
//                                                                     data={section.level2Options}
//                                                                     config={{ key: 'value', label: 'label' }}
//                                                                     defaultValue={section.level2
//                                                                         ? { value: section.level2, label: section.level2Options.find((o) => o.value === section.level2)?.label || '' }
//                                                                         : null}
//                                                                     onSelect={(val) => handleLevel2Select(section.id, val)}
//                                                                 />
//                                                             )
//                                                         )}
//                                                     </div>
//                                                 </>
//                                             )}
//                                         </div>

//                                         {/* Stat chips — questions, marks, duration */}
//                                         <div className="ct-stat-row">
//                                             <div className="ct-stat-chip">
//                                                 <span className="ct-stat-chip-label">Questions</span>
//                                                 <span className="ct-stat-chip-value">{section.total_question_no || '—'}</span>
//                                             </div>
//                                             {section.section_type !== 'psycometric' && (
//                                                 <div className="ct-stat-chip">
//                                                     <span className="ct-stat-chip-label">Total Marks</span>
//                                                     <span className="ct-stat-chip-value">{section.total_marks || '—'}</span>
//                                                 </div>
//                                             )}
//                                             <div className="ct-stat-chip" style={{ flex: 1, minWidth: 160 }}>
//                                                 <span className="ct-stat-chip-label">Duration (min)</span>
//                                                 <input
//                                                     type="number"
//                                                     className="ct-stat-chip-input"
//                                                     value={section.duration}
//                                                     placeholder="e.g. 60"
//                                                     onChange={(e) => handleSectionChange(section.id, 'duration', e.target.value)}
//                                                 />
//                                             </div>
//                                         </div>

//                                         {/* Difficulty breakdown — manual selection (QuestionPopup / CodingChallengesPopup)
//                                             or automatic selection (easy/medium/hard counts on the section itself).
//                                             Not shown for psychometric sections. */}
//                                         {(section.section_type === 'coding' || section.section_type === 'non-coding') && (
//                                             <DifficultyBreakdown
//                                                 breakdown={getSectionDifficultyBreakdown(section)}
//                                                 emptyHint="Choose questions to see the difficulty breakdown for this section."
//                                             />
//                                         )}

//                                         {/* Question selection rule (non-coding only) */}
//                                         {section.section_type === 'non-coding' && (
//                                             <div style={{ marginTop: 20 }}>
//                                                 <span className="ct-radio-group-label">Question Selection (Section {idx + 1})</span>
//                                                 <div className="ct-radio-pills">
//                                                     {['manual', 'automatic', 'upload'].map((rule) => (
//                                                         <RadioPill
//                                                             key={rule}
//                                                             label={rule.charAt(0).toUpperCase() + rule.slice(1)}
//                                                             name={`question_selection_rule_${section.id}`}
//                                                             value={rule}
//                                                             checked={section.question_selection_rule === rule}
//                                                             onChange={(e) => handleSectionChange(section.id, 'question_selection_rule', e.target.value)}
//                                                         />
//                                                     ))}
//                                                 </div>
//                                             </div>
//                                         )}

//                                         {/* Choose questions CTA */}
//                                         <div className="ct-choose-area" style={{ marginTop: 20 }}>
//                                             {section.section_type === 'coding' ? (
//                                                 <button className="ct-primary-btn" type="button" onClick={() => handleChallengeQuestionsShow(section.id)}>
//                                                     <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
//                                                         <path d="M5 4l-3 4 3 4M11 4l3 4-3 4M9 2l-2 12" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
//                                                     </svg>
//                                                     Choose Coding Challenges
//                                                 </button>
//                                             ) : section.section_type === 'psycometric' ? (
//                                                 <button className="ct-primary-btn" type="button" onClick={() => handlePsycometricQuestionsShow(section.id)}>
//                                                     <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
//                                                         <circle cx="8" cy="6" r="3" stroke="white" strokeWidth="1.6" />
//                                                         <path d="M2 14c0-3 2.5-5 6-5s6 2 6 5" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
//                                                     </svg>
//                                                     Choose Psychometric Questions
//                                                 </button>
//                                             ) : (section.level1 && section.level2) ? (
//                                                 <button className="ct-primary-btn" type="button" onClick={() => handleChooseQuestion(section.id)}>
//                                                     <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
//                                                         <path d="M2 4h12M2 8h8M2 12h5" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
//                                                     </svg>
//                                                     Choose Questions
//                                                 </button>
//                                             ) : (
//                                                 <div className="ct-choose-hint">
//                                                     <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
//                                                         <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.4" />
//                                                         <path d="M7 4v3.5M7 10h.01" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
//                                                     </svg>
//                                                     Select at least two levels to choose questions
//                                                 </div>
//                                             )}
//                                         </div>

//                                         {/* Auto selection panel */}
//                                         {showAutoSelectionSection.includes(section.id) && (
//                                             <div style={{ marginTop: 16, padding: 16, background: 'var(--surface)', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
//                                                 <AutoSelectQuestions
//                                                     data={section}
//                                                     handleSetData={(data) => handleAutomaticQuestionData(section.id, data)}
//                                                 />
//                                             </div>
//                                         )}
//                                     </div>
//                                 ))}
//                             </div>
//                         )}

//                         {/* Add section — hidden entirely in rule-based mode (single section only) */}
//                         {!isRuleBased && (
//                             <button type="button" className="ct-add-section-btn" style={{ marginTop: 16 }} onClick={addNewSection}>
//                                 <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
//                                     <circle cx="9" cy="9" r="8" stroke="currentColor" strokeWidth="1.5" />
//                                     <path d="M9 5v8M5 9h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
//                                 </svg>
//                                 Add New Section
//                             </button>
//                         )}

//                         <div className="ct-footer-actions" style={{ marginTop: 20 }}>
//                             <button type="button" className="ct-outline-btn" onClick={() => setActiveTab('basic')}>
//                                 <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
//                                     <path d="M9 2L4 7L9 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
//                                 </svg>
//                                 Back
//                             </button>
//                             <button type="button" className="ct-primary-btn" onClick={handleNextFromQuestions}>
//                                 Continue to Instructions
//                                 <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
//                                     <path d="M3 8H13M9 4L13 8L9 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
//                                 </svg>
//                             </button>
//                         </div>
//                     </div>
//                 )}

//                 {/* ════════════════════════════════════════════════════
//             TAB 3 — INSTRUCTIONS
//         ════════════════════════════════════════════════════ */}
//                 {activeTab === 'instruction' && (
//                     <form onSubmit={handleSubmit}>
//                         <div className="ct-card">
//                             <h2 className="ct-section-heading">Assessment Instructions</h2>
//                             <p className="ct-section-sub">Provide any instructions or information students should read before starting the exam.</p>

//                             <div className="ct-instruction-wrap">
//                                 <div className="ct-instruction-header">Instruction Content</div>
//                                 <div className="ct-instruction-body">
//                                     <TextEditor
//                                         label="Assessment Instruction"
//                                         value={formData.assessment_information}
//                                         onChange={(value) => setFormData((prev) => ({ ...prev, assessment_information: value }))}
//                                     />
//                                 </div>
//                             </div>

//                             <div className="ct-footer-actions">
//                                 <button type="button" className="ct-outline-btn" onClick={() => setActiveTab('questions')}>
//                                     <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
//                                         <path d="M9 2L4 7L9 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
//                                     </svg>
//                                     Back
//                                 </button>
//                                 <button type="submit" className="ct-primary-btn" disabled={isLoading}>
//                                     {isLoading ? (
//                                         <>
//                                             <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ animation: 'ct-spin 1s linear infinite' }}>
//                                                 <circle cx="8" cy="8" r="6" stroke="rgba(255,255,255,.3)" strokeWidth="2" />
//                                                 <path d="M8 2a6 6 0 016 6" stroke="white" strokeWidth="2" strokeLinecap="round" />
//                                             </svg>
//                                             Creating Assessment…
//                                         </>
//                                     ) : (
//                                         <>
//                                             <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
//                                                 <path d="M2 8l4 4 8-8" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
//                                             </svg>
//                                             Create Assessment
//                                         </>
//                                     )}
//                                 </button>
//                             </div>
//                         </div>
//                     </form>
//                 )}

//                 {/* Question popup (untouched) — never rendered in rule-based mode since
//             showPopup is never set true there */}
//                 <QuestionPopup isOpen={showPopup} onClose={(result) => handelClose(result)} popupData={popupData} />
//             </div>
//         </RootLayout>
//     );
// }

// import React, { useEffect, useState } from 'react';
// import { v4 as uuidv4 } from 'uuid';
// import { motion, AnimatePresence } from 'framer-motion';
// import RootLayout from '../../../components/RootLayout';
// import InputField from '../../../components/InputField';
// import MultiSelectDropdown from '../../../components/MultiSelectDropdown';
// import CustomSelect from '../../../components/Select';
// import { fetchInstitutes } from '../../../api/institute/instituteApi';
// import { createAssessmentQuestionsBank, createAssessment } from '../../../api/assessment/assessmentApi';
// import { getExamTypeWeightages } from '../../../api/exam/examApi';
// import { getAllSubscriptions } from '../../../api/subscriptions/subscriptionApi';
// import { fetchRuleSetList } from '../../../api/question/questionApi';
// import { useSelector } from 'react-redux';
// import { toast } from 'react-toastify';
// import { VITE_BASE_URL } from '../../../config/configuration';
// import Button from '../../../components/Button';
// import QuestionPopup from '../../../components/QuestionPopup';
// import CodingChallengesPopup from '../../../components/CodingChallengesPopup';
// import PsycometricQuestionPopup from '../../../components/PsycometricQuestionPopup';
// import AutoSelectQuestions from '../../../components/AutoSelectQuestions';
// import TextEditor from '../../../components/TextEditor';
// import Spinner from '../../../components/Spinner';
// import { FaTrash, FaChevronDown, FaChevronUp, FaCheckCircle, FaLayerGroup, FaListUl } from 'react-icons/fa';
// import { useNavigate } from 'react-router-dom';

// const STYLES = `
//   :root {
//     --ink:       #0f1117;
//     --ink-soft:  #4a5063;
//     --ink-ghost: #9aa0b2;
//     --surface:   #ffffff;
//     --canvas:    #f5f6fa;
//     --border:    #e2e5ef;
//     --accent:    #2563eb;
//     --accent-lt: #eff4ff;
//     --accent-dk: #1d4ed8;
//     --danger:    #ef4444;
//     --success:   #16a34a;
//     --radius:    12px;
//     --radius-sm: 8px;
//     --shadow-sm: 0 1px 3px rgba(15,17,23,.06), 0 1px 2px rgba(15,17,23,.04);
//     --shadow-md: 0 4px 16px rgba(15,17,23,.08), 0 2px 6px rgba(15,17,23,.05);
//     --transition: 200ms cubic-bezier(.4,0,.2,1);
//   }

//   .ct-root * { box-sizing: border-box; }

//   .ct-root {
//     font-family: inherit;
//     color: var(--ink);
//     background: var(--canvas);
//     min-height: 100vh;
//   }

//   .ct-header {
//     display: flex;
//     align-items: center;
//     justify-content: space-between;
//     margin-bottom: 20px;
//   }

//   .ct-back-btn {
//     display: inline-flex; align-items: center; gap: 6px;
//     padding: 8px 18px; background: var(--surface);
//     border: 1.5px solid var(--border); border-radius: var(--radius-sm);
//     font-size: 14px; font-weight: 500; color: var(--ink-soft);
//     cursor: pointer; transition: all var(--transition); font-family: inherit;
//   }
//   .ct-back-btn:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-lt); }

//   .ct-steps {
//     display: flex; align-items: flex-start;
//     background: var(--surface); border: 1.5px solid var(--border);
//     border-radius: var(--radius); padding: 6px; box-shadow: var(--shadow-sm);
//   }
//   .ct-step {
//     display: flex; align-items: center; gap: 10px;
//     padding: 10px 20px; border-radius: var(--radius-sm);
//     cursor: pointer; transition: all var(--transition);
//     border: none; background: transparent; font-family: inherit;
//     font-size: 14px; font-weight: 500; color: var(--ink-ghost);
//   }
//   .ct-step:not(.ct-step--locked):hover { background: var(--canvas); color: var(--ink-soft); }
//   .ct-step--active { background: var(--accent-lt) !important; color: var(--accent) !important; }
//   .ct-step--locked { cursor: not-allowed; opacity: 0.45; }
//   .ct-step-num {
//     width: 26px; height: 26px; border-radius: 50%;
//     display: flex; align-items: center; justify-content: center;
//     font-size: 12px; font-weight: 700;
//     background: var(--border); color: var(--ink-soft);
//     transition: all var(--transition); flex-shrink: 0;
//   }
//   .ct-step--active .ct-step-num { background: var(--accent); color: #fff; }
//   .ct-step--done .ct-step-num { background: var(--success); color: #fff; }
//   .ct-step-divider { width: 28px; height: 1.5px; background: var(--border); margin-top: 22px; flex-shrink: 0; }

//   .ct-progress-bar-wrap { height: 3px; background: var(--border); border-radius: 4px; margin-bottom: 24px; overflow: hidden; }
//   .ct-progress-bar { height: 100%; background: linear-gradient(90deg, var(--accent), #60a5fa); border-radius: 4px; transition: width 400ms ease; }

//   .ct-card {
//     background: var(--surface); border: 1.5px solid var(--border);
//     border-radius: var(--radius); box-shadow: var(--shadow-md);
//     padding: 32px; margin-top: 20px;
//   }
//   .ct-section-heading { font-size: 20px; font-weight: 700; color: var(--ink); margin: 0 0 4px 0; }
//   .ct-section-sub { font-size: 14px; color: var(--ink-ghost); margin: 0 0 28px 0; }

//   .ct-grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
//   .ct-grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
//   @media (max-width: 768px) {
//     .ct-grid-2 { grid-template-columns: 1fr; }
//     .ct-grid-3 { grid-template-columns: 1fr; }
//   }

//   .ct-field-error { color: var(--danger); font-size: 12px; margin-top: 4px; }
//   .ct-divider { height: 1px; background: var(--border); margin: 24px 0; }

//   .ct-radio-group-label {
//     font-size: 12px; font-weight: 600; text-transform: uppercase;
//     letter-spacing: .06em; color: var(--ink-soft); margin-bottom: 10px; display: block;
//   }
//   .ct-radio-pills { display: flex; flex-wrap: wrap; gap: 8px; }
//   .ct-radio-pill {
//     display: flex; align-items: center; gap: 8px;
//     padding: 8px 16px; border-radius: 40px;
//     border: 1.5px solid var(--border); cursor: pointer;
//     font-size: 14px; font-weight: 500; color: var(--ink-soft);
//     transition: all var(--transition); background: var(--surface);
//     user-select: none; font-family: inherit;
//   }
//   .ct-radio-pill input[type="radio"] { display: none; }
//   .ct-radio-pill:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-lt); }
//   .ct-radio-pill--selected { border-color: var(--accent); background: var(--accent-lt); color: var(--accent); }
//   .ct-radio-pill--selected::before {
//     content: ''; width: 7px; height: 7px; border-radius: 50%;
//     background: var(--accent); display: inline-block; flex-shrink: 0;
//   }

//   .ct-toggle-row {
//     display: flex; align-items: center; gap: 12px;
//     padding: 12px 16px; border-radius: var(--radius-sm);
//     border: 1.5px solid var(--border); background: var(--canvas);
//     cursor: pointer; transition: all var(--transition);
//     width: fit-content; user-select: none;
//   }
//   .ct-toggle-row:hover { border-color: var(--accent); background: var(--accent-lt); }
//   .ct-toggle-row--active { border-color: var(--accent) !important; background: var(--accent-lt) !important; }
//   .ct-toggle-row--active .ct-toggle-label { color: var(--accent); }

//   .ct-toggle-track {
//     position: relative; width: 40px; height: 22px; flex-shrink: 0;
//     border-radius: 40px; background: var(--border);
//     transition: background var(--transition);
//   }
//   .ct-toggle-track--on { background: var(--accent); }
//   .ct-toggle-thumb {
//     position: absolute; top: 3px; left: 3px;
//     width: 16px; height: 16px; border-radius: 50%;
//     background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.2);
//     transition: left var(--transition);
//   }
//   .ct-toggle-track--on .ct-toggle-thumb { left: 21px; }
//   .ct-toggle-label { font-size: 14px; font-weight: 500; color: var(--ink-soft); font-family: inherit; }

//   .ct-section-block {
//     background: var(--canvas); border: 1.5px solid var(--border);
//     border-radius: var(--radius); padding: 24px;
//     transition: box-shadow var(--transition);
//   }
//   .ct-section-block:hover { box-shadow: var(--shadow-md); }
//   .ct-section-block-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
//   .ct-section-badge { font-size: 16px; font-weight: 700; color: var(--ink); display: flex; align-items: center; gap: 10px; }
//   .ct-section-badge-num {
//     width: 28px; height: 28px; border-radius: 50%;
//     background: var(--accent); color: #fff;
//     font-size: 13px; font-weight: 700;
//     display: flex; align-items: center; justify-content: center;
//   }

//   .ct-remove-btn {
//     display: inline-flex; align-items: center; gap: 6px;
//     padding: 7px 14px; border-radius: var(--radius-sm);
//     border: 1.5px solid #fecaca; background: #fff5f5;
//     color: var(--danger); font-size: 13px; font-weight: 500;
//     cursor: pointer; transition: all var(--transition); font-family: inherit;
//   }
//   .ct-remove-btn:hover { background: var(--danger); color: #fff; border-color: var(--danger); }

//   .ct-stat-row { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 8px; }
//   .ct-stat-chip {
//     display: flex; flex-direction: column; gap: 3px;
//     padding: 12px 16px; background: var(--surface);
//     border: 1.5px solid var(--border); border-radius: var(--radius-sm); min-width: 120px;
//   }
//   .ct-stat-chip-label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: .06em; color: var(--ink-ghost); }
//   .ct-stat-chip-value { font-size: 22px; font-weight: 700; color: var(--ink); }
//   .ct-stat-chip-input {
//     border: none; outline: none; font-size: 22px; font-weight: 700;
//     font-family: inherit; color: var(--ink); background: transparent; width: 100%;
//   }

//   .ct-choose-area {
//     padding: 20px; border-radius: var(--radius-sm);
//     border: 1.5px dashed var(--border); background: var(--surface);
//     text-align: center; transition: all var(--transition);
//   }
//   .ct-choose-area:hover { border-color: var(--accent); background: var(--accent-lt); }
//   .ct-choose-hint {
//     display: inline-flex; align-items: center; gap: 8px;
//     padding: 10px 20px; border-radius: var(--radius-sm);
//     background: var(--canvas); border: 1.5px solid var(--border);
//     color: var(--ink-ghost); font-size: 14px; font-family: inherit;
//   }

//   .ct-primary-btn {
//     display: inline-flex; align-items: center; gap: 8px;
//     padding: 11px 28px; background: var(--accent); color: #fff;
//     border: none; border-radius: var(--radius-sm);
//     font-size: 14px; font-weight: 600; cursor: pointer;
//     transition: all var(--transition); font-family: inherit;
//     box-shadow: 0 2px 8px rgba(37,99,235,.3);
//   }
//   .ct-primary-btn:hover:not(:disabled) { background: var(--accent-dk); box-shadow: 0 4px 16px rgba(37,99,235,.4); transform: translateY(-1px); }
//   .ct-primary-btn:disabled { opacity: .55; cursor: not-allowed; transform: none; }

//   .ct-outline-btn {
//     display: inline-flex; align-items: center; gap: 8px;
//     padding: 11px 24px; background: var(--surface); color: var(--accent);
//     border: 1.5px solid var(--accent); border-radius: var(--radius-sm);
//     font-size: 14px; font-weight: 600; cursor: pointer;
//     transition: all var(--transition); font-family: inherit;
//   }
//   .ct-outline-btn:hover { background: var(--accent-lt); }

//   .ct-add-section-btn {
//     display: flex; align-items: center; justify-content: center; gap: 10px;
//     width: 100%; padding: 14px;
//     border: 1.5px dashed var(--accent); border-radius: var(--radius);
//     background: var(--accent-lt); color: var(--accent);
//     font-size: 14px; font-weight: 600; cursor: pointer;
//     transition: all var(--transition); font-family: inherit;
//   }
//   .ct-add-section-btn:hover { background: var(--accent); color: #fff; border-style: solid; }

//   .ct-footer-actions {
//     display: flex; justify-content: flex-end; gap: 12px;
//     padding-top: 24px; border-top: 1.5px solid var(--border); margin-top: 28px;
//   }

//   .ct-instruction-wrap { border: 1.5px solid var(--border); border-radius: var(--radius); overflow: hidden; }
//   .ct-instruction-header {
//     padding: 14px 20px; background: var(--canvas);
//     border-bottom: 1.5px solid var(--border);
//     font-size: 12px; font-weight: 600; text-transform: uppercase;
//     letter-spacing: .06em; color: var(--ink-soft);
//   }
//   .ct-instruction-body { padding: 20px; background: var(--surface); }

//   .ct-val-box { background: #fff5f5; border: 1.5px solid #fecaca; border-radius: var(--radius-sm); padding: 14px 18px; margin-bottom: 20px; }
//   .ct-val-box-title { font-weight: 600; color: var(--danger); margin-bottom: 6px; font-size: 14px; }
//   .ct-val-box ul { margin: 0; padding-left: 20px; }
//   .ct-val-box li { font-size: 13px; color: var(--danger); margin-bottom: 2px; }

//   /* ── Rule-based picker styles ───────────────────────────────── */
//   .ct-rule-list { display: flex; flex-direction: column; gap: 10px; }
//   .ct-rule-row {
//     border: 1.5px solid var(--border); border-radius: var(--radius-sm);
//     background: var(--surface); overflow: hidden;
//     transition: border-color var(--transition), box-shadow var(--transition);
//   }
//   .ct-rule-row:hover { box-shadow: var(--shadow-sm); }
//   .ct-rule-row--selected { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-lt); }
//   .ct-rule-row-main {
//     display: flex; align-items: center; gap: 14px;
//     padding: 14px 16px; cursor: pointer; user-select: none;
//   }
//   .ct-rule-radio-dot {
//     width: 20px; height: 20px; border-radius: 50%; flex-shrink: 0;
//     border: 2px solid var(--border); display: flex; align-items: center; justify-content: center;
//     transition: all var(--transition);
//   }
//   .ct-rule-radio-dot--on { border-color: var(--accent); background: var(--accent); }
//   .ct-rule-row-icon {
//     width: 34px; height: 34px; border-radius: 8px; flex-shrink: 0;
//     background: var(--accent-lt); color: var(--accent);
//     display: flex; align-items: center; justify-content: center;
//   }
//   .ct-rule-row-title { font-size: 14px; font-weight: 600; color: var(--ink); }
//   .ct-rule-row-meta { font-size: 12px; color: var(--ink-ghost); margin-top: 2px; }
//   .ct-rule-row-spacer { flex: 1; }
//   .ct-rule-expand-btn {
//     display: flex; align-items: center; justify-content: center;
//     width: 30px; height: 30px; border-radius: 50%; border: none;
//     background: transparent; color: var(--ink-ghost); cursor: pointer;
//     transition: all var(--transition); flex-shrink: 0;
//   }
//   .ct-rule-expand-btn:hover { background: var(--canvas); color: var(--ink); }
//   .ct-rule-row-details {
//     padding: 0 16px 16px 64px; border-top: 1px solid var(--border);
//     margin-top: 0px;
//   }
//   .ct-rule-subrow {
//     display: flex; align-items: center; justify-content: space-between; gap: 10px;
//     padding: 8px 0; font-size: 13px; color: var(--ink-soft);
//     border-bottom: 1px dashed var(--border);
//   }
//   .ct-rule-subrow:last-child { border-bottom: none; }
//   .ct-rule-subrow-badge {
//     font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 20px;
//     background: var(--accent-lt); color: var(--accent); flex-shrink: 0;
//   }
//   .ct-rule-pagination {
//     display: flex; align-items: center; justify-content: center; gap: 10px;
//     margin-top: 16px;
//   }
//   .ct-rule-page-btn {
//     padding: 6px 14px; border-radius: var(--radius-sm);
//     border: 1.5px solid var(--border); background: var(--surface);
//     font-size: 13px; font-weight: 500; color: var(--ink-soft);
//     cursor: pointer; transition: all var(--transition); font-family: inherit;
//   }
//   .ct-rule-page-btn:hover:not(:disabled) { border-color: var(--accent); color: var(--accent); }
//   .ct-rule-page-btn:disabled { opacity: .4; cursor: not-allowed; }
//   .ct-rule-page-label { font-size: 13px; color: var(--ink-ghost); }
//   .ct-rule-summary-banner {
//     display: flex; flex-wrap: wrap; gap: 12px; align-items: center;
//     padding: 14px 16px; border-radius: var(--radius-sm);
//     background: var(--accent-lt); border: 1.5px solid var(--border);
//     margin-bottom: 16px;
//   }
//   .ct-rule-summary-item { font-size: 13px; color: var(--ink-soft); }
//   .ct-rule-summary-item b { color: var(--ink); }

//   /* ── Difficulty breakdown chips ─────────────────────────────── */
//   .ct-diff-label {
//     font-size: 11px; font-weight: 600; text-transform: uppercase;
//     letter-spacing: .06em; color: var(--ink-ghost); margin-bottom: 8px; display: block;
//   }
//   .ct-diff-row { display: flex; flex-wrap: wrap; gap: 8px; }
//   .ct-diff-chip {
//     display: inline-flex; align-items: center; gap: 4px;
//     padding: 6px 14px; border-radius: 20px;
//     font-size: 12.5px; font-weight: 600;
//     border: 1.5px solid var(--border); background: var(--surface); color: var(--ink-soft);
//   }
//   .ct-diff-chip strong { font-weight: 700; }
//   .ct-diff-chip-easy { border-color: #86efac; background: #f0fdf4; color: #15803d; }
//   .ct-diff-chip-medium { border-color: #fde68a; background: #fffbeb; color: #b45309; }
//   .ct-diff-chip-hard { border-color: #fecaca; background: #fff5f5; color: #b91c1c; }
//   .ct-diff-chip-other { border-color: var(--border); background: var(--canvas); color: var(--ink-ghost); }

//   @keyframes ct-spin { to { transform: rotate(360deg); } }
// `;

// function StyleInject() {
//     useEffect(() => {
//         if (document.getElementById('ct-styles')) return;
//         const tag = document.createElement('style');
//         tag.id = 'ct-styles';
//         tag.textContent = STYLES;
//         document.head.appendChild(tag);
//     }, []);
//     return null;
// }

// function RadioPill({ label, name, value, checked, onChange }) {
//     return (
//         <label className={`ct-radio-pill${checked ? ' ct-radio-pill--selected' : ''}`}>
//             <input type="radio" name={name} value={value} checked={checked} onChange={onChange} />
//             {label}
//         </label>
//     );
// }

// // Pure CSS toggle — no hidden input, no label wrapping issues
// function Toggle({ checked, onChange }) {
//     return (
//         <div
//             className={`ct-toggle-track${checked ? ' ct-toggle-track--on' : ''}`}
//             onClick={onChange}
//             role="switch"
//             aria-checked={checked}
//             style={{ cursor: 'pointer' }}
//         >
//             <div className="ct-toggle-thumb" />
//         </div>
//     );
// }

// /*
//  * ── Rule Set Row ───────────────────────────────────────────────
//  * Renders a single question_selection_rules row from the paginated
//  * fetchRuleSetList response. Collapsed by default; expandable via
//  * framer-motion to reveal the individual leaf-level rules inside it.
//  * The UUID (set_uuid) is never rendered to the user — only used
//  * internally when selecting.
//  */
// function RuleSetRow({ ruleSet, isSelected, onSelect }) {
//     const [expanded, setExpanded] = useState(false);

//     const totalQuestionsToSelect =
//         ruleSet.total_questions_to_select ??
//         ruleSet.total_question_count ??
//         (Array.isArray(ruleSet.rules)
//             ? ruleSet.rules.reduce((sum, r) => sum + Number(r.question_count || 0), 0)
//             : 0);

//     return (
//         <div className={`ct-rule-row${isSelected ? ' ct-rule-row--selected' : ''}`}>
//             <div className="ct-rule-row-main" onClick={() => onSelect(ruleSet)}>
//                 <div className={`ct-rule-radio-dot${isSelected ? ' ct-rule-radio-dot--on' : ''}`} />
//                 <div className="ct-rule-row-icon">
//                     <FaLayerGroup size={15} />
//                 </div>
//                 <div>
//                     <div className="ct-rule-row-title">{ruleSet.set_name || 'Untitled Rule Set'}</div>
//                     <div className="ct-rule-row-meta">
//                         {(ruleSet.rules?.length || ruleSet.total_rules || 0)} rule(s) &middot; {totalQuestionsToSelect} question(s) required
//                         {ruleSet.institute_name ? <> &middot; {ruleSet.institute_name}</> : null}
//                     </div>
//                 </div>
//                 <div className="ct-rule-row-spacer" />
//                 {isSelected && <FaCheckCircle color="var(--success)" size={16} style={{ marginRight: 6 }} />}
//                 <button
//                     type="button"
//                     className="ct-rule-expand-btn"
//                     onClick={(e) => { e.stopPropagation(); setExpanded((p) => !p); }}
//                     title={expanded ? 'Hide details' : 'Show details'}
//                 >
//                     {expanded ? <FaChevronUp size={12} /> : <FaChevronDown size={12} />}
//                 </button>
//             </div>

//             <AnimatePresence initial={false}>
//                 {expanded && (
//                     <motion.div
//                         key="details"
//                         initial={{ height: 0, opacity: 0 }}
//                         animate={{ height: 'auto', opacity: 1 }}
//                         exit={{ height: 0, opacity: 0 }}
//                         transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
//                         style={{ overflow: 'hidden' }}
//                     >
//                         <div className="ct-rule-row-details">
//                             {(ruleSet.rules || []).map((rule) => (
//                                 <div className="ct-rule-subrow" key={rule.id}>
//                                     <span>
//                                         {rule.hierarchy
//                                             ? [rule.hierarchy.level1, rule.hierarchy.level2, rule.hierarchy.level3, rule.hierarchy.level4]
//                                                 .filter(Boolean)
//                                                 .join(' \u2192 ')
//                                             : rule.leaf_level_name || `Leaf level ${rule.leaf_level}`}
//                                         {rule.difficulty_name ? ` (${rule.difficulty_name})` : ''}
//                                     </span>
//                                     <span className="ct-rule-subrow-badge">{rule.question_count || 0} q</span>
//                                 </div>
//                             ))}
//                             {(!ruleSet.rules || ruleSet.rules.length === 0) && (
//                                 <div className="ct-rule-subrow"><span>No sub-rules found in this set.</span></div>
//                             )}
//                         </div>
//                     </motion.div>
//                 )}
//             </AnimatePresence>
//         </div>
//     );
// }

// /*
//  * ── Difficulty breakdown helpers ──────────────────────────────────
//  * Pure, presentation-only helpers. None of this touches formData /
//  * payload construction, so the API request bodies built in
//  * generatePayload() / testCreateApiCall() are completely unaffected.
//  */

// // Aggregates a selected rule set's leaf-level rules into
// // { "Easy": 4, "Medium": 6, "Hard": 2, ... } for a quick summary.
// function computeRuleSetDifficultyBreakdown(ruleSet) {
//     if (!ruleSet || !Array.isArray(ruleSet.rules)) return {};
//     return ruleSet.rules.reduce((acc, r) => {
//         const key = String(r.difficulty_name || 'Unspecified').trim() || 'Unspecified';
//         acc[key] = (acc[key] || 0) + Number(r.question_count || 0);
//         return acc;
//     }, {});
// }

// // Resolves the right breakdown source for a manual/automatic section:
// //  - "automatic" sections already track easy/medium/hard counts on the
// //    section itself (set by AutoSelectQuestions), so reuse those.
// //  - otherwise (manual, coding) use the breakdown captured when the
// //    question popup was closed (section.difficultyBreakdown).
// function getSectionDifficultyBreakdown(section) {
//     if (!section) return {};
//     if (section.question_selection_rule === 'automatic') {
//         const breakdown = {};
//         const easy = Number(section.easy_question_no || 0);
//         const medium = Number(section.medium_question_no || 0);
//         const hard = Number(section.hard_question_no || 0);
//         if (easy > 0) breakdown['Easy'] = easy;
//         if (medium > 0) breakdown['Medium'] = medium;
//         if (hard > 0) breakdown['Hard'] = hard;
//         return breakdown;
//     }
//     return section.difficultyBreakdown || {};
// }

// function getDifficultyChipClass(label) {
//     const l = String(label || '').toLowerCase();
//     if (l.includes('easy')) return 'ct-diff-chip ct-diff-chip-easy';
//     if (l.includes('medium')) return 'ct-diff-chip ct-diff-chip-medium';
//     if (l.includes('hard')) return 'ct-diff-chip ct-diff-chip-hard';
//     return 'ct-diff-chip ct-diff-chip-other';
// }

// // Renders "Easy: 4  Medium: 6  Hard: 2" style chips, sorted Easy → Medium →
// // Hard → anything else alphabetically. Shows emptyHint instead when there's
// // nothing to show yet (e.g. no questions chosen / no rule set selected).
// function DifficultyBreakdown({ breakdown, emptyHint }) {
//     const entries = Object.entries(breakdown || {}).filter(([, count]) => Number(count) > 0);
//     const priority = { easy: 0, medium: 1, hard: 2 };
//     entries.sort((a, b) => {
//         const pa = priority[a[0].toLowerCase()] ?? 99;
//         const pb = priority[b[0].toLowerCase()] ?? 99;
//         if (pa !== pb) return pa - pb;
//         return a[0].localeCompare(b[0]);
//     });

//     if (entries.length === 0) {
//         return emptyHint ? <div className="ct-choose-hint" style={{ marginTop: 10 }}>{emptyHint}</div> : null;
//     }

//     return (
//         <div style={{ marginTop: 14 }}>
//             <span className="ct-diff-label">Difficulty Breakdown</span>
//             <div className="ct-diff-row">
//                 {entries.map(([label, count]) => (
//                     <span key={label} className={getDifficultyChipClass(label)}>
//                         {label}: <strong>{count}</strong>
//                     </span>
//                 ))}
//             </div>
//         </div>
//     );
// }

// const TABS = [
//     { key: 'basic', label: 'Exam Information' },
//     { key: 'questions', label: 'Choose Questions' },
//     { key: 'instruction', label: 'Instructions' },
// ];

// export default function CreateTest() {
//     const navigate = useNavigate ? useNavigate() : null;
//     const { userData } = useSelector((state) => state.auth);
//     const [isLoading, setIsLoading] = useState(false);
//     const [pageLoading, setPageLoading] = useState(true);

//     const [institutes, setInstitutes] = useState([]);
//     const [institutesSecondList, setInstitutesSecondList] = useState([]);
//     const [subscriptionsList, setSubscriptionsList] = useState([]);
//     const [examTypeWeightages, setExamTypeWeightages] = useState([]);
//     const [globalLevel1Options, setGlobalLevel1Options] = useState([]);

//     const [activeTab, setActiveTab] = useState('basic');
//     const [formErrors, setFormErrors] = useState({});
//     const [tabErrors, setTabErrors] = useState([]);

//     // SHUFFLE RULE STATE
//     const [shuffleType, setShuffleType] = useState('No shuffle');

//     // ── PROCTORING STATE — default false ─────────────────────────────────────
//     const [isProctoringEnabled, setIsProctoringEnabled] = useState(false);

//     // ── RULE-BASED EXAM STATE — default false ────────────────────────────────
//     const [isRuleBased, setIsRuleBased] = useState(false);
//     const [ruleSetList, setRuleSetList] = useState([]);
//     const [ruleSetLoading, setRuleSetLoading] = useState(false);
//     const [ruleSetPage, setRuleSetPage] = useState(1);
//     const [ruleSetPagination, setRuleSetPagination] = useState({
//         current_page: 1,
//         per_page: 10,
//         total_items: 0,
//         total_pages: 1,
//         has_next_page: false,
//         has_previous_page: false,
//     });

//     const sectionTypes = [
//         { id: 'coding', label: 'Coding', value: 'coding' },
//         { id: 'non-coding', label: 'Non-Coding', value: 'non-coding' },
//         { id: 'psycometric', label: 'Psychometric Questions', value: 'psycometric' },
//     ];

//     const getSectionTemplate = () => ({
//         id: uuidv4(),
//         section_name: '',
//         section_type: '',
//         level1: '',
//         level1Options: [],
//         level2: '',
//         level2Options: [],
//         level1Loading: false,
//         level2Loading: false,
//         total_question_no: '',
//         total_marks: '',
//         duration: '',
//         question_selection_rule: 'manual',
//         selectedTypes: [],
//         total_marks_auto: '',
//         questions: [],
//         easy_question_no: 0,
//         medium_question_no: 0,
//         hard_question_no: 0,
//         complexity: null,
//         question_type: null,
//         // UI-only: difficulty counts for whatever is currently selected in this
//         // section (manual / coding). Never sent to the API — see
//         // generatePayload(), which strips this key before building the payload.
//         difficultyBreakdown: {},
//     });

//     // ── Rule-based single section template ───────────────────────────────────
//     // Same shape as getSectionTemplate() so downstream code (payload builder,
//     // question bank builder) does not need to branch on shape — only on
//     // isRuleBased flag / question_selection_rule value.
//     const getRuleBasedSectionTemplate = () => ({
//         id: uuidv4(),
//         section_name: 'Aptitude (Rule Based)',
//         section_type: 'non-coding',
//         level1: null,
//         level1Options: [],
//         level2: null,
//         level2Options: [],
//         level1Loading: false,
//         level2Loading: false,
//         total_question_no: '',
//         total_marks: '',
//         duration: '',
//         question_selection_rule: 'rule_based',
//         selectedTypes: [],
//         total_marks_auto: '',
//         questions: [],
//         easy_question_no: 0,
//         medium_question_no: 0,
//         hard_question_no: 0,
//         complexity: null,
//         question_type: null,
//         difficultyBreakdown: {},
//         rule_set_uuid: null,
//         selectedRuleSet: null,
//     });

//     const [formData, setFormData] = useState({
//         assessmentType: '',
//         question_selection_rule: 'manual',
//         sections: [getSectionTemplate()],
//         institute_id: '',
//         test_name: '',
//         test_creater_id: userData?.user_id,
//         start_date: '',
//         end_date: '',
//         question_bank_id: '',
//         result_display_type: 'No result',
//         questions: [],
//         assessment_information: '',
//         subscription_id: '',
//         is_mock_test: false,
//         exam_type_weightage_id: null,
//     });

//     const [showPopup, setShowPopup] = useState(false);
//     const [popupData, setPopupData] = useState({ institute_id: null, levels: [], totalQuestions: 0, totalMarks: 0 });
//     const [showAutoSelectionSection, setShowAutoSelectionSection] = useState([]);
//     const [challengeQuestionsShow, setChallengeQuestionsShow] = useState(false);
//     const [challengePopupSectionId, setChallengePopupSectionId] = useState(null);
//     const [psycometricQuestionPopupOpen, setPsycometricQuestionPopupOpen] = useState(false);
//     const [psycometricPopupSectionId, setPsycometricPopupSectionId] = useState(null);

//     // ── Data loading ────────────────────────────────────────────────────────────
//     useEffect(() => {
//         (async function loadAll() {
//             try {
//                 const inst = await fetchInstitutes();
//                 const formatted = inst.data?.rows?.map((i) => ({ id: i.child_institute_id, name: i.name })) || [];
//                 const globalOption = { id: 0, name: 'Global' };
//                 setInstitutes([globalOption, ...formatted]);
//                 setInstitutesSecondList(inst.data?.rows || []);
//             } catch (err) {
//                 toast.error('Failed to fetch institutes.');
//             }

//             try {
//                 const token = localStorage.getItem('access_token');
//                 const resp = await fetch(`${VITE_BASE_URL}/child-institutes/all-levels`, {
//                     headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
//                 });
//                 const data = await resp.json();
//                 if (resp.ok && Array.isArray(data.data?.tree)) {
//                     const mapped = data.data.tree.map((n) => ({ id: n.id, label: n.name, value: n.id }));
//                     setGlobalLevel1Options(mapped);
//                     setFormData((prev) => ({
//                         ...prev,
//                         sections: prev.sections.map((s) => ({ ...s, level1Options: mapped })),
//                     }));
//                 } else {
//                     setGlobalLevel1Options([]);
//                 }
//             } catch (err) {
//                 toast.error('Failed to fetch levels');
//             }

//             try {
//                 const subs = await getAllSubscriptions();
//                 setSubscriptionsList((subs.data || []).map((s) => ({ id: s.id, name: s.name })));
//             } catch (err) {
//                 toast.error('Failed to fetch subscriptions');
//             }

//             try {
//                 const weightageResp = await getExamTypeWeightages();
//                 const rows = Array.isArray(weightageResp?.data) ? weightageResp.data : [];
//                 const formattedWeightages = rows.map((row) => ({
//                     id: row.id,
//                     value: row.id,
//                     label: `${row.exam_type_label || 'Untitled'}${row.weightage !== undefined && row.weightage !== null ? ` (${row.weightage})` : ''}`,
//                     name: `${row.exam_type || 'Untitled'}${row.weightage !== undefined && row.weightage !== null ? ` (${row.weightage})` : ''}`,
//                     exam_type: row.exam_type,
//                     weightage: row.weightage,
//                 }));
//                 setExamTypeWeightages([{ id: null, value: null, label: 'No Weightage', name: 'No Weightage', exam_type: null, weightage: null }, ...formattedWeightages]);
//             } catch (err) {
//                 toast.error('Failed to fetch exam type weightages');
//                 setExamTypeWeightages([{ id: null, value: null, label: 'No Weightage', name: 'No Weightage', exam_type: null, weightage: null }]);
//             }

//             setPageLoading(false);
//         })();
//     }, []);

//     // ── Rule set list loading (only when rule-based is on & questions tab active) ─
//     useEffect(() => {
//         if (!isRuleBased) return;
//         (async function loadRuleSets() {
//             setRuleSetLoading(true);
//             try {
//                 const resp = await fetchRuleSetList({ page: ruleSetPage, institute_id: formData.institute_id || undefined });
//                 const rows = Array.isArray(resp?.data) ? resp.data : [];
//                 setRuleSetList(rows);
//                 if (resp?.pagination) {
//                     setRuleSetPagination(resp.pagination);
//                 }
//             } catch (err) {
//                 toast.error('Failed to fetch question selection rule sets.');
//                 setRuleSetList([]);
//             } finally {
//                 setRuleSetLoading(false);
//             }
//         })();
//         // eslint-disable-next-line react-hooks/exhaustive-deps
//     }, [isRuleBased, ruleSetPage]);

//     // ── Validation ──────────────────────────────────────────────────────────────
//     const validateBasicTab = () => {
//         const errors = [];
//         if (!formData.institute_id) errors.push('Institute is required.');
//         if (!formData.test_name?.trim()) errors.push('Assessment name is required.');
//         if (!formData.start_date) errors.push('Start date & time is required.');
//         if (!formData.end_date) errors.push('End date & time is required.');
//         if (formData.start_date && formData.end_date && formData.start_date >= formData.end_date)
//             errors.push('End date must be after start date.');
//         return errors;
//     };

//     const isBasicComplete = () => validateBasicTab().length === 0;

//     const handleTabClick = (tabKey) => {
//         if (tabKey === 'basic') { setActiveTab('basic'); setTabErrors([]); return; }
//         const errs = validateBasicTab();
//         if (errs.length > 0) { setTabErrors(errs); setActiveTab('basic'); return; }
//         setTabErrors([]);
//         setActiveTab(tabKey);
//     };

//     const handleNextFromBasic = () => {
//         const errs = validateBasicTab();
//         if (errs.length > 0) { setTabErrors(errs); return; }
//         setTabErrors([]);
//         setActiveTab('questions');
//     };

//     const handleNextFromQuestions = () => {
//         if (isRuleBased) {
//             for (let index = 0; index < formData.sections.length; index += 1) {
//                 const section = formData.sections[index];

//                 if (!String(section?.section_name || '').trim()) {
//                     toast.error(`Please enter a name for rule-based section ${index + 1}.`);
//                     return;
//                 }

//                 if (String(section?.section_type || '').trim().toLowerCase() !== 'non-coding') {
//                     toast.error(`Rule-based section ${index + 1} must be non-coding.`);
//                     return;
//                 }

//                 if (!section?.rule_set_uuid) {
//                     toast.error(`Please select a question selection rule set for section ${index + 1}.`);
//                     return;
//                 }

//                 if (!section?.duration || Number(section.duration) <= 0) {
//                     toast.error(`Please provide a valid duration for rule-based section ${index + 1}.`);
//                     return;
//                 }
//             }
//         }

//         setActiveTab('instruction');
//     };

//     // ── Form helpers ────────────────────────────────────────────────────────────
//     const updateSectionById = (sectionId, updater) => {
//         setFormData((prev) => ({
//             ...prev,
//             sections: prev.sections.map((sec) => (sec.id === sectionId ? updater(sec) : sec)),
//         }));
//     };

//     const addNewSection = () => {
//         const newSection = { ...getSectionTemplate(), level1Options: globalLevel1Options };
//         setFormData((prev) => ({ ...prev, sections: [...prev.sections, newSection] }));
//     };

//     const addNewRuleBasedSection = () => {
//         setFormData((prev) => ({
//             ...prev,
//             sections: [
//                 ...prev.sections,
//                 {
//                     ...getRuleBasedSectionTemplate(),
//                     section_name: `Rule Based Section ${prev.sections.length + 1}`,
//                 },
//             ],
//         }));
//     };

//     const removeSection = (sectionId) => {
//         if (formData.sections.length <= 1) { toast.error('At least one section is required.'); return; }
//         setFormData((prev) => ({ ...prev, sections: prev.sections.filter((s) => s.id !== sectionId) }));
//     };

//     const getMockWeightageOption = () => {
//         return examTypeWeightages.find(
//             (item) => String(item.exam_type || '').trim().toLowerCase() === 'mock_test'
//         );
//     };

//     const getDefaultExamTypeWeightage = () => {
//         const currentId = formData.exam_type_weightage_id;
//         const found = examTypeWeightages.find((item) => {
//             if (currentId === null || currentId === undefined || currentId === '') {
//                 return item.id === null || item.value === null;
//             }
//             return String(item.id) === String(currentId) || String(item.value) === String(currentId);
//         });

//         return found ? { value: found.value, id: found.id, label: found.label || found.name } : null;
//     };

//     const handleMockToggle = () => {
//         setFormData((prev) => {
//             const nextMockValue = !prev.is_mock_test;

//             if (nextMockValue) {
//                 const mockOption = getMockWeightageOption();

//                 if (!mockOption) {
//                     toast.error('Mock test weightage option was not found. Please add mock_test in exam type weightages.');
//                     return prev;
//                 }

//                 return {
//                     ...prev,
//                     is_mock_test: true,
//                     exam_type_weightage_id: mockOption.id ?? mockOption.value ?? null,
//                 };
//             }

//             return {
//                 ...prev,
//                 is_mock_test: false,
//                 exam_type_weightage_id: null,
//             };
//         });
//     };

//     const handleExamTypeWeightageSelect = (selected) => {
//         const selectedId = selected?.value ?? selected?.id ?? selected ?? null;

//         const normalizedId =
//             selectedId === undefined || selectedId === null || selectedId === ''
//                 ? null
//                 : Number(selectedId);

//         const selectedOption = examTypeWeightages.find((item) => {
//             if (normalizedId === null) return item.id === null || item.value === null;
//             return String(item.id) === String(normalizedId) || String(item.value) === String(normalizedId);
//         });

//         const isMockSelected =
//             String(selectedOption?.exam_type || '').trim().toLowerCase() === 'mock_test';

//         setFormData((prev) => ({
//             ...prev,
//             exam_type_weightage_id: normalizedId,
//             is_mock_test: isMockSelected,
//         }));
//     };

//     const handleChange = (e) => {
//         const { name, value } = e.target;
//         setFormData((prev) => ({ ...prev, [name]: value }));
//     };

//     const handleSectionChange = (sectionId, key, value) => {
//         updateSectionById(sectionId, (sec) => ({ ...sec, [key]: value }));
//     };

//     const handleLevel1Select = async (sectionId, selected) => {
//         const levelId = selected?.value ?? selected ?? '';
//         updateSectionById(sectionId, (sec) => ({
//             ...sec, level1: levelId, level2: '', level2Options: [], level1Loading: true,
//         }));
//         try {
//             const token = localStorage.getItem('access_token');
//             const response = await fetch(`${VITE_BASE_URL}/child-institutes/get-level?level_id=${levelId}`, {
//                 method: 'GET',
//                 headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
//             });
//             const data = await response.json();
//             const formatted = data?.data?.[0]?.sublevels?.map((l) => ({ id: l.id, label: l.name, value: l.id })) || [];
//             updateSectionById(sectionId, (sec) => ({ ...sec, level2Options: formatted, level1Loading: false }));
//         } catch (err) {
//             toast.error('Failed to fetch level details');
//             updateSectionById(sectionId, (sec) => ({ ...sec, level1Loading: false }));
//         }
//     };

//     const handleLevel2Select = (sectionId, selected) => {
//         const levelId = selected?.value ?? selected ?? '';
//         updateSectionById(sectionId, (sec) => ({ ...sec, level2: levelId }));
//     };

//     const handleChooseQuestion = (sectionId) => {
//         const payload = generatePayload();
//         const sectionIndex = payload.sections.findIndex((s) => s.id === sectionId);
//         setPopupData({ ...payload, sectionIndex, questions: payload.sections?.[sectionIndex]?.questions || [] });
//         const rule = payload.sections[sectionIndex].question_selection_rule;
//         if (rule === 'manual') {
//             setShowAutoSelectionSection((prev) => prev.filter((i) => i !== sectionId));
//             setShowPopup(true);
//         } else {
//             setShowAutoSelectionSection((prev) => (prev.includes(sectionId) ? prev : [...prev, sectionId]));
//             setShowPopup(false);
//         }
//     };

//     const handelClose = (result, type) => {
//         console.log("jkl");
//         setShowPopup(false);
//         setChallengeQuestionsShow(false);
//         setPsycometricQuestionPopupOpen(false);
//         if (!result) return;

//         if (type !== 'psycometric') {
//             const sectionId = type === 'coding' ? result.sectionIndex : formData.sections[result.sectionIndex]?.id;
//             if (!sectionId) return;
//             updateSectionById(sectionId, (sec) => ({
//                 ...sec,
//                 questions: result.questions,
//                 total_marks: result.marks,
//                 total_question_no: result.total_questions,
//                 // UI-only difficulty counts, captured by QuestionPopup /
//                 // CodingChallengesPopup when the popup is closed. Stripped
//                 // out of the payload in generatePayload() — never sent to
//                 // the API.
//                 difficultyBreakdown: result.difficulty_breakdown || {},
//             }));
//         } else {
//             console.log("result is ", result);
//             const sectionId = result.sectionIndex;
//             updateSectionById(sectionId, (sec) => ({
//                 ...sec,
//                 questions: result.questions,
//                 total_marks: result.questions.length * 5,
//                 total_question_no: result.questions.length,
//             }));
//         }
//     };

//     // ── Rule-based: toggle handler ────────────────────────────────────────────
//     // Switching modes resets the sections array to the appropriate single
//     // template so previously configured manual/automatic/upload sections
//     // (or a rule-based section) never leak into the other mode's payload.
//     const handleRuleBasedToggle = () => {
//         setIsRuleBased((prev) => {
//             const next = !prev;

//             setRuleSetPage(1);

//             if (next) {
//                 setFormData((f) => ({
//                     ...f,
//                     question_selection_rule: 'rule_based',
//                     sections: [getRuleBasedSectionTemplate()],
//                 }));
//             } else {
//                 setFormData((f) => ({
//                     ...f,
//                     question_selection_rule: 'manual',
//                     sections: [{ ...getSectionTemplate(), level1Options: globalLevel1Options }],
//                 }));
//             }

//             return next;
//         });
//     };

//     // ── Rule-based: select a rule set row ─────────────────────────────────────
//     // Assumes each question in the DB is worth 1 mark: needed questions per
//     // rule row == total marks contribution of that row. Total exam marks ==
//     // sum of question_count across every rule row in the selected set.
//     const handleSelectRuleSet = (sectionId, ruleSet) => {
//         const totalQuestionsNeeded =
//             ruleSet.total_questions_to_select ??
//             ruleSet.total_question_count ??
//             (Array.isArray(ruleSet.rules)
//                 ? ruleSet.rules.reduce((sum, r) => sum + Number(r.question_count || 0), 0)
//                 : 0);

//         const totalMarks = totalQuestionsNeeded;

//         updateSectionById(sectionId, (sec) => ({
//             ...sec,
//             section_type: 'non-coding',
//             level1: null,
//             level2: null,
//             level1Options: [],
//             level2Options: [],
//             question_selection_rule: 'rule_based',
//             rule_set_uuid: ruleSet.set_uuid,
//             selectedRuleSet: ruleSet,
//             total_question_no: totalQuestionsNeeded,
//             total_marks: totalMarks,
//             questions: [],
//         }));
//     };

//     const generatePayload = () => ({
//         institute_id: formData.institute_id || '',
//         assessmentType: formData.sections.length > 1 ? 'multiple' : 'single',
//         test_name: formData.test_name || '',
//         question_bank_id: formData.question_bank_id || '',
//         question_selection_rule: formData.question_selection_rule || '',
//         result_display_type: formData.result_display_type || '',
//         start_date: formData.start_date || '',
//         end_date: formData.end_date || '',
//         test_creater_id: formData.test_creater_id || '',
//         assessment_information: formData.assessment_information || '',
//         questions: formData.questions || [],
//         sections: formData.sections.map(
//             ({ level1Options, level2Options, level1Loading, level2Loading, difficultyBreakdown, selectedRuleSet, ...section }) => section
//         ),
//         subscription_id: formData.subscription_id || '',
//         is_mock_test: formData.is_mock_test || false,
//         exam_type_weightage_id:
//             formData.exam_type_weightage_id === undefined ||
//                 formData.exam_type_weightage_id === null ||
//                 formData.exam_type_weightage_id === ''
//                 ? null
//                 : Number(formData.exam_type_weightage_id),
//     });

//     const handleAutomaticQuestionData = (sectionId, data) => {
//         updateSectionById(sectionId, (sec) => ({ ...sec, ...data }));
//     };

//     function handleChallengeQuestionsShow(sectionId) {
//         setChallengePopupSectionId(sectionId);
//         setChallengeQuestionsShow(true);
//     }

//     function handlePsycometricQuestionsShow(sectionId) {
//         setPsycometricPopupSectionId(sectionId);
//         setPsycometricQuestionPopupOpen(true);
//     }

//     function getDefaultSectionType(value) {
//         if (!value) return null;
//         const found = sectionTypes.find((s) => s.value === value || s.id === value);
//         return found ? { value: found.id, label: found.label } : null;
//     }

//     function checkSelectedInstitutePersonalSubOrNot() {
//         const targetInstitute = institutesSecondList.find(
//             (i) => i.child_institute_id === parseInt(formData.institute_id)
//         );
//         return !!targetInstitute?.is_personal_subscription;
//     }

//     // ── Submit ──────────────────────────────────────────────────────────────────
//     const handleSubmit = async (e) => {
//         e.preventDefault();

//         // ── Rule-based path: skip question bank creation entirely, go straight
//         // to createAssessment with the rule set UUID. No test_question_bank row
//         // gets created for rule-based exams.
//         if (isRuleBased) {
//             for (let index = 0; index < formData.sections.length; index += 1) {
//                 const section = formData.sections[index];

//                 if (!String(section?.section_name || '').trim()) {
//                     toast.error(`Please enter a name for rule-based section ${index + 1}.`);
//                     setActiveTab('questions');
//                     return;
//                 }

//                 if (String(section?.section_type || '').trim().toLowerCase() !== 'non-coding') {
//                     toast.error(`Rule-based section ${index + 1} must be non-coding.`);
//                     setActiveTab('questions');
//                     return;
//                 }

//                 if (!section?.rule_set_uuid) {
//                     toast.error(`Please select a question selection rule set for section ${index + 1}.`);
//                     setActiveTab('questions');
//                     return;
//                 }

//                 if (!section?.duration || Number(section.duration) <= 0) {
//                     toast.error(`Please provide a valid duration for rule-based section ${index + 1}.`);
//                     setActiveTab('questions');
//                     return;
//                 }
//             }

//             await testCreateApiCall(null);
//             return;
//         }

//         const payload = generatePayload();
//         console.log("Generated payload for submission: ", payload.sections[0].questions);

//         const questionBankPayload = {
//             institute_id: payload.institute_id,
//             section: payload.sections.map((section) => ({
//                 uuid: uuidv4(),
//                 level1: section.level1,
//                 level2: section.level2,
//                 level3: null,
//                 level4: null,
//                 section_name: section.section_name,
//                 marks: section.question_selection_rule === 'automatic'
//                     ? parseInt(section.total_marks_auto || 0)
//                     : parseInt(section.total_marks || 0),
//                 duration: section.duration,
//                 questions: section.questions,
//                 selection_type: section.question_selection_rule,
//                 question_type: section.question_selection_rule === 'automatic' ? section.question_type : null,
//                 easy_question_no: section.question_selection_rule === 'automatic' ? section.easy_question_no || 0 : null,
//                 hard_question_no: section.question_selection_rule === 'automatic' ? section.hard_question_no || 0 : null,
//                 question_no: section.question_selection_rule === 'automatic'
//                     ? Number(section.easy_question_no || 0) + Number(section.medium_question_no || 0) + Number(section.hard_question_no || 0)
//                     : section.total_question_no,
//                 medium_question_no: section.question_selection_rule === 'automatic' ? section.medium_question_no || 0 : null,
//                 complexity: section.question_selection_rule === 'automatic' ? section.complexity : null,
//                 section_type: section.section_type,
//             })),
//         };

//         try {
//             setIsLoading(true);
//             console.log(questionBankPayload);
//             const response = await createAssessmentQuestionsBank(questionBankPayload);
//             if (response.success) {
//                 await testCreateApiCall(response.data.question_bank_id);
//             } else {
//                 const warningMessages = response.warnings?.length ? response.warnings.join(' | ') : 'Something went wrong';
//                 toast.error(`Warning(s): ${warningMessages}`);
//             }
//         } catch (error) {
//             if (error.response) {
//                 toast.error(error.response?.data?.message || 'Server error. Please try again later.');
//             } else if (error.request) {
//                 toast.error('Network error. Please check your connection and try again.');
//             } else {
//                 toast.error(error?.message || 'Something went wrong');
//             }
//         } finally {
//             setIsLoading(false);
//         }
//     };

//     // ── is_proctoring_enabled sent ONLY here, in the createAssessment call ──────
//     // Rule-based fields (is_rule_based, question_selection_rule_uuid) are also
//     // sent only here — question_bank_id is omitted/null in the rule-based case
//     // since no test_question_bank row is created.
//     const testCreateApiCall = async (questionBankId) => {
//         try {
//             setIsLoading(true);
//             const payload = generatePayload();

//             const requestBody = {
//                 institute_id: parseInt(payload.institute_id),
//                 test_name: payload.test_name,
//                 test_creater_id: userData.user_id,
//                 start_date: payload.start_date,
//                 end_date: payload.end_date,
//                 result_rule: payload.result_display_type,
//                 shuffle_rule: shuffleType,
//                 assessment_information: payload.assessment_information,
//                 assessmentType: payload.assessmentType,
//                 subscription_id: payload.subscription_id,
//                 is_mock_test: payload.is_mock_test,
//                 exam_type_weightage_id: payload.exam_type_weightage_id,
//                 is_proctoring_enabled: isProctoringEnabled,  // ← added only here

//                 // ── Rule-based fields ──
//                 is_rule_based: isRuleBased,
//                 question_selection_rule_uuid:
//                     isRuleBased && formData.sections.length === 1
//                         ? (formData.sections[0]?.rule_set_uuid || null)
//                         : null,
//             };

//             if (isRuleBased) {
//                 requestBody.question_bank_id = null;

//                 requestBody.sections = formData.sections.map((section, index) => ({
//                     section_no: index + 1,
//                     section_name: String(section.section_name || `Section ${index + 1}`).trim(),
//                     section_type: 'non-coding',
//                     rule_set_uuid: section.rule_set_uuid,
//                 }));

//                 requestBody.duration = formData.sections.reduce(
//                     (sum, section) => sum + Number(section.duration || 0),
//                     0
//                 );

//                 requestBody.total_marks = formData.sections.reduce(
//                     (sum, section) => sum + Number(section.total_marks || 0),
//                     0
//                 );

//                 requestBody.total_question_no = formData.sections.reduce(
//                     (sum, section) => sum + Number(section.total_question_no || 0),
//                     0
//                 );
//             } else {
//                 requestBody.question_bank_id = questionBankId;
//             }

//             const response = await createAssessment(requestBody);
//             if (response.success) {
//                 toast.success('Assessment created successfully!');
//                 setTimeout(() => navigate('/admin/all-tests'), 500);
//             } else {
//                 toast.error(response.message || 'Something went wrong while creating the assessment.');
//             }
//         } catch (error) {
//             toast.error(error.message || 'An error occurred while creating the assessment. Please try again.');
//         } finally {
//             setIsLoading(false);
//         }
//     };

//     useEffect(() => { }, [challengePopupSectionId]);

//     const tabIndex = TABS.findIndex((t) => t.key === activeTab);
//     const progressPct = Math.round(((tabIndex + 1) / TABS.length) * 100);

//     // ── Loading state ───────────────────────────────────────────────────────────
//     if (pageLoading) {
//         return (
//             <RootLayout title="Create Assessment">
//                 <div className="w-full min-h-[30vh] flex justify-center items-center">
//                     <Spinner />
//                 </div>
//             </RootLayout>
//         );
//     }

//     // ── Render ──────────────────────────────────────────────────────────────────
//     return (
//         <RootLayout title="Create Assessment">
//             <StyleInject />
//             <div className="ct-root" style={{ padding: '24px' }}>

//                 {/* ── Popups (completely untouched) ── */}
//                 {challengeQuestionsShow && (
//                     <CodingChallengesPopup
//                         onClose={handelClose}
//                         sectionIndex={challengePopupSectionId}
//                         popUpData={popupData}
//                         selectedQuestionsList={formData.sections.find((s) => s.id === challengePopupSectionId)?.questions || []}
//                     />
//                 )}
//                 {psycometricQuestionPopupOpen && (
//                     <PsycometricQuestionPopup
//                         onClose={handelClose}
//                         sectionIndex={psycometricPopupSectionId}
//                         popUpData={popupData}
//                         selectedQuestionsList={formData.sections.find((s) => s.id === psycometricPopupSectionId)?.questions || []}
//                         institute_id={formData.institute_id}
//                     />
//                 )}

//                 {/* ── Header ── */}
//                 <div className="ct-header">
//                     <button className="ct-back-btn" type="button" onClick={() => navigate && navigate(-1)}>
//                         <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
//                             <path d="M9 2L4 7L9 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
//                         </svg>
//                         Back
//                     </button>

//                     {/* Step tabs */}
//                     <div className="ct-steps">
//                         {TABS.map((tab, i) => {
//                             const isActive = activeTab === tab.key;
//                             const isDone = tabIndex > i;
//                             const isLocked = i > 0 && !isBasicComplete();
//                             return (
//                                 <React.Fragment key={tab.key}>
//                                     {i > 0 && <div className="ct-step-divider" />}
//                                     <button
//                                         type="button"
//                                         className={[
//                                             'ct-step',
//                                             isActive ? 'ct-step--active' : '',
//                                             isDone ? 'ct-step--done' : '',
//                                             isLocked ? 'ct-step--locked' : '',
//                                         ].join(' ')}
//                                         onClick={() => handleTabClick(tab.key)}
//                                         title={isLocked ? 'Complete Exam Information first' : ''}
//                                     >
//                                         <span className="ct-step-num">
//                                             {isDone ? (
//                                                 <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
//                                                     <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
//                                                 </svg>
//                                             ) : i + 1}
//                                         </span>
//                                         {tab.label}
//                                         {isLocked && (
//                                             <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ opacity: 0.6 }}>
//                                                 <rect x="2" y="5" width="8" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
//                                                 <path d="M4 5V3.5a2 2 0 114 0V5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
//                                             </svg>
//                                         )}
//                                     </button>
//                                 </React.Fragment>
//                             );
//                         })}
//                     </div>

//                     <div style={{ width: 80 }} />
//                 </div>

//                 {/* Progress bar */}
//                 <div className="ct-progress-bar-wrap">
//                     <div className="ct-progress-bar" style={{ width: `${progressPct}%` }} />
//                 </div>

//                 {/* Validation error box */}
//                 {tabErrors.length > 0 && (
//                     <div className="ct-val-box">
//                         <div className="ct-val-box-title">&#9888; Please fix the following before continuing:</div>
//                         <ul>{tabErrors.map((e, i) => <li key={i}>{e}</li>)}</ul>
//                     </div>
//                 )}

//                 {/* ════════════════════════════════════════════════════
//             TAB 1 — EXAM INFORMATION
//         ════════════════════════════════════════════════════ */}
//                 {activeTab === 'basic' && (
//                     <form onSubmit={(e) => { e.preventDefault(); handleNextFromBasic(); }}>
//                         <div className="ct-card">
//                             <h2 className="ct-section-heading">Exam Information</h2>
//                             <p className="ct-section-sub">Fill in the core details about this assessment before adding questions.</p>

//                             <div className="ct-grid-2">
//                                 <div>
//                                     <MultiSelectDropdown
//                                         label="Select Institute"
//                                         options={institutes}
//                                         value={formData.institute_id ? [Number(formData.institute_id)] : []}
//                                         onChange={(value) => {
//                                             console.log("value is ", value);
//                                             const selectedId = value[0]?.toString();
//                                             setFormData((prev) => ({ ...prev, institute_id: selectedId }));
//                                             setTabErrors([]);
//                                         }}
//                                         multiple={false}
//                                     />
//                                     {formErrors.institute_id && <p className="ct-field-error">&#9888; {formErrors.institute_id}</p>}
//                                 </div>

//                                 <div>
//                                     <InputField
//                                         label="Assessment Name"
//                                         name="test_name"
//                                         placeholder="Enter Assessment name"
//                                         value={formData.test_name}
//                                         onChange={(e) => { handleChange(e); setTabErrors([]); }}
//                                     />
//                                     {formErrors.test_name && <p className="ct-field-error">&#9888; {formErrors.test_name}</p>}
//                                 </div>

//                                 <div>
//                                     <InputField
//                                         label="Start Date & Time"
//                                         name="start_date"
//                                         type="datetime-local"
//                                         value={formData.start_date}
//                                         onChange={(e) => { handleChange(e); setTabErrors([]); }}
//                                     />
//                                     {formErrors.start_date && <p className="ct-field-error">&#9888; {formErrors.start_date}</p>}
//                                 </div>

//                                 <div>
//                                     <InputField
//                                         label="End Date & Time"
//                                         name="end_date"
//                                         type="datetime-local"
//                                         value={formData.end_date}
//                                         onChange={(e) => { handleChange(e); setTabErrors([]); }}
//                                     />
//                                     {formErrors.end_date && <p className="ct-field-error">&#9888; {formErrors.end_date}</p>}
//                                 </div>
//                             </div>

//                             <div style={{ marginTop: 20 }}>
//                                 <CustomSelect
//                                     label="Exam Type / Weightage"
//                                     data={examTypeWeightages}
//                                     config={{ key: 'value', label: 'label' }}
//                                     defaultValue={getDefaultExamTypeWeightage()}
//                                     onSelect={handleExamTypeWeightageSelect}
//                                 />
//                                 <p style={{ marginTop: 6, fontSize: 12, color: 'var(--ink-ghost)' }}>
//                                     Select "No Weightage" to send null. Selecting mock_test automatically marks this as a mock test.
//                                 </p>
//                             </div>

//                             {/* ── Toggle row: Mock Test + Proctoring + Rule Based side by side ── */}
//                             <div style={{ marginTop: 20, display: 'flex', flexWrap: 'wrap', gap: 12 }}>

//                                 {/* Mock Test toggle — completely unchanged */}
//                                 <div
//                                     className={`ct-toggle-row${formData.is_mock_test ? ' ct-toggle-row--active' : ''}`}
//                                     onClick={handleMockToggle}
//                                 >
//                                     <Toggle
//                                         checked={formData.is_mock_test}
//                                         onChange={handleMockToggle}
//                                     />
//                                     <span className="ct-toggle-label">Mark as Mock Test</span>
//                                 </div>

//                                 {/* Proctoring toggle — unchanged, default off */}
//                                 <div
//                                     className={`ct-toggle-row${isProctoringEnabled ? ' ct-toggle-row--active' : ''}`}
//                                     onClick={() => setIsProctoringEnabled((prev) => !prev)}
//                                 >
//                                     <Toggle
//                                         checked={isProctoringEnabled}
//                                         onChange={() => setIsProctoringEnabled((prev) => !prev)}
//                                     />
//                                     <span className="ct-toggle-label">Proctoring Enabled</span>
//                                 </div>

//                                 {/* Rule Based toggle — NEW, default off */}
//                                 <div
//                                     className={`ct-toggle-row${isRuleBased ? ' ct-toggle-row--active' : ''}`}
//                                     onClick={handleRuleBasedToggle}
//                                 >
//                                     <Toggle
//                                         checked={isRuleBased}
//                                         onChange={handleRuleBasedToggle}
//                                     />
//                                     <span className="ct-toggle-label">Rule Based Question Selection</span>
//                                 </div>

//                             </div>

//                             {isRuleBased && (
//                                 <p style={{ marginTop: 10, fontSize: 12, color: 'var(--ink-ghost)' }}>
//                                     Rule-based exams can contain multiple non-coding sections. Choose a separate rule set for each section on the next step. Manual question and level selection are disabled for these sections.
//                                 </p>
//                             )}

//                             {checkSelectedInstitutePersonalSubOrNot() && (
//                                 <div style={{ marginTop: 20 }}>
//                                     <MultiSelectDropdown
//                                         label="Select Subscription Type"
//                                         options={subscriptionsList}
//                                         value={formData.subscription_id}
//                                         onChange={(value) => {
//                                             const selectedId = value[0]?.toString();
//                                             setFormData((prev) => ({ ...prev, subscription_id: selectedId }));
//                                         }}
//                                         multiple={false}
//                                     />
//                                 </div>
//                             )}

//                             <div className="ct-divider" />

//                             {/* Result display */}
//                             <div>
//                                 <span className="ct-radio-group-label">Result Display Option</span>
//                                 <div className="ct-radio-pills">
//                                     {[
//                                         { value: 'No result', label: 'No Result' },
//                                         { value: 'Result immediately after exam submission', label: 'Automatic' },
//                                         { value: 'Result immediately after exam completion', label: 'Manual' },
//                                     ].map((opt) => (
//                                         <RadioPill
//                                             key={opt.value}
//                                             label={opt.label}
//                                             name="result_display_type"
//                                             value={opt.value}
//                                             checked={formData.result_display_type === opt.value}
//                                             onChange={handleChange}
//                                         />
//                                     ))}
//                                 </div>
//                             </div>

//                             {/* Shuffle type */}
//                             <div style={{ marginTop: 22 }}>
//                                 <span className="ct-radio-group-label">Shuffle Type</span>
//                                 <div className="ct-radio-pills">
//                                     {[
//                                         { value: 'No shuffle', label: 'No Shuffle' },
//                                         { value: 'Shuffle when students will attempt the exam', label: 'Shuffle on Attempt' },
//                                     ].map((opt) => (
//                                         <RadioPill
//                                             key={opt.value}
//                                             label={opt.label}
//                                             name="shuffle_type"
//                                             value={opt.value}
//                                             checked={shuffleType === opt.value}
//                                             onChange={() => setShuffleType(opt.value)}
//                                         />
//                                     ))}
//                                 </div>
//                             </div>

//                             <div className="ct-footer-actions">
//                                 <button type="submit" className="ct-primary-btn">
//                                     Continue to Questions
//                                     <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
//                                         <path d="M3 8H13M9 4L13 8L9 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
//                                     </svg>
//                                 </button>
//                             </div>
//                         </div>
//                     </form>
//                 )}

//                 {/* ════════════════════════════════════════════════════
//             TAB 2 — CHOOSE QUESTIONS
//         ════════════════════════════════════════════════════ */}
//                 {activeTab === 'questions' && (
//                     <div>
//                         <div className="ct-card" style={{ padding: '20px 32px 16px' }}>
//                             <h2 className="ct-section-heading">Choose Questions</h2>
//                             <p className="ct-section-sub">
//                                 {isRuleBased
//                                     ? 'Create one or more non-coding sections and select a separate question selection rule set for each section.'
//                                     : 'Configure each section — add question types, levels, and select questions.'}
//                             </p>
//                         </div>

//                         {/* ══════════════ RULE-BASED FLOW ══════════════ */}
//                         {isRuleBased ? (
//                             <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 16 }}>
//                                 {formData.sections.map((section, idx) => {
//                                     const selectedRuleSet = section.selectedRuleSet || null;

//                                     return (
//                                         <div key={section.id} className="ct-section-block">
//                                             <div className="ct-section-block-header">
//                                                 <span className="ct-section-badge">
//                                                     <span className="ct-section-badge-num">{idx + 1}</span>
//                                                     {section.section_name || `Rule Based Section ${idx + 1}`}
//                                                 </span>
//                                                 <button
//                                                     className="ct-remove-btn"
//                                                     type="button"
//                                                     onClick={() => removeSection(section.id)}
//                                                     disabled={formData.sections.length <= 1}
//                                                     style={formData.sections.length <= 1 ? { opacity: 0.45, cursor: 'not-allowed' } : undefined}
//                                                 >
//                                                     <FaTrash size={12} /> Remove
//                                                 </button>
//                                             </div>

//                                             <div className="ct-grid-2" style={{ marginBottom: 16 }}>
//                                                 <div>
//                                                     <InputField
//                                                         label="Section Name"
//                                                         name={`rule_section_name_${section.id}`}
//                                                         value={section.section_name}
//                                                         placeholder={`Section ${idx + 1}`}
//                                                         onChange={(e) => handleSectionChange(section.id, 'section_name', e.target.value)}
//                                                     />
//                                                 </div>
//                                                 <div>
//                                                     <span className="ct-radio-group-label" style={{ marginBottom: 8 }}>Section Type</span>
//                                                     <div className="ct-choose-hint" style={{ width: '100%', justifyContent: 'flex-start' }}>
//                                                         Non-Coding
//                                                     </div>
//                                                 </div>
//                                             </div>

//                                             <div className="ct-stat-row">
//                                                 <div className="ct-stat-chip">
//                                                     <span className="ct-stat-chip-label">Questions Required</span>
//                                                     <span className="ct-stat-chip-value">
//                                                         {selectedRuleSet
//                                                             ? (selectedRuleSet.total_questions_to_select ??
//                                                                 selectedRuleSet.total_question_count ??
//                                                                 (selectedRuleSet.rules || []).reduce((sum, rule) => sum + Number(rule.question_count || 0), 0))
//                                                             : '—'}
//                                                     </span>
//                                                 </div>
//                                                 <div className="ct-stat-chip">
//                                                     <span className="ct-stat-chip-label">Total Marks (1 / question)</span>
//                                                     <span className="ct-stat-chip-value">{section.total_marks || '—'}</span>
//                                                 </div>
//                                                 <div className="ct-stat-chip" style={{ flex: 1, minWidth: 160 }}>
//                                                     <span className="ct-stat-chip-label">Duration (min)</span>
//                                                     <input
//                                                         type="number"
//                                                         min="1"
//                                                         className="ct-stat-chip-input"
//                                                         value={section.duration || ''}
//                                                         placeholder="e.g. 30"
//                                                         onChange={(e) => handleSectionChange(section.id, 'duration', e.target.value)}
//                                                     />
//                                                 </div>
//                                             </div>

//                                             <DifficultyBreakdown
//                                                 breakdown={computeRuleSetDifficultyBreakdown(selectedRuleSet)}
//                                                 emptyHint="Select a rule set below to see its difficulty breakdown."
//                                             />

//                                             <div className="ct-divider" />

//                                             {selectedRuleSet && (
//                                                 <div className="ct-rule-summary-banner">
//                                                     <FaCheckCircle color="var(--success)" size={14} />
//                                                     <span className="ct-rule-summary-item">
//                                                         Selected rule set: <b>{selectedRuleSet.set_name}</b>
//                                                     </span>
//                                                 </div>
//                                             )}

//                                             <span className="ct-radio-group-label" style={{ marginBottom: 12 }}>
//                                                 <FaListUl style={{ marginRight: 6, verticalAlign: 'middle' }} />
//                                                 Available Rule Sets for Section {idx + 1}
//                                             </span>

//                                             {ruleSetLoading ? (
//                                                 <div style={{ padding: '24px 0', display: 'flex', justifyContent: 'center' }}><Spinner /></div>
//                                             ) : ruleSetList.length === 0 ? (
//                                                 <div className="ct-choose-hint">No question selection rule sets found for this institute.</div>
//                                             ) : (
//                                                 <div className="ct-rule-list">
//                                                     {ruleSetList.map((ruleSet) => (
//                                                         <RuleSetRow
//                                                             key={`${section.id}-${ruleSet.set_uuid}`}
//                                                             ruleSet={ruleSet}
//                                                             isSelected={section.rule_set_uuid === ruleSet.set_uuid}
//                                                             onSelect={(selected) => handleSelectRuleSet(section.id, selected)}
//                                                         />
//                                                     ))}
//                                                 </div>
//                                             )}

//                                             {ruleSetPagination.total_pages > 1 && (
//                                                 <div className="ct-rule-pagination">
//                                                     <button
//                                                         type="button"
//                                                         className="ct-rule-page-btn"
//                                                         disabled={!ruleSetPagination.has_previous_page}
//                                                         onClick={() => setRuleSetPage((page) => Math.max(1, page - 1))}
//                                                     >
//                                                         Previous
//                                                     </button>
//                                                     <span className="ct-rule-page-label">
//                                                         Page {ruleSetPagination.current_page} of {ruleSetPagination.total_pages}
//                                                     </span>
//                                                     <button
//                                                         type="button"
//                                                         className="ct-rule-page-btn"
//                                                         disabled={!ruleSetPagination.has_next_page}
//                                                         onClick={() => setRuleSetPage((page) => page + 1)}
//                                                     >
//                                                         Next
//                                                     </button>
//                                                 </div>
//                                             )}
//                                         </div>
//                                     );
//                                 })}

//                                 <button
//                                     type="button"
//                                     className="ct-add-section-btn"
//                                     onClick={addNewRuleBasedSection}
//                                 >
//                                     <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
//                                         <circle cx="9" cy="9" r="8" stroke="currentColor" strokeWidth="1.5" />
//                                         <path d="M9 5v8M5 9h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
//                                     </svg>
//                                     Add Rule-Based Section
//                                 </button>
//                             </div>
//                         ) : (
//                             /* ══════════════ EXISTING NON-RULE-BASED FLOW (untouched) ══════════════ */
//                             <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 16 }}>
//                                 {formData.sections.map((section, idx) => (
//                                     <div key={section.id} className="ct-section-block">

//                                         {/* Section header */}
//                                         <div className="ct-section-block-header">
//                                             <span className="ct-section-badge">
//                                                 <span className="ct-section-badge-num">{idx + 1}</span>
//                                                 {section.section_name || `Section ${idx + 1}`}
//                                             </span>
//                                             <button className="ct-remove-btn" type="button" onClick={() => removeSection(section.id)}>
//                                                 <FaTrash size={12} /> Remove
//                                             </button>
//                                         </div>

//                                         {/* Section name */}
//                                         <div style={{ marginBottom: 16 }}>
//                                             <InputField
//                                                 label="Section Name"
//                                                 name={`section_name_${section.id}`}
//                                                 value={section.section_name}
//                                                 onChange={(e) => handleSectionChange(section.id, 'section_name', e.target.value)}
//                                             />
//                                         </div>

//                                         {/* Section type + levels */}
//                                         <div className="ct-grid-3" style={{ marginBottom: 16 }}>
//                                             <div>
//                                                 <CustomSelect
//                                                     label="Please select the section type"
//                                                     data={sectionTypes}
//                                                     config={{ key: 'id', label: 'label' }}
//                                                     onSelect={(val) => handleSectionChange(section.id, 'section_type', val?.value ?? val?.id ?? val)}
//                                                     defaultValue={getDefaultSectionType(section.section_type)}
//                                                 />
//                                             </div>
//                                             {section.section_type === 'non-coding' && (
//                                                 <>
//                                                     <div>
//                                                         <CustomSelect
//                                                             label="Level 1"
//                                                             data={section.level1Options || globalLevel1Options}
//                                                             config={{ key: 'value', label: 'label' }}
//                                                             defaultValue={section.level1
//                                                                 ? { value: section.level1, label: section.level1Options.find((o) => o.value === section.level1)?.label || '' }
//                                                                 : null}
//                                                             onSelect={(val) => handleLevel1Select(section.id, val)}
//                                                         />
//                                                     </div>
//                                                     <div>
//                                                         {section.level1Loading ? (
//                                                             <div style={{ paddingTop: 24 }}><Spinner /></div>
//                                                         ) : (
//                                                             section.level2Options.length > 0 && section.level1 && (
//                                                                 <CustomSelect
//                                                                     label="Level 2"
//                                                                     data={section.level2Options}
//                                                                     config={{ key: 'value', label: 'label' }}
//                                                                     defaultValue={section.level2
//                                                                         ? { value: section.level2, label: section.level2Options.find((o) => o.value === section.level2)?.label || '' }
//                                                                         : null}
//                                                                     onSelect={(val) => handleLevel2Select(section.id, val)}
//                                                                 />
//                                                             )
//                                                         )}
//                                                     </div>
//                                                 </>
//                                             )}
//                                         </div>

//                                         {/* Stat chips — questions, marks, duration */}
//                                         <div className="ct-stat-row">
//                                             <div className="ct-stat-chip">
//                                                 <span className="ct-stat-chip-label">Questions</span>
//                                                 <span className="ct-stat-chip-value">{section.total_question_no || '—'}</span>
//                                             </div>
//                                             {section.section_type !== 'psycometric' && (
//                                                 <div className="ct-stat-chip">
//                                                     <span className="ct-stat-chip-label">Total Marks</span>
//                                                     <span className="ct-stat-chip-value">{section.total_marks || '—'}</span>
//                                                 </div>
//                                             )}
//                                             <div className="ct-stat-chip" style={{ flex: 1, minWidth: 160 }}>
//                                                 <span className="ct-stat-chip-label">Duration (min)</span>
//                                                 <input
//                                                     type="number"
//                                                     className="ct-stat-chip-input"
//                                                     value={section.duration}
//                                                     placeholder="e.g. 60"
//                                                     onChange={(e) => handleSectionChange(section.id, 'duration', e.target.value)}
//                                                 />
//                                             </div>
//                                         </div>

//                                         {/* Difficulty breakdown — manual selection (QuestionPopup / CodingChallengesPopup)
//                                             or automatic selection (easy/medium/hard counts on the section itself).
//                                             Not shown for psychometric sections. */}
//                                         {(section.section_type === 'coding' || section.section_type === 'non-coding') && (
//                                             <DifficultyBreakdown
//                                                 breakdown={getSectionDifficultyBreakdown(section)}
//                                                 emptyHint="Choose questions to see the difficulty breakdown for this section."
//                                             />
//                                         )}

//                                         {/* Question selection rule (non-coding only) */}
//                                         {section.section_type === 'non-coding' && (
//                                             <div style={{ marginTop: 20 }}>
//                                                 <span className="ct-radio-group-label">Question Selection (Section {idx + 1})</span>
//                                                 <div className="ct-radio-pills">
//                                                     {['manual', 'automatic', 'upload'].map((rule) => (
//                                                         <RadioPill
//                                                             key={rule}
//                                                             label={rule.charAt(0).toUpperCase() + rule.slice(1)}
//                                                             name={`question_selection_rule_${section.id}`}
//                                                             value={rule}
//                                                             checked={section.question_selection_rule === rule}
//                                                             onChange={(e) => handleSectionChange(section.id, 'question_selection_rule', e.target.value)}
//                                                         />
//                                                     ))}
//                                                 </div>
//                                             </div>
//                                         )}

//                                         {/* Choose questions CTA */}
//                                         <div className="ct-choose-area" style={{ marginTop: 20 }}>
//                                             {section.section_type === 'coding' ? (
//                                                 <button className="ct-primary-btn" type="button" onClick={() => handleChallengeQuestionsShow(section.id)}>
//                                                     <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
//                                                         <path d="M5 4l-3 4 3 4M11 4l3 4-3 4M9 2l-2 12" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
//                                                     </svg>
//                                                     Choose Coding Challenges
//                                                 </button>
//                                             ) : section.section_type === 'psycometric' ? (
//                                                 <button className="ct-primary-btn" type="button" onClick={() => handlePsycometricQuestionsShow(section.id)}>
//                                                     <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
//                                                         <circle cx="8" cy="6" r="3" stroke="white" strokeWidth="1.6" />
//                                                         <path d="M2 14c0-3 2.5-5 6-5s6 2 6 5" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
//                                                     </svg>
//                                                     Choose Psychometric Questions
//                                                 </button>
//                                             ) : (section.level1 && section.level2) ? (
//                                                 <button className="ct-primary-btn" type="button" onClick={() => handleChooseQuestion(section.id)}>
//                                                     <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
//                                                         <path d="M2 4h12M2 8h8M2 12h5" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
//                                                     </svg>
//                                                     Choose Questions
//                                                 </button>
//                                             ) : (
//                                                 <div className="ct-choose-hint">
//                                                     <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
//                                                         <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.4" />
//                                                         <path d="M7 4v3.5M7 10h.01" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
//                                                     </svg>
//                                                     Select at least two levels to choose questions
//                                                 </div>
//                                             )}
//                                         </div>

//                                         {/* Auto selection panel */}
//                                         {showAutoSelectionSection.includes(section.id) && (
//                                             <div style={{ marginTop: 16, padding: 16, background: 'var(--surface)', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
//                                                 <AutoSelectQuestions
//                                                     data={section}
//                                                     handleSetData={(data) => handleAutomaticQuestionData(section.id, data)}
//                                                 />
//                                             </div>
//                                         )}
//                                     </div>
//                                 ))}
//                             </div>
//                         )}

//                         {/* Add section — hidden entirely in rule-based mode (single section only) */}
//                         {!isRuleBased && (
//                             <button type="button" className="ct-add-section-btn" style={{ marginTop: 16 }} onClick={addNewSection}>
//                                 <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
//                                     <circle cx="9" cy="9" r="8" stroke="currentColor" strokeWidth="1.5" />
//                                     <path d="M9 5v8M5 9h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
//                                 </svg>
//                                 Add New Section
//                             </button>
//                         )}

//                         <div className="ct-footer-actions" style={{ marginTop: 20 }}>
//                             <button type="button" className="ct-outline-btn" onClick={() => setActiveTab('basic')}>
//                                 <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
//                                     <path d="M9 2L4 7L9 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
//                                 </svg>
//                                 Back
//                             </button>
//                             <button type="button" className="ct-primary-btn" onClick={handleNextFromQuestions}>
//                                 Continue to Instructions
//                                 <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
//                                     <path d="M3 8H13M9 4L13 8L9 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
//                                 </svg>
//                             </button>
//                         </div>
//                     </div>
//                 )}

//                 {/* ════════════════════════════════════════════════════
//             TAB 3 — INSTRUCTIONS
//         ════════════════════════════════════════════════════ */}
//                 {activeTab === 'instruction' && (
//                     <form onSubmit={handleSubmit}>
//                         <div className="ct-card">
//                             <h2 className="ct-section-heading">Assessment Instructions</h2>
//                             <p className="ct-section-sub">Provide any instructions or information students should read before starting the exam.</p>

//                             <div className="ct-instruction-wrap">
//                                 <div className="ct-instruction-header">Instruction Content</div>
//                                 <div className="ct-instruction-body">
//                                     <TextEditor
//                                         label="Assessment Instruction"
//                                         value={formData.assessment_information}
//                                         onChange={(value) => setFormData((prev) => ({ ...prev, assessment_information: value }))}
//                                     />
//                                 </div>
//                             </div>

//                             <div className="ct-footer-actions">
//                                 <button type="button" className="ct-outline-btn" onClick={() => setActiveTab('questions')}>
//                                     <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
//                                         <path d="M9 2L4 7L9 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
//                                     </svg>
//                                     Back
//                                 </button>
//                                 <button type="submit" className="ct-primary-btn" disabled={isLoading}>
//                                     {isLoading ? (
//                                         <>
//                                             <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ animation: 'ct-spin 1s linear infinite' }}>
//                                                 <circle cx="8" cy="8" r="6" stroke="rgba(255,255,255,.3)" strokeWidth="2" />
//                                                 <path d="M8 2a6 6 0 016 6" stroke="white" strokeWidth="2" strokeLinecap="round" />
//                                             </svg>
//                                             Creating Assessment…
//                                         </>
//                                     ) : (
//                                         <>
//                                             <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
//                                                 <path d="M2 8l4 4 8-8" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
//                                             </svg>
//                                             Create Assessment
//                                         </>
//                                     )}
//                                 </button>
//                             </div>
//                         </div>
//                     </form>
//                 )}

//                 {/* Question popup (untouched) — never rendered in rule-based mode since
//             showPopup is never set true there */}
//                 <QuestionPopup isOpen={showPopup} onClose={(result) => handelClose(result)} popupData={popupData} />
//             </div>
//         </RootLayout>
//     );
// }

import React, { useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { motion, AnimatePresence } from 'framer-motion';
import RootLayout from '../../../components/RootLayout';
import InputField from '../../../components/InputField';
import MultiSelectDropdown from '../../../components/MultiSelectDropdown';
import CustomSelect from '../../../components/Select';
import { fetchInstitutes } from '../../../api/institute/instituteApi';
import { createAssessmentQuestionsBank, createAssessment } from '../../../api/assessment/assessmentApi';
import { getExamTypeWeightages } from '../../../api/exam/examApi';
import { getAllSubscriptions } from '../../../api/subscriptions/subscriptionApi';
import { fetchRuleSetList } from '../../../api/question/questionApi';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { VITE_BASE_URL } from '../../../config/configuration';
import Button from '../../../components/Button';
import QuestionPopup from '../../../components/QuestionPopup';
import CodingChallengesPopup from '../../../components/CodingChallengesPopup';
import PsycometricQuestionPopup from '../../../components/PsycometricQuestionPopup';
import AutoSelectQuestions from '../../../components/AutoSelectQuestions';
import TextEditor from '../../../components/TextEditor';
import Spinner from '../../../components/Spinner';
import { FaTrash, FaChevronDown, FaChevronUp, FaCheckCircle, FaLayerGroup, FaListUl } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

const STYLES = `
  :root {
    --ink:       #0f1117;
    --ink-soft:  #4a5063;
    --ink-ghost: #9aa0b2;
    --surface:   #ffffff;
    --canvas:    #f5f6fa;
    --border:    #e2e5ef;
    --accent:    #2563eb;
    --accent-lt: #eff4ff;
    --accent-dk: #1d4ed8;
    --danger:    #ef4444;
    --success:   #16a34a;
    --radius:    12px;
    --radius-sm: 8px;
    --shadow-sm: 0 1px 3px rgba(15,17,23,.06), 0 1px 2px rgba(15,17,23,.04);
    --shadow-md: 0 4px 16px rgba(15,17,23,.08), 0 2px 6px rgba(15,17,23,.05);
    --transition: 200ms cubic-bezier(.4,0,.2,1);
  }

  .ct-root * { box-sizing: border-box; }

  .ct-root {
    font-family: inherit;
    color: var(--ink);
    background: var(--canvas);
    min-height: 100vh;
  }

  .ct-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 20px;
  }

  .ct-back-btn {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 8px 18px; background: var(--surface);
    border: 1.5px solid var(--border); border-radius: var(--radius-sm);
    font-size: 14px; font-weight: 500; color: var(--ink-soft);
    cursor: pointer; transition: all var(--transition); font-family: inherit;
  }
  .ct-back-btn:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-lt); }

  .ct-steps {
    display: flex; align-items: flex-start;
    background: var(--surface); border: 1.5px solid var(--border);
    border-radius: var(--radius); padding: 6px; box-shadow: var(--shadow-sm);
  }
  .ct-step {
    display: flex; align-items: center; gap: 10px;
    padding: 10px 20px; border-radius: var(--radius-sm);
    cursor: pointer; transition: all var(--transition);
    border: none; background: transparent; font-family: inherit;
    font-size: 14px; font-weight: 500; color: var(--ink-ghost);
  }
  .ct-step:not(.ct-step--locked):hover { background: var(--canvas); color: var(--ink-soft); }
  .ct-step--active { background: var(--accent-lt) !important; color: var(--accent) !important; }
  .ct-step--locked { cursor: not-allowed; opacity: 0.45; }
  .ct-step-num {
    width: 26px; height: 26px; border-radius: 50%;
    display: flex; align-items: center; justify-content: center;
    font-size: 12px; font-weight: 700;
    background: var(--border); color: var(--ink-soft);
    transition: all var(--transition); flex-shrink: 0;
  }
  .ct-step--active .ct-step-num { background: var(--accent); color: #fff; }
  .ct-step--done .ct-step-num { background: var(--success); color: #fff; }
  .ct-step-divider { width: 28px; height: 1.5px; background: var(--border); margin-top: 22px; flex-shrink: 0; }

  .ct-progress-bar-wrap { height: 3px; background: var(--border); border-radius: 4px; margin-bottom: 24px; overflow: hidden; }
  .ct-progress-bar { height: 100%; background: linear-gradient(90deg, var(--accent), #60a5fa); border-radius: 4px; transition: width 400ms ease; }

  .ct-card {
    background: var(--surface); border: 1.5px solid var(--border);
    border-radius: var(--radius); box-shadow: var(--shadow-md);
    padding: 32px; margin-top: 20px;
  }
  .ct-section-heading { font-size: 20px; font-weight: 700; color: var(--ink); margin: 0 0 4px 0; }
  .ct-section-sub { font-size: 14px; color: var(--ink-ghost); margin: 0 0 28px 0; }

  .ct-grid-2 { display: grid; grid-template-columns: repeat(2, 1fr); gap: 20px; }
  .ct-grid-3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; }
  @media (max-width: 768px) {
    .ct-grid-2 { grid-template-columns: 1fr; }
    .ct-grid-3 { grid-template-columns: 1fr; }
  }

  .ct-field-error { color: var(--danger); font-size: 12px; margin-top: 4px; }
  .ct-divider { height: 1px; background: var(--border); margin: 24px 0; }

  .ct-radio-group-label {
    font-size: 12px; font-weight: 600; text-transform: uppercase;
    letter-spacing: .06em; color: var(--ink-soft); margin-bottom: 10px; display: block;
  }
  .ct-radio-pills { display: flex; flex-wrap: wrap; gap: 8px; }
  .ct-radio-pill {
    display: flex; align-items: center; gap: 8px;
    padding: 8px 16px; border-radius: 40px;
    border: 1.5px solid var(--border); cursor: pointer;
    font-size: 14px; font-weight: 500; color: var(--ink-soft);
    transition: all var(--transition); background: var(--surface);
    user-select: none; font-family: inherit;
  }
  .ct-radio-pill input[type="radio"] { display: none; }
  .ct-radio-pill:hover { border-color: var(--accent); color: var(--accent); background: var(--accent-lt); }
  .ct-radio-pill--selected { border-color: var(--accent); background: var(--accent-lt); color: var(--accent); }
  .ct-radio-pill--selected::before {
    content: ''; width: 7px; height: 7px; border-radius: 50%;
    background: var(--accent); display: inline-block; flex-shrink: 0;
  }

  .ct-toggle-row {
    display: flex; align-items: center; gap: 12px;
    padding: 12px 16px; border-radius: var(--radius-sm);
    border: 1.5px solid var(--border); background: var(--canvas);
    cursor: pointer; transition: all var(--transition);
    width: fit-content; user-select: none;
  }
  .ct-toggle-row:hover { border-color: var(--accent); background: var(--accent-lt); }
  .ct-toggle-row--active { border-color: var(--accent) !important; background: var(--accent-lt) !important; }
  .ct-toggle-row--active .ct-toggle-label { color: var(--accent); }

  .ct-toggle-track {
    position: relative; width: 40px; height: 22px; flex-shrink: 0;
    border-radius: 40px; background: var(--border);
    transition: background var(--transition);
  }
  .ct-toggle-track--on { background: var(--accent); }
  .ct-toggle-thumb {
    position: absolute; top: 3px; left: 3px;
    width: 16px; height: 16px; border-radius: 50%;
    background: #fff; box-shadow: 0 1px 3px rgba(0,0,0,.2);
    transition: left var(--transition);
  }
  .ct-toggle-track--on .ct-toggle-thumb { left: 21px; }
  .ct-toggle-label { font-size: 14px; font-weight: 500; color: var(--ink-soft); font-family: inherit; }

  .ct-section-block {
    background: var(--canvas); border: 1.5px solid var(--border);
    border-radius: var(--radius); padding: 24px;
    transition: box-shadow var(--transition);
  }
  .ct-section-block:hover { box-shadow: var(--shadow-md); }
  .ct-section-block-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 20px; }
  .ct-section-badge { font-size: 16px; font-weight: 700; color: var(--ink); display: flex; align-items: center; gap: 10px; }
  .ct-section-badge-num {
    width: 28px; height: 28px; border-radius: 50%;
    background: var(--accent); color: #fff;
    font-size: 13px; font-weight: 700;
    display: flex; align-items: center; justify-content: center;
  }

  .ct-remove-btn {
    display: inline-flex; align-items: center; gap: 6px;
    padding: 7px 14px; border-radius: var(--radius-sm);
    border: 1.5px solid #fecaca; background: #fff5f5;
    color: var(--danger); font-size: 13px; font-weight: 500;
    cursor: pointer; transition: all var(--transition); font-family: inherit;
  }
  .ct-remove-btn:hover { background: var(--danger); color: #fff; border-color: var(--danger); }

  .ct-stat-row { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 8px; }
  .ct-stat-chip {
    display: flex; flex-direction: column; gap: 3px;
    padding: 12px 16px; background: var(--surface);
    border: 1.5px solid var(--border); border-radius: var(--radius-sm); min-width: 120px;
  }
  .ct-stat-chip-label { font-size: 11px; font-weight: 600; text-transform: uppercase; letter-spacing: .06em; color: var(--ink-ghost); }
  .ct-stat-chip-value { font-size: 22px; font-weight: 700; color: var(--ink); }
  .ct-stat-chip-input {
    border: none; outline: none; font-size: 22px; font-weight: 700;
    font-family: inherit; color: var(--ink); background: transparent; width: 100%;
  }

  .ct-choose-area {
    padding: 20px; border-radius: var(--radius-sm);
    border: 1.5px dashed var(--border); background: var(--surface);
    text-align: center; transition: all var(--transition);
  }
  .ct-choose-area:hover { border-color: var(--accent); background: var(--accent-lt); }
  .ct-choose-hint {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 10px 20px; border-radius: var(--radius-sm);
    background: var(--canvas); border: 1.5px solid var(--border);
    color: var(--ink-ghost); font-size: 14px; font-family: inherit;
  }

  .ct-primary-btn {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 11px 28px; background: var(--accent); color: #fff;
    border: none; border-radius: var(--radius-sm);
    font-size: 14px; font-weight: 600; cursor: pointer;
    transition: all var(--transition); font-family: inherit;
    box-shadow: 0 2px 8px rgba(37,99,235,.3);
  }
  .ct-primary-btn:hover:not(:disabled) { background: var(--accent-dk); box-shadow: 0 4px 16px rgba(37,99,235,.4); transform: translateY(-1px); }
  .ct-primary-btn:disabled { opacity: .55; cursor: not-allowed; transform: none; }

  .ct-outline-btn {
    display: inline-flex; align-items: center; gap: 8px;
    padding: 11px 24px; background: var(--surface); color: var(--accent);
    border: 1.5px solid var(--accent); border-radius: var(--radius-sm);
    font-size: 14px; font-weight: 600; cursor: pointer;
    transition: all var(--transition); font-family: inherit;
  }
  .ct-outline-btn:hover { background: var(--accent-lt); }

  .ct-add-section-btn {
    display: flex; align-items: center; justify-content: center; gap: 10px;
    width: 100%; padding: 14px;
    border: 1.5px dashed var(--accent); border-radius: var(--radius);
    background: var(--accent-lt); color: var(--accent);
    font-size: 14px; font-weight: 600; cursor: pointer;
    transition: all var(--transition); font-family: inherit;
  }
  .ct-add-section-btn:hover { background: var(--accent); color: #fff; border-style: solid; }

  .ct-footer-actions {
    display: flex; justify-content: flex-end; gap: 12px;
    padding-top: 24px; border-top: 1.5px solid var(--border); margin-top: 28px;
  }

  .ct-instruction-wrap { border: 1.5px solid var(--border); border-radius: var(--radius); overflow: hidden; }
  .ct-instruction-header {
    padding: 14px 20px; background: var(--canvas);
    border-bottom: 1.5px solid var(--border);
    font-size: 12px; font-weight: 600; text-transform: uppercase;
    letter-spacing: .06em; color: var(--ink-soft);
  }
  .ct-instruction-body { padding: 20px; background: var(--surface); }

  .ct-val-box { background: #fff5f5; border: 1.5px solid #fecaca; border-radius: var(--radius-sm); padding: 14px 18px; margin-bottom: 20px; }
  .ct-val-box-title { font-weight: 600; color: var(--danger); margin-bottom: 6px; font-size: 14px; }
  .ct-val-box ul { margin: 0; padding-left: 20px; }
  .ct-val-box li { font-size: 13px; color: var(--danger); margin-bottom: 2px; }

  /* ── Rule-based picker styles ───────────────────────────────── */
  .ct-rule-list { display: flex; flex-direction: column; gap: 10px; }
  .ct-rule-row {
    border: 1.5px solid var(--border); border-radius: var(--radius-sm);
    background: var(--surface); overflow: hidden;
    transition: border-color var(--transition), box-shadow var(--transition);
  }
  .ct-rule-row:hover { box-shadow: var(--shadow-sm); }
  .ct-rule-row--selected { border-color: var(--accent); box-shadow: 0 0 0 3px var(--accent-lt); }
  .ct-rule-row-main {
    display: flex; align-items: center; gap: 14px;
    padding: 14px 16px; cursor: pointer; user-select: none;
  }
  .ct-rule-radio-dot {
    width: 20px; height: 20px; border-radius: 50%; flex-shrink: 0;
    border: 2px solid var(--border); display: flex; align-items: center; justify-content: center;
    transition: all var(--transition);
  }
  .ct-rule-radio-dot--on { border-color: var(--accent); background: var(--accent); }
  .ct-rule-row-icon {
    width: 34px; height: 34px; border-radius: 8px; flex-shrink: 0;
    background: var(--accent-lt); color: var(--accent);
    display: flex; align-items: center; justify-content: center;
  }
  .ct-rule-row-title { font-size: 14px; font-weight: 600; color: var(--ink); }
  .ct-rule-row-meta { font-size: 12px; color: var(--ink-ghost); margin-top: 2px; }
  .ct-rule-row-spacer { flex: 1; }
  .ct-rule-expand-btn {
    display: flex; align-items: center; justify-content: center;
    width: 30px; height: 30px; border-radius: 50%; border: none;
    background: transparent; color: var(--ink-ghost); cursor: pointer;
    transition: all var(--transition); flex-shrink: 0;
  }
  .ct-rule-expand-btn:hover { background: var(--canvas); color: var(--ink); }
  .ct-rule-row-details {
    padding: 0 16px 16px 64px; border-top: 1px solid var(--border);
    margin-top: 0px;
  }
  .ct-rule-subrow {
    display: flex; align-items: center; justify-content: space-between; gap: 10px;
    padding: 8px 0; font-size: 13px; color: var(--ink-soft);
    border-bottom: 1px dashed var(--border);
  }
  .ct-rule-subrow:last-child { border-bottom: none; }
  .ct-rule-subrow-badge {
    font-size: 11px; font-weight: 600; padding: 2px 8px; border-radius: 20px;
    background: var(--accent-lt); color: var(--accent); flex-shrink: 0;
  }
  .ct-rule-pagination {
    display: flex; align-items: center; justify-content: center; gap: 10px;
    margin-top: 16px;
  }
  .ct-rule-page-btn {
    padding: 6px 14px; border-radius: var(--radius-sm);
    border: 1.5px solid var(--border); background: var(--surface);
    font-size: 13px; font-weight: 500; color: var(--ink-soft);
    cursor: pointer; transition: all var(--transition); font-family: inherit;
  }
  .ct-rule-page-btn:hover:not(:disabled) { border-color: var(--accent); color: var(--accent); }
  .ct-rule-page-btn:disabled { opacity: .4; cursor: not-allowed; }
  .ct-rule-page-label { font-size: 13px; color: var(--ink-ghost); }
  .ct-rule-summary-banner {
    display: flex; flex-wrap: wrap; gap: 12px; align-items: center;
    padding: 14px 16px; border-radius: var(--radius-sm);
    background: var(--accent-lt); border: 1.5px solid var(--border);
    margin-bottom: 16px;
  }
  .ct-rule-summary-item { font-size: 13px; color: var(--ink-soft); }
  .ct-rule-summary-item b { color: var(--ink); }

  /* ── Difficulty breakdown chips ─────────────────────────────── */
  .ct-diff-label {
    font-size: 11px; font-weight: 600; text-transform: uppercase;
    letter-spacing: .06em; color: var(--ink-ghost); margin-bottom: 8px; display: block;
  }
  .ct-diff-row { display: flex; flex-wrap: wrap; gap: 8px; }
  .ct-diff-chip {
    display: inline-flex; align-items: center; gap: 4px;
    padding: 6px 14px; border-radius: 20px;
    font-size: 12.5px; font-weight: 600;
    border: 1.5px solid var(--border); background: var(--surface); color: var(--ink-soft);
  }
  .ct-diff-chip strong { font-weight: 700; }
  .ct-diff-chip-easy { border-color: #86efac; background: #f0fdf4; color: #15803d; }
  .ct-diff-chip-medium { border-color: #fde68a; background: #fffbeb; color: #b45309; }
  .ct-diff-chip-hard { border-color: #fecaca; background: #fff5f5; color: #b91c1c; }
  .ct-diff-chip-other { border-color: var(--border); background: var(--canvas); color: var(--ink-ghost); }

  @keyframes ct-spin { to { transform: rotate(360deg); } }
`;

function StyleInject() {
    useEffect(() => {
        if (document.getElementById('ct-styles')) return;
        const tag = document.createElement('style');
        tag.id = 'ct-styles';
        tag.textContent = STYLES;
        document.head.appendChild(tag);
    }, []);
    return null;
}

function RadioPill({ label, name, value, checked, onChange }) {
    return (
        <label className={`ct-radio-pill${checked ? ' ct-radio-pill--selected' : ''}`}>
            <input type="radio" name={name} value={value} checked={checked} onChange={onChange} />
            {label}
        </label>
    );
}

// Pure CSS toggle — no hidden input, no label wrapping issues
function Toggle({ checked, onChange }) {
    return (
        <div
            className={`ct-toggle-track${checked ? ' ct-toggle-track--on' : ''}`}
            onClick={onChange}
            role="switch"
            aria-checked={checked}
            style={{ cursor: 'pointer' }}
        >
            <div className="ct-toggle-thumb" />
        </div>
    );
}

/*
 * ── Rule Set Row ───────────────────────────────────────────────
 * Renders a single question_selection_rules row from the paginated
 * fetchRuleSetList response. Collapsed by default; expandable via
 * framer-motion to reveal the individual leaf-level rules inside it.
 * The UUID (set_uuid) is never rendered to the user — only used
 * internally when selecting.
 */
function RuleSetRow({ ruleSet, isSelected, onSelect }) {
    const [expanded, setExpanded] = useState(false);

    const totalQuestionsToSelect =
        ruleSet.total_questions_to_select ??
        ruleSet.total_question_count ??
        (Array.isArray(ruleSet.rules)
            ? ruleSet.rules.reduce((sum, r) => sum + Number(r.question_count || 0), 0)
            : 0);

    return (
        <div className={`ct-rule-row${isSelected ? ' ct-rule-row--selected' : ''}`}>
            <div className="ct-rule-row-main" onClick={() => onSelect(ruleSet)}>
                <div className={`ct-rule-radio-dot${isSelected ? ' ct-rule-radio-dot--on' : ''}`} />
                <div className="ct-rule-row-icon">
                    <FaLayerGroup size={15} />
                </div>
                <div>
                    <div className="ct-rule-row-title">{ruleSet.set_name || 'Untitled Rule Set'}</div>
                    <div className="ct-rule-row-meta">
                        {(ruleSet.rules?.length || ruleSet.total_rules || 0)} rule(s) &middot; {totalQuestionsToSelect} question(s) required
                        {ruleSet.institute_name ? <> &middot; {ruleSet.institute_name}</> : null}
                    </div>
                </div>
                <div className="ct-rule-row-spacer" />
                {isSelected && <FaCheckCircle color="var(--success)" size={16} style={{ marginRight: 6 }} />}
                <button
                    type="button"
                    className="ct-rule-expand-btn"
                    onClick={(e) => { e.stopPropagation(); setExpanded((p) => !p); }}
                    title={expanded ? 'Hide details' : 'Show details'}
                >
                    {expanded ? <FaChevronUp size={12} /> : <FaChevronDown size={12} />}
                </button>
            </div>

            <AnimatePresence initial={false}>
                {expanded && (
                    <motion.div
                        key="details"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
                        style={{ overflow: 'hidden' }}
                    >
                        <div className="ct-rule-row-details">
                            {(ruleSet.rules || []).map((rule) => (
                                <div className="ct-rule-subrow" key={rule.id}>
                                    <span>
                                        {rule.hierarchy
                                            ? [rule.hierarchy.level1, rule.hierarchy.level2, rule.hierarchy.level3, rule.hierarchy.level4]
                                                .filter(Boolean)
                                                .join(' \u2192 ')
                                            : rule.leaf_level_name || `Leaf level ${rule.leaf_level}`}
                                        {rule.difficulty_name ? ` (${rule.difficulty_name})` : ''}
                                    </span>
                                    <span className="ct-rule-subrow-badge">{rule.question_count || 0} q</span>
                                </div>
                            ))}
                            {(!ruleSet.rules || ruleSet.rules.length === 0) && (
                                <div className="ct-rule-subrow"><span>No sub-rules found in this set.</span></div>
                            )}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}

/*
 * ── Difficulty breakdown helpers ──────────────────────────────────
 * Pure, presentation-only helpers. None of this touches formData /
 * payload construction, so the API request bodies built in
 * generatePayload() / testCreateApiCall() are completely unaffected.
 */

// Aggregates a selected rule set's leaf-level rules into
// { "Easy": 4, "Medium": 6, "Hard": 2, ... } for a quick summary.
function computeRuleSetDifficultyBreakdown(ruleSet) {
    if (!ruleSet || !Array.isArray(ruleSet.rules)) return {};
    return ruleSet.rules.reduce((acc, r) => {
        const key = String(r.difficulty_name || 'Unspecified').trim() || 'Unspecified';
        acc[key] = (acc[key] || 0) + Number(r.question_count || 0);
        return acc;
    }, {});
}

// Resolves the right breakdown source for a manual/automatic section:
//  - "automatic" sections already track easy/medium/hard counts on the
//    section itself (set by AutoSelectQuestions), so reuse those.
//  - otherwise (manual, coding) use the breakdown captured when the
//    question popup was closed (section.difficultyBreakdown).
function getSectionDifficultyBreakdown(section) {
    if (!section) return {};
    if (section.question_selection_rule === 'automatic') {
        const breakdown = {};
        const easy = Number(section.easy_question_no || 0);
        const medium = Number(section.medium_question_no || 0);
        const hard = Number(section.hard_question_no || 0);
        if (easy > 0) breakdown['Easy'] = easy;
        if (medium > 0) breakdown['Medium'] = medium;
        if (hard > 0) breakdown['Hard'] = hard;
        return breakdown;
    }
    return section.difficultyBreakdown || {};
}

function getDifficultyChipClass(label) {
    const l = String(label || '').toLowerCase();
    if (l.includes('easy')) return 'ct-diff-chip ct-diff-chip-easy';
    if (l.includes('medium')) return 'ct-diff-chip ct-diff-chip-medium';
    if (l.includes('hard')) return 'ct-diff-chip ct-diff-chip-hard';
    return 'ct-diff-chip ct-diff-chip-other';
}

// Renders "Easy: 4  Medium: 6  Hard: 2" style chips, sorted Easy → Medium →
// Hard → anything else alphabetically. Shows emptyHint instead when there's
// nothing to show yet (e.g. no questions chosen / no rule set selected).
function DifficultyBreakdown({ breakdown, emptyHint }) {
    const entries = Object.entries(breakdown || {}).filter(([, count]) => Number(count) > 0);
    const priority = { easy: 0, medium: 1, hard: 2 };
    entries.sort((a, b) => {
        const pa = priority[a[0].toLowerCase()] ?? 99;
        const pb = priority[b[0].toLowerCase()] ?? 99;
        if (pa !== pb) return pa - pb;
        return a[0].localeCompare(b[0]);
    });

    if (entries.length === 0) {
        return emptyHint ? <div className="ct-choose-hint" style={{ marginTop: 10 }}>{emptyHint}</div> : null;
    }

    return (
        <div style={{ marginTop: 14 }}>
            <span className="ct-diff-label">Difficulty Breakdown</span>
            <div className="ct-diff-row">
                {entries.map(([label, count]) => (
                    <span key={label} className={getDifficultyChipClass(label)}>
                        {label}: <strong>{count}</strong>
                    </span>
                ))}
            </div>
        </div>
    );
}

const TABS = [
    { key: 'basic', label: 'Exam Information' },
    { key: 'questions', label: 'Choose Questions' },
    { key: 'instruction', label: 'Instructions' },
];

export default function CreateTest() {
    const navigate = useNavigate ? useNavigate() : null;
    const { userData } = useSelector((state) => state.auth);
    const [isLoading, setIsLoading] = useState(false);
    const [pageLoading, setPageLoading] = useState(true);

    const [institutes, setInstitutes] = useState([]);
    const [institutesSecondList, setInstitutesSecondList] = useState([]);
    const [subscriptionsList, setSubscriptionsList] = useState([]);
    const [examTypeWeightages, setExamTypeWeightages] = useState([]);
    const [globalLevel1Options, setGlobalLevel1Options] = useState([]);

    const [activeTab, setActiveTab] = useState('basic');
    const [formErrors, setFormErrors] = useState({});
    const [tabErrors, setTabErrors] = useState([]);

    // SHUFFLE RULE STATE
    const [shuffleType, setShuffleType] = useState('No shuffle');

    // ── PROCTORING STATE — default false ─────────────────────────────────────
    const [isProctoringEnabled, setIsProctoringEnabled] = useState(false);

    // ── RULE-BASED EXAM STATE — default false ────────────────────────────────
    const [isRuleBased, setIsRuleBased] = useState(false);
    const [ruleSetList, setRuleSetList] = useState([]);
    const [ruleSetLoading, setRuleSetLoading] = useState(false);
    const [ruleSetPage, setRuleSetPage] = useState(1);
    const [ruleSetPagination, setRuleSetPagination] = useState({
        current_page: 1,
        per_page: 10,
        total_items: 0,
        total_pages: 1,
        has_next_page: false,
        has_previous_page: false,
    });

    const sectionTypes = [
        { id: 'coding', label: 'Coding', value: 'coding' },
        { id: 'non-coding', label: 'Non-Coding', value: 'non-coding' },
        { id: 'psycometric', label: 'Psychometric Questions', value: 'psycometric' },
    ];

    const getSectionTemplate = () => ({
        id: uuidv4(),
        section_name: '',
        section_type: '',
        level1: '',
        level1Options: [],
        level2: '',
        level2Options: [],
        level1Loading: false,
        level2Loading: false,
        total_question_no: '',
        total_marks: '',
        duration: '',
        question_selection_rule: 'manual',
        selectedTypes: [],
        total_marks_auto: '',
        questions: [],
        easy_question_no: 0,
        medium_question_no: 0,
        hard_question_no: 0,
        complexity: null,
        question_type: null,
        // UI-only: difficulty counts for whatever is currently selected in this
        // section (manual / coding). Never sent to the API — see
        // generatePayload(), which strips this key before building the payload.
        difficultyBreakdown: {},
    });

    // ── Rule-based single section template ───────────────────────────────────
    // Same shape as getSectionTemplate() so downstream code (payload builder,
    // question bank builder) does not need to branch on shape — only on
    // isRuleBased flag / question_selection_rule value.
    const getRuleBasedSectionTemplate = () => ({
        id: uuidv4(),
        section_name: 'Aptitude (Rule Based)',
        section_type: 'non-coding',
        level1: null,
        level1Options: [],
        level2: null,
        level2Options: [],
        level1Loading: false,
        level2Loading: false,
        total_question_no: '',
        total_marks: '',
        duration: '',
        question_selection_rule: 'rule_based',
        selectedTypes: [],
        total_marks_auto: '',
        questions: [],
        easy_question_no: 0,
        medium_question_no: 0,
        hard_question_no: 0,
        complexity: null,
        question_type: null,
        difficultyBreakdown: {},
        rule_set_uuid: null,
        selectedRuleSet: null,
    });

    const [formData, setFormData] = useState({
        assessmentType: '',
        question_selection_rule: 'manual',
        sections: [getSectionTemplate()],
        institute_id: '',
        test_name: '',
        test_creater_id: userData?.user_id,
        start_date: '',
        end_date: '',
        question_bank_id: '',
        result_display_type: 'No result',
        questions: [],
        assessment_information: '',
        subscription_id: '',
        is_mock_test: false,
        exam_type_weightage_id: null,
    });

    const [showPopup, setShowPopup] = useState(false);
    const [popupData, setPopupData] = useState({ institute_id: null, levels: [], totalQuestions: 0, totalMarks: 0 });
    const [showAutoSelectionSection, setShowAutoSelectionSection] = useState([]);
    const [challengeQuestionsShow, setChallengeQuestionsShow] = useState(false);
    const [challengePopupSectionId, setChallengePopupSectionId] = useState(null);
    const [psycometricQuestionPopupOpen, setPsycometricQuestionPopupOpen] = useState(false);
    const [psycometricPopupSectionId, setPsycometricPopupSectionId] = useState(null);

    // ── Data loading ────────────────────────────────────────────────────────────
    useEffect(() => {
        (async function loadAll() {
            try {
                const inst = await fetchInstitutes();
                const formatted = inst.data?.rows?.map((i) => ({ id: i.child_institute_id, name: i.name })) || [];
                const globalOption = { id: 0, name: 'Global' };
                setInstitutes([globalOption, ...formatted]);
                setInstitutesSecondList(inst.data?.rows || []);
            } catch (err) {
                toast.error('Failed to fetch institutes.');
            }

            try {
                const token = localStorage.getItem('access_token');
                const resp = await fetch(`${VITE_BASE_URL}/child-institutes/all-levels`, {
                    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
                });
                const data = await resp.json();
                if (resp.ok && Array.isArray(data.data?.tree)) {
                    const mapped = data.data.tree.map((n) => ({ id: n.id, label: n.name, value: n.id }));
                    setGlobalLevel1Options(mapped);
                    setFormData((prev) => ({
                        ...prev,
                        sections: prev.sections.map((s) => ({ ...s, level1Options: mapped })),
                    }));
                } else {
                    setGlobalLevel1Options([]);
                }
            } catch (err) {
                toast.error('Failed to fetch levels');
            }

            try {
                const subs = await getAllSubscriptions();
                setSubscriptionsList((subs.data || []).map((s) => ({ id: s.id, name: s.name })));
            } catch (err) {
                toast.error('Failed to fetch subscriptions');
            }

            try {
                const weightageResp = await getExamTypeWeightages();
                const rows = Array.isArray(weightageResp?.data) ? weightageResp.data : [];
                const formattedWeightages = rows.map((row) => ({
                    id: row.id,
                    value: row.id,
                    label: `${row.exam_type_label || 'Untitled'}${row.weightage !== undefined && row.weightage !== null ? ` (${row.weightage})` : ''}`,
                    name: `${row.exam_type || 'Untitled'}${row.weightage !== undefined && row.weightage !== null ? ` (${row.weightage})` : ''}`,
                    exam_type: row.exam_type,
                    weightage: row.weightage,
                }));
                setExamTypeWeightages([{ id: null, value: null, label: 'No Weightage', name: 'No Weightage', exam_type: null, weightage: null }, ...formattedWeightages]);
            } catch (err) {
                toast.error('Failed to fetch exam type weightages');
                setExamTypeWeightages([{ id: null, value: null, label: 'No Weightage', name: 'No Weightage', exam_type: null, weightage: null }]);
            }

            setPageLoading(false);
        })();
    }, []);

    // ── Rule set list loading (only when rule-based is on & questions tab active) ─
    useEffect(() => {
        if (!isRuleBased) return;
        (async function loadRuleSets() {
            setRuleSetLoading(true);
            try {
                const resp = await fetchRuleSetList({ page: ruleSetPage, institute_id: formData.institute_id || undefined });
                const rows = Array.isArray(resp?.data) ? resp.data : [];
                setRuleSetList(rows);
                if (resp?.pagination) {
                    setRuleSetPagination(resp.pagination);
                }
            } catch (err) {
                toast.error('Failed to fetch question selection rule sets.');
                setRuleSetList([]);
            } finally {
                setRuleSetLoading(false);
            }
        })();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isRuleBased, ruleSetPage]);

    // ── Validation ──────────────────────────────────────────────────────────────
    const validateBasicTab = () => {
        const errors = [];
        if (!formData.institute_id) errors.push('Institute is required.');
        if (!formData.test_name?.trim()) errors.push('Assessment name is required.');
        if (!formData.start_date) errors.push('Start date & time is required.');
        if (!formData.end_date) errors.push('End date & time is required.');
        if (formData.start_date && formData.end_date && formData.start_date >= formData.end_date)
            errors.push('End date must be after start date.');
        return errors;
    };

    const isBasicComplete = () => validateBasicTab().length === 0;

    const handleTabClick = (tabKey) => {
        if (tabKey === 'basic') { setActiveTab('basic'); setTabErrors([]); return; }
        const errs = validateBasicTab();
        if (errs.length > 0) { setTabErrors(errs); setActiveTab('basic'); return; }
        setTabErrors([]);
        setActiveTab(tabKey);
    };

    const handleNextFromBasic = () => {
        const errs = validateBasicTab();
        if (errs.length > 0) { setTabErrors(errs); return; }
        setTabErrors([]);
        setActiveTab('questions');
    };

    const handleNextFromQuestions = () => {
        if (isRuleBased) {
            for (let index = 0; index < formData.sections.length; index += 1) {
                const section = formData.sections[index];

                if (!String(section?.section_name || '').trim()) {
                    toast.error(`Please enter a name for rule-based section ${index + 1}.`);
                    return;
                }

                if (String(section?.section_type || '').trim().toLowerCase() !== 'non-coding') {
                    toast.error(`Rule-based section ${index + 1} must be non-coding.`);
                    return;
                }

                if (!section?.rule_set_uuid) {
                    toast.error(`Please select a question selection rule set for section ${index + 1}.`);
                    return;
                }

                if (!section?.duration || Number(section.duration) <= 0) {
                    toast.error(`Please provide a valid duration for rule-based section ${index + 1}.`);
                    return;
                }
            }
        }

        setActiveTab('instruction');
    };

    // ── Form helpers ────────────────────────────────────────────────────────────
    const updateSectionById = (sectionId, updater) => {
        setFormData((prev) => ({
            ...prev,
            sections: prev.sections.map((sec) => (sec.id === sectionId ? updater(sec) : sec)),
        }));
    };

    const addNewSection = () => {
        const newSection = { ...getSectionTemplate(), level1Options: globalLevel1Options };
        setFormData((prev) => ({ ...prev, sections: [...prev.sections, newSection] }));
    };

    const addNewRuleBasedSection = () => {
        setFormData((prev) => ({
            ...prev,
            sections: [
                ...prev.sections,
                {
                    ...getRuleBasedSectionTemplate(),
                    section_name: `Rule Based Section ${prev.sections.length + 1}`,
                },
            ],
        }));
    };

    const removeSection = (sectionId) => {
        if (formData.sections.length <= 1) { toast.error('At least one section is required.'); return; }
        setFormData((prev) => ({ ...prev, sections: prev.sections.filter((s) => s.id !== sectionId) }));
    };

    const getMockWeightageOption = () => {
        return examTypeWeightages.find(
            (item) => String(item.exam_type || '').trim().toLowerCase() === 'mock_test'
        );
    };

    const getDefaultExamTypeWeightage = () => {
        const currentId = formData.exam_type_weightage_id;
        const found = examTypeWeightages.find((item) => {
            if (currentId === null || currentId === undefined || currentId === '') {
                return item.id === null || item.value === null;
            }
            return String(item.id) === String(currentId) || String(item.value) === String(currentId);
        });

        return found ? { value: found.value, id: found.id, label: found.label || found.name } : null;
    };

    const handleMockToggle = () => {
        setFormData((prev) => {
            const nextMockValue = !prev.is_mock_test;

            if (nextMockValue) {
                const mockOption = getMockWeightageOption();

                if (!mockOption) {
                    toast.error('Mock test weightage option was not found. Please add mock_test in exam type weightages.');
                    return prev;
                }

                return {
                    ...prev,
                    is_mock_test: true,
                    exam_type_weightage_id: mockOption.id ?? mockOption.value ?? null,
                };
            }

            return {
                ...prev,
                is_mock_test: false,
                exam_type_weightage_id: null,
            };
        });
    };

    const handleExamTypeWeightageSelect = (selected) => {
        const selectedId = selected?.value ?? selected?.id ?? selected ?? null;

        const normalizedId =
            selectedId === undefined || selectedId === null || selectedId === ''
                ? null
                : Number(selectedId);

        const selectedOption = examTypeWeightages.find((item) => {
            if (normalizedId === null) return item.id === null || item.value === null;
            return String(item.id) === String(normalizedId) || String(item.value) === String(normalizedId);
        });

        const isMockSelected =
            String(selectedOption?.exam_type || '').trim().toLowerCase() === 'mock_test';

        setFormData((prev) => ({
            ...prev,
            exam_type_weightage_id: normalizedId,
            is_mock_test: isMockSelected,
        }));
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((prev) => ({ ...prev, [name]: value }));
    };

    const handleSectionChange = (sectionId, key, value) => {
        updateSectionById(sectionId, (sec) => ({ ...sec, [key]: value }));
    };

    const handleLevel1Select = async (sectionId, selected) => {
        const levelId = selected?.value ?? selected ?? '';
        updateSectionById(sectionId, (sec) => ({
            ...sec, level1: levelId, level2: '', level2Options: [], level1Loading: true,
        }));
        try {
            const token = localStorage.getItem('access_token');
            const response = await fetch(`${VITE_BASE_URL}/child-institutes/get-level?level_id=${levelId}`, {
                method: 'GET',
                headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
            });
            const data = await response.json();
            const formatted = data?.data?.[0]?.sublevels?.map((l) => ({ id: l.id, label: l.name, value: l.id })) || [];
            updateSectionById(sectionId, (sec) => ({ ...sec, level2Options: formatted, level1Loading: false }));
        } catch (err) {
            toast.error('Failed to fetch level details');
            updateSectionById(sectionId, (sec) => ({ ...sec, level1Loading: false }));
        }
    };

    const handleLevel2Select = (sectionId, selected) => {
        const levelId = selected?.value ?? selected ?? '';
        updateSectionById(sectionId, (sec) => ({ ...sec, level2: levelId }));
    };

    const handleChooseQuestion = (sectionId) => {
        const payload = generatePayload();
        const sectionIndex = payload.sections.findIndex((s) => s.id === sectionId);
        setPopupData({ ...payload, sectionIndex, questions: payload.sections?.[sectionIndex]?.questions || [] });
        const rule = payload.sections[sectionIndex].question_selection_rule;
        if (rule === 'manual') {
            setShowAutoSelectionSection((prev) => prev.filter((i) => i !== sectionId));
            setShowPopup(true);
        } else {
            setShowAutoSelectionSection((prev) => (prev.includes(sectionId) ? prev : [...prev, sectionId]));
            setShowPopup(false);
        }
    };

    const handelClose = (result, type) => {
        console.log("jkl");
        setShowPopup(false);
        setChallengeQuestionsShow(false);
        setPsycometricQuestionPopupOpen(false);
        if (!result) return;

        if (type !== 'psycometric') {
            const sectionId = type === 'coding' ? result.sectionIndex : formData.sections[result.sectionIndex]?.id;
            if (!sectionId) return;
            updateSectionById(sectionId, (sec) => ({
                ...sec,
                questions: result.questions,
                total_marks: result.marks,
                total_question_no: result.total_questions,
                // UI-only difficulty counts, captured by QuestionPopup /
                // CodingChallengesPopup when the popup is closed. Stripped
                // out of the payload in generatePayload() — never sent to
                // the API.
                difficultyBreakdown: result.difficulty_breakdown || {},
            }));
        } else {
            console.log("result is ", result);
            const sectionId = result.sectionIndex;
            updateSectionById(sectionId, (sec) => ({
                ...sec,
                questions: result.questions,
                total_marks: result.questions.length * 5,
                total_question_no: result.questions.length,
            }));
        }
    };

    // ── Rule-based: toggle handler ────────────────────────────────────────────
    // Switching modes resets the sections array to the appropriate single
    // template so previously configured manual/automatic/upload sections
    // (or a rule-based section) never leak into the other mode's payload.
    const handleRuleBasedToggle = () => {
        setIsRuleBased((prev) => {
            const next = !prev;

            setRuleSetPage(1);

            if (next) {
                setFormData((f) => ({
                    ...f,
                    question_selection_rule: 'rule_based',
                    sections: [getRuleBasedSectionTemplate()],
                }));
            } else {
                setFormData((f) => ({
                    ...f,
                    question_selection_rule: 'manual',
                    sections: [{ ...getSectionTemplate(), level1Options: globalLevel1Options }],
                }));
            }

            return next;
        });
    };

    // ── Rule-based: select a rule set row ─────────────────────────────────────
    // Assumes each question in the DB is worth 1 mark: needed questions per
    // rule row == total marks contribution of that row. Total exam marks ==
    // sum of question_count across every rule row in the selected set.
    const handleSelectRuleSet = (sectionId, ruleSet) => {
        const totalQuestionsNeeded =
            ruleSet.total_questions_to_select ??
            ruleSet.total_question_count ??
            (Array.isArray(ruleSet.rules)
                ? ruleSet.rules.reduce((sum, r) => sum + Number(r.question_count || 0), 0)
                : 0);

        const totalMarks = totalQuestionsNeeded;

        updateSectionById(sectionId, (sec) => ({
            ...sec,
            section_type: 'non-coding',
            level1: null,
            level2: null,
            level1Options: [],
            level2Options: [],
            question_selection_rule: 'rule_based',
            rule_set_uuid: ruleSet.set_uuid,
            selectedRuleSet: ruleSet,
            total_question_no: totalQuestionsNeeded,
            total_marks: totalMarks,
            questions: [],
        }));
    };

    const generatePayload = () => ({
        institute_id: formData.institute_id || '',
        assessmentType: formData.sections.length > 1 ? 'multiple' : 'single',
        test_name: formData.test_name || '',
        question_bank_id: formData.question_bank_id || '',
        question_selection_rule: formData.question_selection_rule || '',
        result_display_type: formData.result_display_type || '',
        start_date: formData.start_date || '',
        end_date: formData.end_date || '',
        test_creater_id: formData.test_creater_id || '',
        assessment_information: formData.assessment_information || '',
        questions: formData.questions || [],
        sections: formData.sections.map(
            ({ level1Options, level2Options, level1Loading, level2Loading, difficultyBreakdown, selectedRuleSet, ...section }) => section
        ),
        subscription_id: formData.subscription_id || '',
        is_mock_test: formData.is_mock_test || false,
        exam_type_weightage_id:
            formData.exam_type_weightage_id === undefined ||
                formData.exam_type_weightage_id === null ||
                formData.exam_type_weightage_id === ''
                ? null
                : Number(formData.exam_type_weightage_id),
    });

    const handleAutomaticQuestionData = (sectionId, data) => {
        updateSectionById(sectionId, (sec) => ({ ...sec, ...data }));
    };

    function handleChallengeQuestionsShow(sectionId) {
        setChallengePopupSectionId(sectionId);
        setChallengeQuestionsShow(true);
    }

    function handlePsycometricQuestionsShow(sectionId) {
        setPsycometricPopupSectionId(sectionId);
        setPsycometricQuestionPopupOpen(true);
    }

    function getDefaultSectionType(value) {
        if (!value) return null;
        const found = sectionTypes.find((s) => s.value === value || s.id === value);
        return found ? { value: found.id, label: found.label } : null;
    }

    function checkSelectedInstitutePersonalSubOrNot() {
        const targetInstitute = institutesSecondList.find(
            (i) => i.child_institute_id === parseInt(formData.institute_id)
        );
        return !!targetInstitute?.is_personal_subscription;
    }

    // ── Submit ──────────────────────────────────────────────────────────────────
    const handleSubmit = async (e) => {
        e.preventDefault();

        // ── Rule-based path: skip question bank creation entirely, go straight
        // to createAssessment with the rule set UUID. No test_question_bank row
        // gets created for rule-based exams.
        if (isRuleBased) {
            for (let index = 0; index < formData.sections.length; index += 1) {
                const section = formData.sections[index];

                if (!String(section?.section_name || '').trim()) {
                    toast.error(`Please enter a name for rule-based section ${index + 1}.`);
                    setActiveTab('questions');
                    return;
                }

                if (String(section?.section_type || '').trim().toLowerCase() !== 'non-coding') {
                    toast.error(`Rule-based section ${index + 1} must be non-coding.`);
                    setActiveTab('questions');
                    return;
                }

                if (!section?.rule_set_uuid) {
                    toast.error(`Please select a question selection rule set for section ${index + 1}.`);
                    setActiveTab('questions');
                    return;
                }

                if (!section?.duration || Number(section.duration) <= 0) {
                    toast.error(`Please provide a valid duration for rule-based section ${index + 1}.`);
                    setActiveTab('questions');
                    return;
                }
            }

            await testCreateApiCall(null);
            return;
        }

        const payload = generatePayload();
        console.log("Generated payload for submission: ", payload.sections[0].questions);

        const questionBankPayload = {
            institute_id: payload.institute_id,
            section: payload.sections.map((section) => ({
                uuid: uuidv4(),
                level1: section.level1,
                level2: section.level2,
                level3: null,
                level4: null,
                section_name: section.section_name,
                marks: section.question_selection_rule === 'automatic'
                    ? parseInt(section.total_marks_auto || 0)
                    : parseInt(section.total_marks || 0),
                duration: section.duration,
                questions: section.questions,
                selection_type: section.question_selection_rule,
                question_type: section.question_selection_rule === 'automatic' ? section.question_type : null,
                easy_question_no: section.question_selection_rule === 'automatic' ? section.easy_question_no || 0 : null,
                hard_question_no: section.question_selection_rule === 'automatic' ? section.hard_question_no || 0 : null,
                question_no: section.question_selection_rule === 'automatic'
                    ? Number(section.easy_question_no || 0) + Number(section.medium_question_no || 0) + Number(section.hard_question_no || 0)
                    : section.total_question_no,
                medium_question_no: section.question_selection_rule === 'automatic' ? section.medium_question_no || 0 : null,
                complexity: section.question_selection_rule === 'automatic' ? section.complexity : null,
                section_type: section.section_type,
            })),
        };

        try {
            setIsLoading(true);
            console.log(questionBankPayload);
            const response = await createAssessmentQuestionsBank(questionBankPayload);
            if (response.success) {
                await testCreateApiCall(response.data.question_bank_id);
            } else {
                const warningMessages = response.warnings?.length ? response.warnings.join(' | ') : 'Something went wrong';
                toast.error(`Warning(s): ${warningMessages}`);
            }
        } catch (error) {
            if (error.response) {
                toast.error(error.response?.data?.message || 'Server error. Please try again later.');
            } else if (error.request) {
                toast.error('Network error. Please check your connection and try again.');
            } else {
                toast.error(error?.message || 'Something went wrong');
            }
        } finally {
            setIsLoading(false);
        }
    };

    // ── is_proctoring_enabled sent ONLY here, in the createAssessment call ──────
    // Rule-based fields (is_rule_based, question_selection_rule_uuid) are also
    // sent only here — question_bank_id is omitted/null in the rule-based case
    // since no test_question_bank row is created.
    const testCreateApiCall = async (questionBankId) => {
        try {
            setIsLoading(true);
            const payload = generatePayload();

            const requestBody = {
                institute_id: parseInt(payload.institute_id),
                test_name: payload.test_name,
                test_creater_id: userData.user_id,
                start_date: payload.start_date,
                end_date: payload.end_date,
                result_rule: payload.result_display_type,
                shuffle_rule: shuffleType,
                assessment_information: payload.assessment_information,
                assessmentType: payload.assessmentType,
                subscription_id: payload.subscription_id,
                is_mock_test: payload.is_mock_test,
                exam_type_weightage_id: payload.exam_type_weightage_id,
                is_proctoring_enabled: isProctoringEnabled,  // ← added only here

                // ── Rule-based fields ──
                is_rule_based: isRuleBased,
                question_selection_rule_uuid:
                    isRuleBased && formData.sections.length === 1
                        ? (formData.sections[0]?.rule_set_uuid || null)
                        : null,
            };

            if (isRuleBased) {
                requestBody.question_bank_id = null;

                // FIX: per-section duration (plus total_marks / total_question_no)
                // is now included so the backend can read section.duration for
                // each rule-based section instead of receiving 0 / undefined.
                requestBody.sections = formData.sections.map((section, index) => ({
                    section_no: index + 1,
                    section_name: String(section.section_name || `Section ${index + 1}`).trim(),
                    section_type: 'non-coding',
                    rule_set_uuid: section.rule_set_uuid,
                    duration: Number(section.duration || 0),
                    total_marks: Number(section.total_marks || 0),
                    total_question_no: Number(section.total_question_no || 0),
                }));

                requestBody.duration = formData.sections.reduce(
                    (sum, section) => sum + Number(section.duration || 0),
                    0
                );

                requestBody.total_marks = formData.sections.reduce(
                    (sum, section) => sum + Number(section.total_marks || 0),
                    0
                );

                requestBody.total_question_no = formData.sections.reduce(
                    (sum, section) => sum + Number(section.total_question_no || 0),
                    0
                );
            } else {
                requestBody.question_bank_id = questionBankId;
            }

            const response = await createAssessment(requestBody);
            if (response.success) {
                toast.success('Assessment created successfully!');
                setTimeout(() => navigate('/admin/all-tests'), 500);
            } else {
                toast.error(response.message || 'Something went wrong while creating the assessment.');
            }
        } catch (error) {
            toast.error(error.message || 'An error occurred while creating the assessment. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => { }, [challengePopupSectionId]);

    const tabIndex = TABS.findIndex((t) => t.key === activeTab);
    const progressPct = Math.round(((tabIndex + 1) / TABS.length) * 100);

    // ── Loading state ───────────────────────────────────────────────────────────
    if (pageLoading) {
        return (
            <RootLayout title="Create Assessment">
                <div className="w-full min-h-[30vh] flex justify-center items-center">
                    <Spinner />
                </div>
            </RootLayout>
        );
    }

    // ── Render ──────────────────────────────────────────────────────────────────
    return (
        <RootLayout title="Create Assessment">
            <StyleInject />
            <div className="ct-root" style={{ padding: '24px' }}>

                {/* ── Popups (completely untouched) ── */}
                {challengeQuestionsShow && (
                    <CodingChallengesPopup
                        onClose={handelClose}
                        sectionIndex={challengePopupSectionId}
                        popUpData={popupData}
                        selectedQuestionsList={formData.sections.find((s) => s.id === challengePopupSectionId)?.questions || []}
                    />
                )}
                {psycometricQuestionPopupOpen && (
                    <PsycometricQuestionPopup
                        onClose={handelClose}
                        sectionIndex={psycometricPopupSectionId}
                        popUpData={popupData}
                        selectedQuestionsList={formData.sections.find((s) => s.id === psycometricPopupSectionId)?.questions || []}
                        institute_id={formData.institute_id}
                    />
                )}

                {/* ── Header ── */}
                <div className="ct-header">
                    <button className="ct-back-btn" type="button" onClick={() => navigate && navigate(-1)}>
                        <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                            <path d="M9 2L4 7L9 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        Back
                    </button>

                    {/* Step tabs */}
                    <div className="ct-steps">
                        {TABS.map((tab, i) => {
                            const isActive = activeTab === tab.key;
                            const isDone = tabIndex > i;
                            const isLocked = i > 0 && !isBasicComplete();
                            return (
                                <React.Fragment key={tab.key}>
                                    {i > 0 && <div className="ct-step-divider" />}
                                    <button
                                        type="button"
                                        className={[
                                            'ct-step',
                                            isActive ? 'ct-step--active' : '',
                                            isDone ? 'ct-step--done' : '',
                                            isLocked ? 'ct-step--locked' : '',
                                        ].join(' ')}
                                        onClick={() => handleTabClick(tab.key)}
                                        title={isLocked ? 'Complete Exam Information first' : ''}
                                    >
                                        <span className="ct-step-num">
                                            {isDone ? (
                                                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                                    <path d="M2 6L5 9L10 3" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                                </svg>
                                            ) : i + 1}
                                        </span>
                                        {tab.label}
                                        {isLocked && (
                                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ opacity: 0.6 }}>
                                                <rect x="2" y="5" width="8" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.4" />
                                                <path d="M4 5V3.5a2 2 0 114 0V5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                                            </svg>
                                        )}
                                    </button>
                                </React.Fragment>
                            );
                        })}
                    </div>

                    <div style={{ width: 80 }} />
                </div>

                {/* Progress bar */}
                <div className="ct-progress-bar-wrap">
                    <div className="ct-progress-bar" style={{ width: `${progressPct}%` }} />
                </div>

                {/* Validation error box */}
                {tabErrors.length > 0 && (
                    <div className="ct-val-box">
                        <div className="ct-val-box-title">&#9888; Please fix the following before continuing:</div>
                        <ul>{tabErrors.map((e, i) => <li key={i}>{e}</li>)}</ul>
                    </div>
                )}

                {/* ════════════════════════════════════════════════════
            TAB 1 — EXAM INFORMATION
        ════════════════════════════════════════════════════ */}
                {activeTab === 'basic' && (
                    <form onSubmit={(e) => { e.preventDefault(); handleNextFromBasic(); }}>
                        <div className="ct-card">
                            <h2 className="ct-section-heading">Exam Information</h2>
                            <p className="ct-section-sub">Fill in the core details about this assessment before adding questions.</p>

                            <div className="ct-grid-2">
                                <div>
                                    <MultiSelectDropdown
                                        label="Select Institute"
                                        options={institutes}
                                        value={formData.institute_id ? [Number(formData.institute_id)] : []}
                                        onChange={(value) => {
                                            console.log("value is ", value);
                                            const selectedId = value[0]?.toString();
                                            setFormData((prev) => ({ ...prev, institute_id: selectedId }));
                                            setTabErrors([]);
                                        }}
                                        multiple={false}
                                    />
                                    {formErrors.institute_id && <p className="ct-field-error">&#9888; {formErrors.institute_id}</p>}
                                </div>

                                <div>
                                    <InputField
                                        label="Assessment Name"
                                        name="test_name"
                                        placeholder="Enter Assessment name"
                                        value={formData.test_name}
                                        onChange={(e) => { handleChange(e); setTabErrors([]); }}
                                    />
                                    {formErrors.test_name && <p className="ct-field-error">&#9888; {formErrors.test_name}</p>}
                                </div>

                                <div>
                                    <InputField
                                        label="Start Date & Time"
                                        name="start_date"
                                        type="datetime-local"
                                        value={formData.start_date}
                                        onChange={(e) => { handleChange(e); setTabErrors([]); }}
                                    />
                                    {formErrors.start_date && <p className="ct-field-error">&#9888; {formErrors.start_date}</p>}
                                </div>

                                <div>
                                    <InputField
                                        label="End Date & Time"
                                        name="end_date"
                                        type="datetime-local"
                                        value={formData.end_date}
                                        onChange={(e) => { handleChange(e); setTabErrors([]); }}
                                    />
                                    {formErrors.end_date && <p className="ct-field-error">&#9888; {formErrors.end_date}</p>}
                                </div>
                            </div>

                            <div style={{ marginTop: 20 }}>
                                <CustomSelect
                                    label="Exam Type / Weightage"
                                    data={examTypeWeightages}
                                    config={{ key: 'value', label: 'label' }}
                                    defaultValue={getDefaultExamTypeWeightage()}
                                    onSelect={handleExamTypeWeightageSelect}
                                />
                                <p style={{ marginTop: 6, fontSize: 12, color: 'var(--ink-ghost)' }}>
                                    Select "No Weightage" to send null. Selecting mock_test automatically marks this as a mock test.
                                </p>
                            </div>

                            {/* ── Toggle row: Mock Test + Proctoring + Rule Based side by side ── */}
                            <div style={{ marginTop: 20, display: 'flex', flexWrap: 'wrap', gap: 12 }}>

                                {/* Mock Test toggle — completely unchanged */}
                                <div
                                    className={`ct-toggle-row${formData.is_mock_test ? ' ct-toggle-row--active' : ''}`}
                                    onClick={handleMockToggle}
                                >
                                    <Toggle
                                        checked={formData.is_mock_test}
                                        onChange={handleMockToggle}
                                    />
                                    <span className="ct-toggle-label">Mark as Mock Test</span>
                                </div>

                                {/* Proctoring toggle — unchanged, default off */}
                                <div
                                    className={`ct-toggle-row${isProctoringEnabled ? ' ct-toggle-row--active' : ''}`}
                                    onClick={() => setIsProctoringEnabled((prev) => !prev)}
                                >
                                    <Toggle
                                        checked={isProctoringEnabled}
                                        onChange={() => setIsProctoringEnabled((prev) => !prev)}
                                    />
                                    <span className="ct-toggle-label">Proctoring Enabled</span>
                                </div>

                                {/* Rule Based toggle — NEW, default off */}
                                <div
                                    className={`ct-toggle-row${isRuleBased ? ' ct-toggle-row--active' : ''}`}
                                    onClick={handleRuleBasedToggle}
                                >
                                    <Toggle
                                        checked={isRuleBased}
                                        onChange={handleRuleBasedToggle}
                                    />
                                    <span className="ct-toggle-label">Rule Based Question Selection</span>
                                </div>

                            </div>

                            {isRuleBased && (
                                <p style={{ marginTop: 10, fontSize: 12, color: 'var(--ink-ghost)' }}>
                                    Rule-based exams can contain multiple non-coding sections. Choose a separate rule set for each section on the next step. Manual question and level selection are disabled for these sections.
                                </p>
                            )}

                            {checkSelectedInstitutePersonalSubOrNot() && (
                                <div style={{ marginTop: 20 }}>
                                    <MultiSelectDropdown
                                        label="Select Subscription Type"
                                        options={subscriptionsList}
                                        value={formData.subscription_id}
                                        onChange={(value) => {
                                            const selectedId = value[0]?.toString();
                                            setFormData((prev) => ({ ...prev, subscription_id: selectedId }));
                                        }}
                                        multiple={false}
                                    />
                                </div>
                            )}

                            <div className="ct-divider" />

                            {/* Result display */}
                            <div>
                                <span className="ct-radio-group-label">Result Display Option</span>
                                <div className="ct-radio-pills">
                                    {[
                                        { value: 'No result', label: 'No Result' },
                                        { value: 'Result immediately after exam submission', label: 'Automatic' },
                                        { value: 'Result immediately after exam completion', label: 'Manual' },
                                    ].map((opt) => (
                                        <RadioPill
                                            key={opt.value}
                                            label={opt.label}
                                            name="result_display_type"
                                            value={opt.value}
                                            checked={formData.result_display_type === opt.value}
                                            onChange={handleChange}
                                        />
                                    ))}
                                </div>
                            </div>

                            {/* Shuffle type */}
                            <div style={{ marginTop: 22 }}>
                                <span className="ct-radio-group-label">Shuffle Type</span>
                                <div className="ct-radio-pills">
                                    {[
                                        { value: 'No shuffle', label: 'No Shuffle' },
                                        { value: 'Shuffle when students will attempt the exam', label: 'Shuffle on Attempt' },
                                    ].map((opt) => (
                                        <RadioPill
                                            key={opt.value}
                                            label={opt.label}
                                            name="shuffle_type"
                                            value={opt.value}
                                            checked={shuffleType === opt.value}
                                            onChange={() => setShuffleType(opt.value)}
                                        />
                                    ))}
                                </div>
                            </div>

                            <div className="ct-footer-actions">
                                <button type="submit" className="ct-primary-btn">
                                    Continue to Questions
                                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                        <path d="M3 8H13M9 4L13 8L9 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </form>
                )}

                {/* ════════════════════════════════════════════════════
            TAB 2 — CHOOSE QUESTIONS
        ════════════════════════════════════════════════════ */}
                {activeTab === 'questions' && (
                    <div>
                        <div className="ct-card" style={{ padding: '20px 32px 16px' }}>
                            <h2 className="ct-section-heading">Choose Questions</h2>
                            <p className="ct-section-sub">
                                {isRuleBased
                                    ? 'Create one or more non-coding sections and select a separate question selection rule set for each section.'
                                    : 'Configure each section — add question types, levels, and select questions.'}
                            </p>
                        </div>

                        {/* ══════════════ RULE-BASED FLOW ══════════════ */}
                        {isRuleBased ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 16 }}>
                                {formData.sections.map((section, idx) => {
                                    const selectedRuleSet = section.selectedRuleSet || null;

                                    return (
                                        <div key={section.id} className="ct-section-block">
                                            <div className="ct-section-block-header">
                                                <span className="ct-section-badge">
                                                    <span className="ct-section-badge-num">{idx + 1}</span>
                                                    {section.section_name || `Rule Based Section ${idx + 1}`}
                                                </span>
                                                <button
                                                    className="ct-remove-btn"
                                                    type="button"
                                                    onClick={() => removeSection(section.id)}
                                                    disabled={formData.sections.length <= 1}
                                                    style={formData.sections.length <= 1 ? { opacity: 0.45, cursor: 'not-allowed' } : undefined}
                                                >
                                                    <FaTrash size={12} /> Remove
                                                </button>
                                            </div>

                                            <div className="ct-grid-2" style={{ marginBottom: 16 }}>
                                                <div>
                                                    <InputField
                                                        label="Section Name"
                                                        name={`rule_section_name_${section.id}`}
                                                        value={section.section_name}
                                                        placeholder={`Section ${idx + 1}`}
                                                        onChange={(e) => handleSectionChange(section.id, 'section_name', e.target.value)}
                                                    />
                                                </div>
                                                <div>
                                                    <span className="ct-radio-group-label" style={{ marginBottom: 8 }}>Section Type</span>
                                                    <div className="ct-choose-hint" style={{ width: '100%', justifyContent: 'flex-start' }}>
                                                        Non-Coding
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="ct-stat-row">
                                                <div className="ct-stat-chip">
                                                    <span className="ct-stat-chip-label">Questions Required</span>
                                                    <span className="ct-stat-chip-value">
                                                        {selectedRuleSet
                                                            ? (selectedRuleSet.total_questions_to_select ??
                                                                selectedRuleSet.total_question_count ??
                                                                (selectedRuleSet.rules || []).reduce((sum, rule) => sum + Number(rule.question_count || 0), 0))
                                                            : '—'}
                                                    </span>
                                                </div>
                                                <div className="ct-stat-chip">
                                                    <span className="ct-stat-chip-label">Total Marks (1 / question)</span>
                                                    <span className="ct-stat-chip-value">{section.total_marks || '—'}</span>
                                                </div>
                                                <div className="ct-stat-chip" style={{ flex: 1, minWidth: 160 }}>
                                                    <span className="ct-stat-chip-label">Duration (min)</span>
                                                    <input
                                                        type="number"
                                                        min="1"
                                                        className="ct-stat-chip-input"
                                                        value={section.duration || ''}
                                                        placeholder="e.g. 30"
                                                        onChange={(e) => handleSectionChange(section.id, 'duration', e.target.value)}
                                                    />
                                                </div>
                                            </div>

                                            <DifficultyBreakdown
                                                breakdown={computeRuleSetDifficultyBreakdown(selectedRuleSet)}
                                                emptyHint="Select a rule set below to see its difficulty breakdown."
                                            />

                                            <div className="ct-divider" />

                                            {selectedRuleSet && (
                                                <div className="ct-rule-summary-banner">
                                                    <FaCheckCircle color="var(--success)" size={14} />
                                                    <span className="ct-rule-summary-item">
                                                        Selected rule set: <b>{selectedRuleSet.set_name}</b>
                                                    </span>
                                                </div>
                                            )}

                                            <span className="ct-radio-group-label" style={{ marginBottom: 12 }}>
                                                <FaListUl style={{ marginRight: 6, verticalAlign: 'middle' }} />
                                                Available Rule Sets for Section {idx + 1}
                                            </span>

                                            {ruleSetLoading ? (
                                                <div style={{ padding: '24px 0', display: 'flex', justifyContent: 'center' }}><Spinner /></div>
                                            ) : ruleSetList.length === 0 ? (
                                                <div className="ct-choose-hint">No question selection rule sets found for this institute.</div>
                                            ) : (
                                                <div className="ct-rule-list">
                                                    {ruleSetList.map((ruleSet) => (
                                                        <RuleSetRow
                                                            key={`${section.id}-${ruleSet.set_uuid}`}
                                                            ruleSet={ruleSet}
                                                            isSelected={section.rule_set_uuid === ruleSet.set_uuid}
                                                            onSelect={(selected) => handleSelectRuleSet(section.id, selected)}
                                                        />
                                                    ))}
                                                </div>
                                            )}

                                            {ruleSetPagination.total_pages > 1 && (
                                                <div className="ct-rule-pagination">
                                                    <button
                                                        type="button"
                                                        className="ct-rule-page-btn"
                                                        disabled={!ruleSetPagination.has_previous_page}
                                                        onClick={() => setRuleSetPage((page) => Math.max(1, page - 1))}
                                                    >
                                                        Previous
                                                    </button>
                                                    <span className="ct-rule-page-label">
                                                        Page {ruleSetPagination.current_page} of {ruleSetPagination.total_pages}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        className="ct-rule-page-btn"
                                                        disabled={!ruleSetPagination.has_next_page}
                                                        onClick={() => setRuleSetPage((page) => page + 1)}
                                                    >
                                                        Next
                                                    </button>
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}

                                <button
                                    type="button"
                                    className="ct-add-section-btn"
                                    onClick={addNewRuleBasedSection}
                                >
                                    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                                        <circle cx="9" cy="9" r="8" stroke="currentColor" strokeWidth="1.5" />
                                        <path d="M9 5v8M5 9h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                    </svg>
                                    Add Rule-Based Section
                                </button>
                            </div>
                        ) : (
                            /* ══════════════ EXISTING NON-RULE-BASED FLOW (untouched) ══════════════ */
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, marginTop: 16 }}>
                                {formData.sections.map((section, idx) => (
                                    <div key={section.id} className="ct-section-block">

                                        {/* Section header */}
                                        <div className="ct-section-block-header">
                                            <span className="ct-section-badge">
                                                <span className="ct-section-badge-num">{idx + 1}</span>
                                                {section.section_name || `Section ${idx + 1}`}
                                            </span>
                                            <button className="ct-remove-btn" type="button" onClick={() => removeSection(section.id)}>
                                                <FaTrash size={12} /> Remove
                                            </button>
                                        </div>

                                        {/* Section name */}
                                        <div style={{ marginBottom: 16 }}>
                                            <InputField
                                                label="Section Name"
                                                name={`section_name_${section.id}`}
                                                value={section.section_name}
                                                onChange={(e) => handleSectionChange(section.id, 'section_name', e.target.value)}
                                            />
                                        </div>

                                        {/* Section type + levels */}
                                        <div className="ct-grid-3" style={{ marginBottom: 16 }}>
                                            <div>
                                                <CustomSelect
                                                    label="Please select the section type"
                                                    data={sectionTypes}
                                                    config={{ key: 'id', label: 'label' }}
                                                    onSelect={(val) => handleSectionChange(section.id, 'section_type', val?.value ?? val?.id ?? val)}
                                                    defaultValue={getDefaultSectionType(section.section_type)}
                                                />
                                            </div>
                                            {section.section_type === 'non-coding' && (
                                                <>
                                                    <div>
                                                        <CustomSelect
                                                            label="Level 1"
                                                            data={section.level1Options || globalLevel1Options}
                                                            config={{ key: 'value', label: 'label' }}
                                                            defaultValue={section.level1
                                                                ? { value: section.level1, label: section.level1Options.find((o) => o.value === section.level1)?.label || '' }
                                                                : null}
                                                            onSelect={(val) => handleLevel1Select(section.id, val)}
                                                        />
                                                    </div>
                                                    <div>
                                                        {section.level1Loading ? (
                                                            <div style={{ paddingTop: 24 }}><Spinner /></div>
                                                        ) : (
                                                            section.level2Options.length > 0 && section.level1 && (
                                                                <CustomSelect
                                                                    label="Level 2"
                                                                    data={section.level2Options}
                                                                    config={{ key: 'value', label: 'label' }}
                                                                    defaultValue={section.level2
                                                                        ? { value: section.level2, label: section.level2Options.find((o) => o.value === section.level2)?.label || '' }
                                                                        : null}
                                                                    onSelect={(val) => handleLevel2Select(section.id, val)}
                                                                />
                                                            )
                                                        )}
                                                    </div>
                                                </>
                                            )}
                                        </div>

                                        {/* Stat chips — questions, marks, duration */}
                                        <div className="ct-stat-row">
                                            <div className="ct-stat-chip">
                                                <span className="ct-stat-chip-label">Questions</span>
                                                <span className="ct-stat-chip-value">{section.total_question_no || '—'}</span>
                                            </div>
                                            {section.section_type !== 'psycometric' && (
                                                <div className="ct-stat-chip">
                                                    <span className="ct-stat-chip-label">Total Marks</span>
                                                    <span className="ct-stat-chip-value">{section.total_marks || '—'}</span>
                                                </div>
                                            )}
                                            <div className="ct-stat-chip" style={{ flex: 1, minWidth: 160 }}>
                                                <span className="ct-stat-chip-label">Duration (min)</span>
                                                <input
                                                    type="number"
                                                    className="ct-stat-chip-input"
                                                    value={section.duration}
                                                    placeholder="e.g. 60"
                                                    onChange={(e) => handleSectionChange(section.id, 'duration', e.target.value)}
                                                />
                                            </div>
                                        </div>

                                        {/* Difficulty breakdown — manual selection (QuestionPopup / CodingChallengesPopup)
                                            or automatic selection (easy/medium/hard counts on the section itself).
                                            Not shown for psychometric sections. */}
                                        {(section.section_type === 'coding' || section.section_type === 'non-coding') && (
                                            <DifficultyBreakdown
                                                breakdown={getSectionDifficultyBreakdown(section)}
                                                emptyHint="Choose questions to see the difficulty breakdown for this section."
                                            />
                                        )}

                                        {/* Question selection rule (non-coding only) */}
                                        {section.section_type === 'non-coding' && (
                                            <div style={{ marginTop: 20 }}>
                                                <span className="ct-radio-group-label">Question Selection (Section {idx + 1})</span>
                                                <div className="ct-radio-pills">
                                                    {['manual', 'automatic', 'upload'].map((rule) => (
                                                        <RadioPill
                                                            key={rule}
                                                            label={rule.charAt(0).toUpperCase() + rule.slice(1)}
                                                            name={`question_selection_rule_${section.id}`}
                                                            value={rule}
                                                            checked={section.question_selection_rule === rule}
                                                            onChange={(e) => handleSectionChange(section.id, 'question_selection_rule', e.target.value)}
                                                        />
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {/* Choose questions CTA */}
                                        <div className="ct-choose-area" style={{ marginTop: 20 }}>
                                            {section.section_type === 'coding' ? (
                                                <button className="ct-primary-btn" type="button" onClick={() => handleChallengeQuestionsShow(section.id)}>
                                                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                                        <path d="M5 4l-3 4 3 4M11 4l3 4-3 4M9 2l-2 12" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                                                    </svg>
                                                    Choose Coding Challenges
                                                </button>
                                            ) : section.section_type === 'psycometric' ? (
                                                <button className="ct-primary-btn" type="button" onClick={() => handlePsycometricQuestionsShow(section.id)}>
                                                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                                        <circle cx="8" cy="6" r="3" stroke="white" strokeWidth="1.6" />
                                                        <path d="M2 14c0-3 2.5-5 6-5s6 2 6 5" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
                                                    </svg>
                                                    Choose Psychometric Questions
                                                </button>
                                            ) : (section.level1 && section.level2) ? (
                                                <button className="ct-primary-btn" type="button" onClick={() => handleChooseQuestion(section.id)}>
                                                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                                        <path d="M2 4h12M2 8h8M2 12h5" stroke="white" strokeWidth="1.6" strokeLinecap="round" />
                                                    </svg>
                                                    Choose Questions
                                                </button>
                                            ) : (
                                                <div className="ct-choose-hint">
                                                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                                                        <circle cx="7" cy="7" r="6" stroke="currentColor" strokeWidth="1.4" />
                                                        <path d="M7 4v3.5M7 10h.01" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
                                                    </svg>
                                                    Select at least two levels to choose questions
                                                </div>
                                            )}
                                        </div>

                                        {/* Auto selection panel */}
                                        {showAutoSelectionSection.includes(section.id) && (
                                            <div style={{ marginTop: 16, padding: 16, background: 'var(--surface)', border: '1.5px solid var(--border)', borderRadius: 'var(--radius-sm)' }}>
                                                <AutoSelectQuestions
                                                    data={section}
                                                    handleSetData={(data) => handleAutomaticQuestionData(section.id, data)}
                                                />
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Add section — hidden entirely in rule-based mode (single section only) */}
                        {!isRuleBased && (
                            <button type="button" className="ct-add-section-btn" style={{ marginTop: 16 }} onClick={addNewSection}>
                                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                                    <circle cx="9" cy="9" r="8" stroke="currentColor" strokeWidth="1.5" />
                                    <path d="M9 5v8M5 9h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                                </svg>
                                Add New Section
                            </button>
                        )}

                        <div className="ct-footer-actions" style={{ marginTop: 20 }}>
                            <button type="button" className="ct-outline-btn" onClick={() => setActiveTab('basic')}>
                                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                                    <path d="M9 2L4 7L9 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                Back
                            </button>
                            <button type="button" className="ct-primary-btn" onClick={handleNextFromQuestions}>
                                Continue to Instructions
                                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                    <path d="M3 8H13M9 4L13 8L9 12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </button>
                        </div>
                    </div>
                )}

                {/* ════════════════════════════════════════════════════
            TAB 3 — INSTRUCTIONS
        ════════════════════════════════════════════════════ */}
                {activeTab === 'instruction' && (
                    <form onSubmit={handleSubmit}>
                        <div className="ct-card">
                            <h2 className="ct-section-heading">Assessment Instructions</h2>
                            <p className="ct-section-sub">Provide any instructions or information students should read before starting the exam.</p>

                            <div className="ct-instruction-wrap">
                                <div className="ct-instruction-header">Instruction Content</div>
                                <div className="ct-instruction-body">
                                    <TextEditor
                                        label="Assessment Instruction"
                                        value={formData.assessment_information}
                                        onChange={(value) => setFormData((prev) => ({ ...prev, assessment_information: value }))}
                                    />
                                </div>
                            </div>

                            <div className="ct-footer-actions">
                                <button type="button" className="ct-outline-btn" onClick={() => setActiveTab('questions')}>
                                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                                        <path d="M9 2L4 7L9 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                    </svg>
                                    Back
                                </button>
                                <button type="submit" className="ct-primary-btn" disabled={isLoading}>
                                    {isLoading ? (
                                        <>
                                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ animation: 'ct-spin 1s linear infinite' }}>
                                                <circle cx="8" cy="8" r="6" stroke="rgba(255,255,255,.3)" strokeWidth="2" />
                                                <path d="M8 2a6 6 0 016 6" stroke="white" strokeWidth="2" strokeLinecap="round" />
                                            </svg>
                                            Creating Assessment…
                                        </>
                                    ) : (
                                        <>
                                            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                                                <path d="M2 8l4 4 8-8" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                            </svg>
                                            Create Assessment
                                        </>
                                    )}
                                </button>
                            </div>
                        </div>
                    </form>
                )}

                {/* Question popup (untouched) — never rendered in rule-based mode since
            showPopup is never set true there */}
                <QuestionPopup isOpen={showPopup} onClose={(result) => handelClose(result)} popupData={popupData} />
            </div>
        </RootLayout>
    );
}