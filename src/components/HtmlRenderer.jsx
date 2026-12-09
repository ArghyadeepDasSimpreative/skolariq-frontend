import { InlineMath, BlockMath } from "react-katex";
import "katex/dist/katex.min.css";
import { VITE_IMG_BASE_URL } from "../config/configuration";

const decodeHtml = (html) => {
  const txt = document.createElement("textarea");
  txt.innerHTML = html;
  return txt.value;
};

/**
 * Extract TeX safely from KaTeX MathML if present
 */
const extractTexFromKatex = (html) => {
  const match = html.match(
    /<annotation[^>]*encoding="application\/x-tex"[^>]*>([\s\S]*?)<\/annotation>/i
  );
  return match ? match[1].trim() : null;
};

/**
 * Normalize LaTeX delimiters to standard $ and $$ format
 */
const normalizeLatexDelimiters = (html) => {
  if (!html) return "";
  // Convert \[...\] to $$...$$
  html = html.replace(/\\\[([\s\S]*?)\\\]/g, "$$$$1$$");
  // Convert \(...\) to $...$
  html = html.replace(/\\\(([\s\S]*?)\\\)/g, "$$$1$$");
  return html;
};

/**
 * Clean up KaTeX error spans - extract the attempted math content
 */
const cleanKatexErrors = (html) => {
  if (!html) return "";
  html = html.replace(
    /<span[^>]*class="katex-error"[^>]*title="[^"]*"[^>]*>([\s\S]*?)<\/span>/gi,
    (match, content) => {
      const mathMatch = content.match(/^([^<]+)/);
      if (mathMatch) {
        const cleanMath = mathMatch[1].trim();
        if (/^\$.*\$$|^[a-zA-Z0-9\s+\-*/=()]+$/.test(cleanMath)) {
          return cleanMath;
        }
      }
      return content;
    }
  );
  return html;
};

/**
 * Extract and preserve table structures before math processing
 */
const extractTables = (html) => {
  const tables = [];
  const placeholder = "___TABLE_PLACEHOLDER_";
  let processed = html.replace(
    /<table[\s\S]*?<\/table>/gi,
    (match) => {
      tables.push(match);
      return `${placeholder}${tables.length - 1}___`;
    }
  );
  return { processed, tables };
};

/**
 * Restore tables from placeholders
 */
const restoreTables = (content, tables) => {
  return content.replace(
    /___TABLE_PLACEHOLDER_(\d+)___/g,
    (match, index) => {
      return tables[parseInt(index)] || match;
    }
  );
};

/**
 * Normalize ONLY Pandoc math spans
 * - Does NOT double-wrap $...$
 * - Safely extracts TeX from KaTeX HTML
 */
const normalizeMathSpans = (html) => {
  if (!html) return "";

  // DISPLAY math
  html = html.replace(
    /<span[^>]*class="math display"[^>]*>([\s\S]*?)<\/span>/gi,
    (_, inner) => {
      if (/\$\$/.test(inner)) return inner;
      const tex = extractTexFromKatex(inner);
      if (tex) return `$$${tex}$$`;
      const cleaned = inner
        .replace(/<[^>]+>/g, "")
        .replace(/\s+/g, " ")
        .trim();
      return `$$${cleaned}$$`;
    }
  );

  // INLINE math
  html = html.replace(
    /<span[^>]*class="math inline"[^>]*>([\s\S]*?)<\/span>/gi,
    (_, inner) => {
      if (/^\s*\$.*\$\s*$/.test(inner)) return inner;
      const tex = extractTexFromKatex(inner);
      if (tex) return `$${tex}$`;
      const cleaned = inner
        .replace(/<[^>]+>/g, "")
        .replace(/\s+/g, " ")
        .trim();
      return `$${cleaned}$`;
    }
  );

  return html;
};

/**
 * Add spaces between sibling tags to prevent text from running together
 */
const addSpacesBetweenTags = (html) => {
  if (!html) return "";
  return html.replace(/(<\/[^>]+>)(\s*)(<[^>\/][^>]*>)/g, "$1 $3");
};

/**
 * Do NOT convert <sup>, <sub>, <em> to LaTeX; just clean whitespace and newlines
 */
const normalizeTeX = (text) => {
  if (!text) return "";
  return text
    .replace(/\n+/g, " ")
    .trim();
};

