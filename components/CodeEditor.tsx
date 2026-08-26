"use client";

import { useState, useCallback } from "react";
import Editor from "@monaco-editor/react";
import Image from "next/image";

const LANGUAGES = [
  { id: "javascript", label: "JavaScript", icon: "JS" },
  { id: "typescript", label: "TypeScript", icon: "TS" },
  { id: "python", label: "Python", icon: "PY" },
  { id: "java", label: "Java", icon: "JA" },
  { id: "cpp", label: "C++", icon: "C+" },
] as const;

const DEFAULT_CODE: Record<string, string> = {
  javascript: `// Write your solution here\nfunction solution(input) {\n  // Your code here\n  return input;\n}\n\nconsole.log(solution("Hello, PrepWise!"));`,
  typescript: `// Write your solution here\nfunction solution(input: string): string {\n  // Your code here\n  return input;\n}\n\nconsole.log(solution("Hello, PrepWise!"));`,
  python: `# Write your solution here\ndef solution(input_val):\n    # Your code here\n    return input_val\n\nprint(solution("Hello, PrepWise!"))`,
  java: `// Write your solution here\npublic class Solution {\n    public static void main(String[] args) {\n        System.out.println("Hello, PrepWise!");\n    }\n}`,
  cpp: `// Write your solution here\n#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello, PrepWise!" << endl;\n    return 0;\n}`,
};

const CodeEditor = () => {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState(DEFAULT_CODE.javascript);
  const [output, setOutput] = useState<string>("");
  const [isRunning, setIsRunning] = useState(false);
  const [showOutput, setShowOutput] = useState(false);

  const handleLanguageChange = useCallback(
    (newLang: string) => {
      setLanguage(newLang);
      // Only reset code if current code matches previous default
      const currentDefault = DEFAULT_CODE[language];
      if (code === currentDefault || code === "") {
        setCode(DEFAULT_CODE[newLang]);
      }
      setOutput("");
      setShowOutput(false);
    },
    [code, language]
  );

  const handleRun = useCallback(async () => {
    setIsRunning(true);
    setShowOutput(true);

    if (language === "javascript") {
      try {
        // Capture console.log output
        const logs: string[] = [];
        const originalLog = console.log;
        console.log = (...args: unknown[]) => {
          logs.push(args.map((a) => String(a)).join(" "));
        };

        // Sandboxed evaluation
        const fn = new Function(code);
        const result = fn();
        console.log = originalLog;

        const outputStr =
          logs.length > 0
            ? logs.join("\n")
            : result !== undefined
            ? String(result)
            : "// No output";
        setOutput(outputStr);
      } catch (err: unknown) {
        const error = err as Error;
        setOutput(`❌ Error: ${error.message}`);
      }
    } else {
      // Simulated execution for non-JS languages
      await new Promise((r) => setTimeout(r, 800));
      setOutput(
        `⚙️ ${LANGUAGES.find((l) => l.id === language)?.label} execution requires a backend judge.\n\n` +
          `💡 Tip: In a real interview, you can explain your approach verbally\n` +
          `while writing the code. The interviewer evaluates your logic\n` +
          `and problem-solving process, not just the output.`
      );
    }

    setIsRunning(false);
  }, [code, language]);

  const handleReset = useCallback(() => {
    setCode(DEFAULT_CODE[language]);
    setOutput("");
    setShowOutput(false);
  }, [language]);

  if (isCollapsed) {
    return (
      <button
        onClick={() => setIsCollapsed(false)}
        className="code-editor-toggle"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="16 18 22 12 16 6" />
          <polyline points="8 6 2 12 8 18" />
        </svg>
        <span>Open Code Editor</span>
      </button>
    );
  }

  return (
    <div className="code-editor-wrapper">
      {/* Header */}
      <div className="code-editor-header">
        <div className="code-editor-header-left">
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="var(--color-primary-200)"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="16 18 22 12 16 6" />
            <polyline points="8 6 2 12 8 18" />
          </svg>
          <span className="code-editor-title">Code Editor</span>
        </div>

        <div className="code-editor-header-right">
          {/* Language Selector */}
          <div className="code-editor-lang-selector">
            {LANGUAGES.map((lang) => (
              <button
                key={lang.id}
                onClick={() => handleLanguageChange(lang.id)}
                className={`code-editor-lang-btn ${
                  language === lang.id ? "active" : ""
                }`}
                title={lang.label}
              >
                {lang.icon}
              </button>
            ))}
          </div>

          {/* Action Buttons */}
          <button
            onClick={handleRun}
            disabled={isRunning}
            className="code-editor-run-btn"
          >
            {isRunning ? (
              <span className="code-editor-spinner" />
            ) : (
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="currentColor"
              >
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
            )}
            <span>{isRunning ? "Running..." : "Run"}</span>
          </button>

          <button
            onClick={handleReset}
            className="code-editor-reset-btn"
            title="Reset code"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="1 4 1 10 7 10" />
              <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
            </svg>
          </button>

          <button
            onClick={() => setIsCollapsed(true)}
            className="code-editor-collapse-btn"
            title="Collapse editor"
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="4 14 10 14 10 20" />
              <polyline points="20 10 14 10 14 4" />
              <line x1="14" y1="10" x2="21" y2="3" />
              <line x1="3" y1="21" x2="10" y2="14" />
            </svg>
          </button>
        </div>
      </div>

      {/* Editor */}
      <div className="code-editor-body">
        <Editor
          height="350px"
          language={language === "cpp" ? "cpp" : language}
          value={code}
          onChange={(value) => setCode(value || "")}
          theme="vs-dark"
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            fontFamily: "'Fira Code', 'Cascadia Code', 'Consolas', monospace",
            padding: { top: 16, bottom: 16 },
            scrollBeyondLastLine: false,
            automaticLayout: true,
            lineNumbers: "on",
            roundedSelection: true,
            tabSize: 2,
            wordWrap: "on",
            suggestOnTriggerCharacters: true,
            bracketPairColorization: { enabled: true },
            cursorBlinking: "smooth",
            cursorSmoothCaretAnimation: "on",
            smoothScrolling: true,
          }}
        />
      </div>

      {/* Output Console */}
      {showOutput && (
        <div className="code-editor-output">
          <div className="code-editor-output-header">
            <span>Output</span>
            <button
              onClick={() => setShowOutput(false)}
              className="code-editor-output-close"
            >
              ✕
            </button>
          </div>
          <pre className="code-editor-output-content">{output}</pre>
        </div>
      )}
    </div>
  );
};

export default CodeEditor;
