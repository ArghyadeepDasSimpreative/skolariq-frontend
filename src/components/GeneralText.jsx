import { useEffect, useRef } from "react";

const GeneralText = ({ content }) => {
  const ref = useRef();

  useEffect(() => {
    if (window.MathJax && ref.current) {
      window.MathJax.typesetPromise([ref.current]);
    }
  }, [content]);

  return (
    <div
      className="text-lg font-regular my-4"
      ref={ref}
      // MathJax will find and render the TeX inside this
      dangerouslySetInnerHTML={{ __html: content }}
    />
  );
};

export default GeneralText;
