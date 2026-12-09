import React from "react";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";
import MathType from "@isaul32/ckeditor5-math";
import katex from "katex";
import "katex/dist/katex.min.css";

export default function CustomCKEditor({
  label,
  value,
  onChange,
  required = false,
  readOnly = false
}) {
  return (
    <div className="w-auto min-w-[15vw] border border-slate-400 bg-white p-3">
      {label && (
        <label className="block mb-2 font-medium text-gray-700">
          {label} {required && <span className="text-red-500">*</span>}
        </label>
      )}

      <div className="bg-white rounded-md p-2">
        <CKEditor
          editor={ClassicEditor}
          data={value}
          disabled={readOnly}
          onChange={(event, editor) => {
            const data = editor.getData();
            onChange(data);
          }}
          config={{
            extraPlugins: [MathType],
            math: {
              engine: "katex",
              outputType: "span",
              enablePreview: true
            },
            toolbar: readOnly
              ? []
              : [
                  "undo",
                  "redo",
                  "|",
                  "heading",
                  "bold",
                  "italic",
                  "underline",
                  "strikethrough",
                  "|",
                  "bulletedList",
                  "numberedList",
                  "blockQuote",
                  "|",
                  "insertTable",
                  "link",
                  "imageUpload",
                  "|",
                  "math",
                  "|",
                  "alignment",
                  "removeFormat"
                ],
            image: {
              toolbar: [
                "imageStyle:full",
                "imageStyle:side",
                "|",
                "imageTextAlternative"
              ]
            },
            simpleUpload: {
              uploadUrl: "", // <-- leave empty to use Base64 upload
            }
          }}
        />
      </div>
    </div>
  );
}
