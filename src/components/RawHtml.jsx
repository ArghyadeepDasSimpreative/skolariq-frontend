import React from "react";

const RawHtml = ({ html, tagName = "div", className = "" }) => {
  return React.createElement(
    tagName,
    {
      className,
      dangerouslySetInnerHTML: { __html: html || "" },
    },
    null
  );
};

export default RawHtml;

// Usage example:
//
// <RawHtml
//   html="<p>This is <strong>bold</strong> text.</p>"
//   tagName="section"
//   className="question-body"
// />