const splitContent = (input, tables) => {
  // Updated regex to handle \[...\] and \(...\) patterns as well
  const regex =
    /\$\$([\s\S]*?)\$\$|\$([^$]+?)\$|\\\[([\s\S]*?)\\\]|\\\(([^)]*?)\\\)|___TABLE_PLACEHOLDER_(\d+)___|(<table[\s\S]*?<\/table>)|(\/uploads\/[^\s"']+\.(?:jpg|jpeg|png|gif|bmp))/gi;

  const result = [];
  let lastIndex = 0;
  let match;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      result.push({
        type: "text",
        content: normalizeTeX(input.slice(lastIndex, match.index)),
      });
    }

    if (match[1] !== undefined) {
      // $$...$$ block math
      result.push({ type: "block-math", content: normalizeTeX(match[1]) });
    } else if (match[2] !== undefined) {
      // $...$ inline math
      result.push({ type: "inline-math", content: normalizeTeX(match[2]) });
    } else if (match[3] !== undefined) {
      // \[...\] block math (LaTeX display)
      result.push({ type: "block-math", content: normalizeTeX(match[3]) });
    } else if (match[4] !== undefined) {
      // \(...\) inline math (LaTeX inline)
      result.push({ type: "inline-math", content: normalizeTeX(match[4]) });
    } else if (match[5] !== undefined) {
      // Table placeholder
      const tableIndex = parseInt(match[5]);
      result.push({ type: "table", content: tables[tableIndex] || "" });
    } else if (match[6] !== undefined) {
      // Direct table (fallback)
      result.push({ type: "table", content: match[6] });
    } else if (match[7] !== undefined) {
      // Image
      result.push({ type: "image", content: match[7] });
    }

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < input.length) {
    const remaining = input.slice(lastIndex);
    if (/<table/i.test(remaining)) {
      result.push({ type: "table", content: remaining });
    } else {
      result.push({
        type: "text",
        content: normalizeTeX(remaining),
      });
    }
  }

  return result;
};

const HtmlRenderer = ({ html }) => {
  if (!html) return null;

  try {
    let decoded = decodeHtml(html);

    // Add spaces between sibling tags
    decoded = addSpacesBetweenTags(decoded);

    // Clean up KaTeX errors first
    decoded = cleanKatexErrors(decoded);

    // Extract tables before other processing
    const { processed, tables } = extractTables(decoded);

    // Existing processing pipeline
    const normalized = normalizeLatexDelimiters(processed);
    const mathNormalized = normalizeMathSpans(normalized);

    // Split content with table awareness
    const parts = splitContent(mathNormalized, tables);

    return (
      <div className="html-renderer">
        {parts.map((part, idx) => {
          try {
            if (part.type === "inline-math") {
              return <InlineMath key={idx} math={part.content} />;
            }

            if (part.type === "block-math") {
              return (
                <div key={idx} style={{ margin: "12px 0" }}>
                  <BlockMath math={part.content} />
                </div>
              );
            }

            if (part.type === "table") {
              return (
                <div
                  key={idx}
                  style={{ margin: "12px 0", overflowX: "auto" }}
                  dangerouslySetInnerHTML={{ __html: part.content }}
                />
              );
            }

            if (part.type === "image") {
              const relPath = part.content.startsWith("/uploads/")
                ? part.content.slice("/uploads/".length)
                : part.content;

              return (
                <img
                  key={idx}
                  src={`${VITE_IMG_BASE_URL}${relPath}`}
                  alt=""
                  style={{
                    maxWidth: "100%",
                    margin: "12px 0",
                    borderRadius: "12px",
                  }}
                />
              );
            }

            // Handle <ol> and <ul> as proper HTML lists
            if (part.type === "text") {
              const hasList = /<(ol|ul)[^>]*>[\s\S]*?<\/\1>/i.test(part.content);
              if (hasList) {
                return (
                  <div
                    key={idx}
                    style={{ margin: "12px 0" }}
                    dangerouslySetInnerHTML={{ __html: part.content }}
                  />
                );
              }
            }

            // Default: render text as-is (with <sup>, <sub>, <em>, etc.)
            return (
              <span
                key={idx}
                dangerouslySetInnerHTML={{ __html: part.content }}
              />
            );
          } catch (renderError) {
            console.warn(`Failed to render part ${idx}:`, renderError);
            // Fallback: render as plain text
            return <span key={idx}>{part.content}</span>;
          }
        })}
      </div>
    );
  } catch (error) {
    console.error("HtmlRenderer error:", error);
    // Fallback: render raw HTML
    return (
      <div
        className="html-renderer"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }
};

export default HtmlRenderer;
