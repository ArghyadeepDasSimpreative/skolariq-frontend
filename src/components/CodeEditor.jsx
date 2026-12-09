import { useEffect, useState, useMemo, useRef } from "react";
import { Editor as MonacoEditor } from "@monaco-editor/react";
import CustomSelect from "./Select";
import Swal from "sweetalert2";

const CodeEditor = ({
  languageTemplates,
  value,
  onChange,
  readOnly = false,
  activeLanguage,
  height,
  questionId = null,
  // NEW (optional): called when user pastes inside the editor
  onPaste,
}) => {
  // useEffect(() => {
  //   console.log("actuve langugage in CodeEditor props:", activeLanguage);
  // }, [activeLanguage]);

  const languages = useMemo(() => {
    try {
      return JSON.parse(languageTemplates) || [];
    } catch (e) {
      console.error("Invalid languageTemplates input", e);
      return [];
    }
  }, [languageTemplates]);

  const languageOptions = useMemo(
    () =>
      languages.map((lang) => ({
        value:
          lang.language?.toLowerCase() === "c++"
            ? "cpp"
            : lang.language?.toLowerCase(),
        label: lang.language,
        template: lang.template,
      })),
    [languages]
  );

  const [selectedLanguage, setSelectedLanguage] = useState(null);
  const [codeText, setCodeText] = useState("");
  const [hasInitializedCode, setHasInitializedCode] = useState(false);

  const editorRef = useRef(null);

  const normalizeLanguageValue = (lang) => {
    if (!lang) return undefined;
    const lower = lang.toLowerCase();
    if (lower === "c++") return "cpp";
    return lower;
  };

  // A) Always sync selectedLanguage when questionId or activeLanguage changes
  useEffect(() => {
    if (!languageOptions.length) return;

    const normalizedActive = normalizeLanguageValue(activeLanguage);

    const defaultLang =
      languageOptions.find((lang) => lang.value === normalizedActive) ||
      languageOptions[0];

    // console.log(
    //   "Default language selected in CodeEditor:",
    //   defaultLang,
    //   " and the actuve language is ",
    //   activeLanguage
    // );

    setSelectedLanguage(defaultLang);
    // when question changes, allow code re-init once
    setHasInitializedCode(false);
  }, [languageOptions, activeLanguage, questionId]);

  // B) Initialize codeText once per question (or when we explicitly reset)
  useEffect(() => {
    if (!selectedLanguage) return;
    if (hasInitializedCode) return;

    const initialCode =
      typeof value === "string" ? value : selectedLanguage.template ?? "";

    setCodeText(initialCode);
    // do NOT call onChange here; init should not change parent state
    setHasInitializedCode(true);
  }, [selectedLanguage, value, hasInitializedCode]);

  // Keep internal codeText in sync when parent changes value
  useEffect(() => {
    if (typeof value === "string" && value !== codeText) {
      setCodeText(value);
    }
  }, [value, codeText]);

  const handleChange = (newValue = "") => {
    setCodeText(newValue);
    onChange?.({
      answer: newValue,
      language: selectedLanguage?.value,
    });
  };

  const handleLanguageChange = (selected) => {
    // If user selects the same language, do nothing
    if (selectedLanguage && selected.value === selectedLanguage.value) {
      return;
    }

    // Ask for confirmation BEFORE changing language/template
    Swal.fire({
      title: "Change language?",
      text: "Your current code for this question will be deleted on changing the language option. Please confirm that you still want to continue with this language change.",
      icon: "", // no icon
      showCancelButton: true,
      confirmButtonText: "Yes, change",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#3085d6",
      cancelButtonColor: "#6b7280",
    }).then((result) => {
      if (!result.isConfirmed) {
        // User canceled: revert the select back to previous language
        // react-select will call onChange with `selected`, but we ignore it
        // and keep `selectedLanguage` unchanged.
        return;
      }

      const selectedLang = languageOptions.find(
        (lang) => lang.value === selected.value
      );
      setSelectedLanguage(selectedLang);

      const templateCode = selectedLang?.template || "";
      setCodeText(templateCode);

      onChange?.({
        answer: templateCode,
        language: selectedLang?.value,
      });
    });
  };

  // Monaco mount: keep ref & hook paste event if onPaste is provided
  const handleEditorDidMount = (editor /*, monaco*/) => {
    editorRef.current = editor;

    if (typeof onPaste === "function" && editor && editor.onDidPaste) {
      editor.onDidPaste(() => {
        let text = "";
        try {
          const model = editor.getModel();
          if (model) {
            const selection = editor.getSelection();
            if (selection && !selection.isEmpty()) {
              text = model.getValueInRange(selection);
            } else {
              text = model.getValue();
            }
          }
        } catch {
          text = "";
        }
        onPaste(text);
      });
    }
  };

  // useEffect(() => {
  //   console.log("CodeEditor selected language:", selectedLanguage);
  // }, [selectedLanguage]);

  return (
    <div className="w-full h-full px-3 md:px-6 py-4 bg-black rounded-md font-mono flex flex-col">
      <div className="mb-3 max-w-xs">
        <CustomSelect
          label="Language"
          data={languageOptions}
          config={{ key: "value", label: "label" }}
          defaultValue={selectedLanguage}
          value={selectedLanguage}
          onSelect={handleLanguageChange}
          theme="dark"
          width="100%"
        />
      </div>
      <div className="border border-gray-700 rounded-md overflow-hidden w-full flex-1">
        <MonacoEditor
          height={height || "100%"}
          width="100%"
          language={selectedLanguage?.value || "javascript"}
          value={codeText}
          onChange={handleChange}
          onMount={handleEditorDidMount}
          theme="vs-dark"
          options={{
            readOnly,
            minimap: { enabled: false },
            fontSize: 16,
            scrollBeyondLastLine: false,
            wordWrap: "on",
          }}
        />
      </div>
    </div>
  );
};

export default CodeEditor;