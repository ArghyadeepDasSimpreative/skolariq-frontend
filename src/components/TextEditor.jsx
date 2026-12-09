import React, { useMemo } from "react";
import SunEditor from "suneditor-react";
import katex from "katex";
import "katex/dist/katex.min.css";
import "suneditor/dist/css/suneditor.min.css";

function renderLatexToHtml(content) {
  if (!content) return content;

  // Convert LaTeX inside \( ... \) or $$ ... $$
  return content.replace(
    /(?:\$\$([^$]+)\$\$|\\\(([^)]+)\\\))/g,
    (_, blockEq, inlineEq) => {
      const equation = blockEq || inlineEq;
      try {
        const html = katex.renderToString(equation, {
          throwOnError: false,
          displayMode: !!blockEq,
        });
        return html;
      } catch {
        return equation;
      }
    }
  );
}

const TextEditor = ({ label, value, onChange, required = false, readOnly = false }) => {
  const processedValue = useMemo(() => {
    if (!value) return value;

    let v = value.replace(/\n/g, "<br/>");

    // 🔥 Core Fix: Convert your LaTeX content to KaTeX HTML
    v = renderLatexToHtml(v);

    return v;
  }, [value]);

  return (
    <div className="w-auto min-w-[15vw] border border-slate-400 bg-white p-3">
      {label && (
        <label className="block mb-2 font-medium text-gray-700">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}

      <div className="bg-white rounded-md p-2">
        <SunEditor
          setContents={processedValue}
          defaultValue={processedValue}
          onChange={onChange}
          setOptions={{
            height: 400,
            minHeight: "250px",
            readOnly,
            katex,

            // Allow KaTeX HTML elements
            attributesWhitelist: {
              all: "style,class",
              span: "class,style",
              math: "display",
              mrow: "class,style",
              mi: "class,style",
              mn: "class,style",
              mo: "class,style",
              mfrac: "class,style",
              semantics: "class,style",
              annotation: "encoding,class,style",
            },

            buttonList: readOnly
              ? []
              : [
                  ["undo", "redo"],
                  ["font", "fontSize"],
                  ["paragraphStyle", "formatBlock"],
                  [
                    "bold",
                    "underline",
                    "italic",
                    "strike",
                    "subscript",
                    "superscript",
                  ],
                  ["fontColor", "hiliteColor"],
                  ["align", "indent", "outdent", "list"],
                  ["table", "link", "image", "video"],
                  ["math"],
                  ["removeFormat"],
                  ["fullScreen", "codeView", "preview"],
                ],
          }}
        />
      </div>
    </div>
  );
};

export default TextEditor;
