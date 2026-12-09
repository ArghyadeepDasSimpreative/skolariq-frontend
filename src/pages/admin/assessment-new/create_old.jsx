import React, { useEffect, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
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
import { FaTrash } from 'react-icons/fa';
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

  const handleNextFromQuestions = () => setActiveTab('instruction');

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
      ({ level1Options, level2Options, level1Loading, level2Loading, ...section }) => section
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
        question_bank_id: questionBankId,
        assessment_information: payload.assessment_information,
        assessmentType: payload.assessmentType,
        subscription_id: payload.subscription_id,
        is_mock_test: payload.is_mock_test,
        exam_type_weightage_id: payload.exam_type_weightage_id,
        is_proctoring_enabled: isProctoringEnabled,  // ← added only here
      };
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

              {/* ── Toggle row: Mock Test + Proctoring side by side ── */}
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

                {/* Proctoring toggle — NEW, default off */}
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

              </div>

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
              <p className="ct-section-sub">Configure each section — add question types, levels, and select questions.</p>
            </div>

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

            {/* Add section */}
            <button type="button" className="ct-add-section-btn" style={{ marginTop: 16 }} onClick={addNewSection}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <circle cx="9" cy="9" r="8" stroke="currentColor" strokeWidth="1.5" />
                <path d="M9 5v8M5 9h8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              Add New Section
            </button>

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

        {/* Question popup (untouched) */}
        <QuestionPopup isOpen={showPopup} onClose={(result) => handelClose(result)} popupData={popupData} />
      </div>
    </RootLayout>
  );
}