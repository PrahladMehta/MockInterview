import { useRef } from "react";

const INDENT = "  ";

/**
 * A lightweight code editor: monospace textarea with line numbers and Tab to
 * indent. Press Escape, then Tab, to move focus out of the editor.
 */
export default function CodeEditor({ value, onChange, id, placeholder, disabled }) {
  const gutterRef = useRef(null);
  const escapedRef = useRef(false);
  const lineCount = Math.max(1, value.split("\n").length);

  const onKeyDown = (event) => {
    if (event.key === "Escape") {
      escapedRef.current = true;
      return;
    }
    if (event.key === "Tab" && !escapedRef.current) {
      event.preventDefault();
      const el = event.target;
      const { selectionStart: start, selectionEnd: end } = el;
      onChange(value.slice(0, start) + INDENT + value.slice(end));
      requestAnimationFrame(() => {
        el.selectionStart = el.selectionEnd = start + INDENT.length;
      });
      return;
    }
    escapedRef.current = false;
  };

  const syncScroll = (event) => {
    if (gutterRef.current) gutterRef.current.scrollTop = event.target.scrollTop;
  };

  return (
    <div className={`code-editor ${disabled ? "disabled" : ""}`}>
      <div className="code-gutter" ref={gutterRef} aria-hidden="true">
        {Array.from({ length: lineCount }, (_, i) => (
          <span key={i}>{i + 1}</span>
        ))}
      </div>
      <textarea
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={onKeyDown}
        onScroll={syncScroll}
        placeholder={placeholder}
        disabled={disabled}
        spellCheck={false}
        autoCapitalize="off"
        autoComplete="off"
        wrap="off"
        aria-describedby={id ? `${id}-hint` : undefined}
      />
      {id && (
        <span id={`${id}-hint`} className="visually-hidden">
          Tab inserts spaces. Press Escape then Tab to leave the editor.
        </span>
      )}
    </div>
  );
}
