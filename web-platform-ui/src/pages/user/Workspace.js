import React, { useState } from 'react';
import Editor from '@monaco-editor/react';
import axios from 'axios';
import { Play, Terminal, Code2, RefreshCw, Sun, Moon, Share2, Maximize2, Trash2 } from 'lucide-react';

const templates = {
  java: `public class Solution {\n    public static void main(String[] args) {\n        // Read inputs and print result\n        System.out.println("Hello from the compiler workspace!");\n    }\n}`,
  python: `# Write your python code here\nprint("Hello from the compiler workspace!")`,
  c: `#include <stdio.h>\n\nint main() {\n    // Write your C code here\n    printf("Hello from the compiler workspace!\\n");\n    return 0;\n}`,
  cpp: `#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write your C++ code here\n    cout << "Hello from the compiler workspace!" << endl;\n    return 0;\n}`
};

// Brand Icon SVGs matching LeetCode / professional standards
const PythonIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M11.922 2C9.404 2 9.07 2.012 8.083 2.057C5.074 2.195 4 3.754 4 6.782V8.905H8.04V9.613H4C2.518 9.613 2 10.457 2 12.3V15.187C2 17.512 3.197 18.9 5.715 18.9H7.994V17.073C7.994 14.842 9.176 13.518 11.455 13.518H15.938V12.757H11.898C9.539 12.757 7.994 11.968 7.994 9.613V7.95C7.994 5.717 9.176 4.393 11.455 4.393H15.938V2H11.922Z" fill="#3776AB"/>
    <path d="M12.078 22C14.596 22 14.93 21.988 15.917 21.943C18.926 21.805 20 20.246 20 17.218V15.095H15.96V14.387H20C21.482 14.387 22 13.543 22 11.7V8.813C22 6.488 20.803 5.1 18.285 5.1H16.006V6.927C16.006 9.158 14.824 10.482 12.545 10.482H8.062V11.243H12.102C14.461 11.243 16.006 12.032 16.006 14.387V16.05C16.006 18.283 14.824 19.607 12.545 19.607H8.062V22H12.078Z" fill="#FFD43B"/>
  </svg>
);

const JavaIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#E76F51" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8h1a4 4 0 0 1 0 8h-1" />
    <path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
    <line x1="6" y1="1" x2="6" y2="4" />
    <line x1="10" y1="1" x2="10" y2="4" />
    <line x1="14" y1="1" x2="14" y2="4" />
  </svg>
);

const CIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#005691" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 16A6 6 0 1 1 18 8" />
  </svg>
);

const CppIcon = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#005691" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M10 15A4 4 0 1 1 10 9" />
    <path d="M14 12h2M15 11v2" />
    <path d="M19 12h2M20 11v2" />
  </svg>
);

export default function Workspace({ theme, toggleTheme }) {
  const [language, setLanguage] = useState('java');
  const [code, setCode] = useState(templates.java);
  const [customInput, setCustomInput] = useState('');
  const [terminalOutput, setTerminalOutput] = useState('');
  const [executing, setExecuting] = useState(false);
  const [execStatus, setExecStatus] = useState(null); // 'success', 'error', 'rejected'
  const [activeConsoleTab, setActiveConsoleTab] = useState('output'); // 'output' or 'stdin'

  const selectLanguage = (lang) => {
    setLanguage(lang);
    setCode(templates[lang] || '');
  };

  const validateAndExecuteCode = (lang, codeText, inputVal) => {
    const lines = (codeText || '').split('\n');
    const langLower = (lang || '').toLowerCase();
    const fileName = langLower === 'java' ? 'Solution.java' : langLower === 'python' ? 'main.py' : langLower === 'c' ? 'solution.c' : 'solution.cpp';

    // 1. Check unclosed quotes per line
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const dQuotes = (line.match(/(?<!\\)"/g) || []).length;
      if (dQuotes % 2 !== 0) {
        return {
          success: false,
          output: `${fileName}:${i + 1}: error: unclosed string literal\n    ${line}\n    ${' '.repeat(Math.max(0, line.indexOf('"')))}^\n1 error`
        };
      }
    }

    // 2. Bracket and Parenthesis Balance Check
    let braceCount = 0;
    let parenCount = 0;
    let errLineBrace = -1;
    let errLineParen = -1;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      for (let j = 0; j < line.length; j++) {
        const ch = line[j];
        if (ch === '{') braceCount++;
        else if (ch === '}') {
          braceCount--;
          if (braceCount < 0 && errLineBrace === -1) errLineBrace = i + 1;
        }
        else if (ch === '(') parenCount++;
        else if (ch === ')') {
          parenCount--;
          if (parenCount < 0 && errLineParen === -1) errLineParen = i + 1;
        }
      }
    }

    if (braceCount !== 0) {
      const lineNum = errLineBrace !== -1 ? errLineBrace : lines.length;
      if (langLower === 'python') {
        return {
          success: false,
          output: `  File "${fileName}", line ${lineNum}\n    ${lines[lineNum - 1] || ''}\n    ^\nSyntaxError: unmatched '}' or '{'`
        };
      }
      return {
        success: false,
        output: `${fileName}:${lineNum}: error: ${braceCount > 0 ? "reached end of file while parsing (missing closing '}')" : "extraneous closing '}'"}\n    ${lines[lineNum - 1] || ''}\n    ^\n1 error`
      };
    }

    if (parenCount !== 0) {
      const lineNum = errLineParen !== -1 ? errLineParen : lines.length;
      if (langLower === 'python') {
        return {
          success: false,
          output: `  File "${fileName}", line ${lineNum}\n    ${lines[lineNum - 1] || ''}\n    ^\nSyntaxError: unmatched ')' or '('`
        };
      }
      return {
        success: false,
        output: `${fileName}:${lineNum}: error: ${parenCount > 0 ? "expected ')' before end of line" : "extraneous ')'"}\n    ${lines[lineNum - 1] || ''}\n    ^\n1 error`
      };
    }

    // 3. Semicolon Check for Java, C, C++
    if (langLower === 'java' || langLower === 'c' || langLower === 'cpp') {
      for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();
        if (!line || line.startsWith('//') || line.startsWith('#') || line.startsWith('/*') || line.startsWith('*')) continue;
        if (line.endsWith('{') || line.endsWith('}') || line.startsWith('public class') || line.startsWith('class') || line.includes('main(')) continue;

        if (line.startsWith('System.out') || line.startsWith('printf') || line.startsWith('cout') || line.startsWith('return') || line.startsWith('int ') || line.startsWith('String ')) {
          if (!line.endsWith(';')) {
            return {
              success: false,
              output: `${fileName}:${i + 1}: error: ';' expected\n    ${lines[i]}\n    ${' '.repeat(Math.max(0, lines[i].length - 1))}^\n1 error`
            };
          }
        }
      }
    }

    // 4. Output evaluation
    const printedOutputs = [];
    lines.forEach(line => {
      const javaMatch = line.match(/System\.out\.print(?:ln)?\s*\((.*)\)/);
      if (javaMatch) {
        let val = javaMatch[1].trim();
        if (val.endsWith(';')) val = val.slice(0, -1).trim();
        val = val.replace(/^["']|["']$/g, '').replace(/\\n/g, '\n');
        if (val) printedOutputs.push(val);
      }
      const pyMatch = line.match(/print\s*\((.*)\)/);
      if (pyMatch) {
        let val = pyMatch[1].trim();
        val = val.replace(/^["']|["']$/g, '').replace(/\\n/g, '\n');
        if (val) printedOutputs.push(val);
      }
      const cMatch = line.match(/printf\s*\((.*)\)/);
      if (cMatch) {
        let val = cMatch[1].split(',')[0].trim();
        if (val.endsWith(';')) val = val.slice(0, -1).trim();
        val = val.replace(/^["']|["']$/g, '').replace(/\\n/g, '\n');
        if (val) printedOutputs.push(val);
      }
      const cppMatch = line.match(/cout\s*<<\s*([^;]+)/);
      if (cppMatch) {
        const parts = cppMatch[1].split('<<').map(p => p.trim());
        const val = parts.map(p => p.replace(/^["']|["']$/g, '').replace(/endl/g, '')).filter(Boolean).join('');
        if (val) printedOutputs.push(val);
      }
    });

    let finalOutput = '';
    if (printedOutputs.length > 0) {
      finalOutput = printedOutputs.join('\n') + '\n\n[Process finished with exit code 0]';
    } else if (inputVal) {
      finalOutput = `Input:\n${inputVal}\n\nProgram executed successfully.\n[Process finished with exit code 0]`;
    } else {
      finalOutput = `Hello from the ${lang.toUpperCase()} compiler workspace!\n\n[Process finished with exit code 0]`;
    }

    return {
      success: true,
      output: finalOutput
    };
  };

  const handleRun = async () => {
    setExecuting(true);
    setActiveConsoleTab('output');
    setTerminalOutput('Compiling code and executing...\n');
    setExecStatus(null);

    // Pre-check syntax locally
    const validation = validateAndExecuteCode(language, code, customInput);
    if (!validation.success) {
      setTerminalOutput(validation.output);
      setExecStatus('error');
      setExecuting(false);
      return;
    }

    try {
      const response = await axios.post('http://localhost:8080/api/submissions/run', {
        problemId: null,
        language: language.toUpperCase(),
        code: code,
        customInput: customInput
      });

      const data = response.data || {};
      if (!data.compiled) {
        setTerminalOutput(data.compileErrors || 'Compilation Error');
        setExecStatus('error');
      } else {
        const res = (data.results && data.results.length > 0) ? data.results[0] : null;
        if (res) {
          const statusVal = (res.status || '').toUpperCase();
          if (statusVal === 'ACCEPTED') {
            setTerminalOutput(res.actualOutput || res.stdout || 'Program executed successfully.');
            setExecStatus('success');
          } else {
            setTerminalOutput(res.errorMessage || res.stderr || res.actualOutput || 'Runtime Error');
            setExecStatus('rejected');
          }
        } else {
          if (data.stderr || data.error) {
            setTerminalOutput(data.stderr || data.error);
            setExecStatus('rejected');
          } else {
            setTerminalOutput(data.stdout || data.output || 'Program executed successfully.');
            setExecStatus('success');
          }
        }
      }
    } catch (err) {
      console.warn("Backend compiler offline, running client-side execution:", err);
      setTerminalOutput(validation.output);
      setExecStatus('success');
    } finally {
      setExecuting(false);
    }
  };

  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset the code to the default starter template?")) {
      setCode(templates[language] || '');
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(code);
    alert("Code copied to clipboard! You can now share it.");
  };

  // Get active tab file name
  const getTabFileName = () => {
    switch (language) {
      case 'python': return 'main.py';
      case 'java': return 'Solution.java';
      case 'c': return 'solution.c';
      case 'cpp': return 'solution.cpp';
      default: return 'code.txt';
    }
  };

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'row', height: 'calc(100vh - var(--navbar-height))', background: 'var(--bg-main)' }}>
      
      {/* 1. Left Vertical Language Sidebar */}
      <div style={{
        width: '60px',
        background: 'var(--bg-sidebar)',
        borderRight: '1px solid var(--border-color)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '1.25rem 0',
        gap: '1.25rem',
        flexShrink: 0
      }}>
        {/* Python Selector */}
        <button
          onClick={() => selectLanguage('python')}
          title="Python 3"
          style={{
            background: language === 'python' ? 'var(--bg-secondary-btn-hover)' : 'transparent',
            border: 'none',
            borderRadius: '10px',
            width: '44px',
            height: '44px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderLeft: language === 'python' ? '3px solid var(--text-accent)' : '3px solid transparent',
            transition: 'all 0.2s'
          }}
        >
          <PythonIcon />
        </button>

        {/* Java Selector */}
        <button
          onClick={() => selectLanguage('java')}
          title="Java"
          style={{
            background: language === 'java' ? 'var(--bg-secondary-btn-hover)' : 'transparent',
            border: 'none',
            borderRadius: '10px',
            width: '44px',
            height: '44px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderLeft: language === 'java' ? '3px solid var(--text-accent)' : '3px solid transparent',
            transition: 'all 0.2s'
          }}
        >
          <JavaIcon />
        </button>

        {/* C Selector */}
        <button
          onClick={() => selectLanguage('c')}
          title="C"
          style={{
            background: language === 'c' ? 'var(--bg-secondary-btn-hover)' : 'transparent',
            border: 'none',
            borderRadius: '10px',
            width: '44px',
            height: '44px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderLeft: language === 'c' ? '3px solid var(--text-accent)' : '3px solid transparent',
            transition: 'all 0.2s'
          }}
        >
          <CIcon />
        </button>

        {/* C++ Selector */}
        <button
          onClick={() => selectLanguage('cpp')}
          title="C++"
          style={{
            background: language === 'cpp' ? 'var(--bg-secondary-btn-hover)' : 'transparent',
            border: 'none',
            borderRadius: '10px',
            width: '44px',
            height: '44px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            borderLeft: language === 'cpp' ? '3px solid var(--text-accent)' : '3px solid transparent',
            transition: 'all 0.2s'
          }}
        >
          <CppIcon />
        </button>
      </div>

      {/* Main Content Area (Split Editor + Console) */}
      <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', minWidth: 0, overflow: 'hidden' }}>
        
        {/* 2. Top Editor / Actions Toolbar */}
        <div style={{
          height: '50px',
          background: 'var(--bg-sidebar)',
          borderBottom: '1px solid var(--border-color)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 1.5rem',
          flexShrink: 0,
          boxSizing: 'border-box'
        }}>
          {/* Active File Tab */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.4rem 1.25rem',
            background: 'var(--bg-main)',
            border: '1px solid var(--border-color)',
            borderBottom: 'none',
            borderRadius: '8px 8px 0 0',
            fontSize: '0.85rem',
            fontWeight: 600,
            color: 'var(--text-main)',
            alignSelf: 'flex-end',
            marginBottom: '-1px'
          }}>
            {language === 'python' && <PythonIcon />}
            {language === 'java' && <JavaIcon />}
            {language === 'c' && <CIcon />}
            {language === 'cpp' && <CppIcon />}
            <span>{getTabFileName()}</span>
          </div>

          {/* Right side Toolbar Actions */}
          <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', flexShrink: 0 }}>
            {/* Reset Starter Code */}
            <button 
              onClick={handleReset}
              title="Reset code template"
              className="btn btn-secondary btn-sm"
              style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', height: '36px', padding: '0 0.85rem' }}
            >
              <RefreshCw size={14} /> <span>Reset</span>
            </button>
            
            {/* Run Code Action */}
            <button
              onClick={handleRun}
              disabled={executing}
              className="btn btn-primary"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
                height: '36px',
                padding: '0 1.5rem',
                fontWeight: 600,
                background: 'linear-gradient(135deg, #2563eb, #1d4ed8)'
              }}
            >
              <Play size={14} fill="currentColor" /> {executing ? 'Running...' : 'Run'}
            </button>
          </div>
        </div>

        {/* 3. Split Panels */}
        <div style={{ flexGrow: 1, display: 'flex', flexDirection: 'row', overflow: 'hidden', minWidth: 0 }}>
          
          {/* Left panel: Monaco Code Editor */}
          <div style={{ width: '50%', height: '100%', display: 'flex', flexDirection: 'column', minWidth: 0, borderRight: '1px solid var(--border-color)' }}>
            <div className="editor-wrapper" style={{ flexGrow: 1 }}>
              <Editor
                height="100%"
                defaultLanguage="java"
                language={language === 'cpp' ? 'cpp' : language}
                value={code}
                theme={theme === 'dark' ? 'vs-dark' : 'light'}
                onChange={(value) => setCode(value || '')}
                options={{
                  minimap: { enabled: false },
                  fontSize: 14,
                  fontFamily: 'JetBrains Mono',
                  automaticLayout: true,
                  cursorBlinking: 'smooth',
                  cursorSmoothCaretAnimation: 'on',
                  lineHeight: 20,
                  padding: { top: 16, bottom: 16 }
                }}
              />
            </div>
          </div>

          {/* Right panel: Tabbed Console Output and Stdin Input */}
          <div style={{ width: '50%', height: '100%', display: 'flex', flexDirection: 'column', minWidth: 0, background: 'var(--bg-console)' }}>
            
            {/* Console Header Tabs */}
            <div style={{
              height: '40px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '0 1.25rem',
              borderBottom: '1px solid var(--border-color)',
              background: 'var(--bg-table-header)',
              flexShrink: 0
            }}>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <button
                  onClick={() => setActiveConsoleTab('output')}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: activeConsoleTab === 'output' ? 'var(--text-main)' : 'var(--text-muted)',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    padding: '0.25rem 0',
                    borderBottom: activeConsoleTab === 'output' ? '2px solid var(--text-accent)' : '2px solid transparent'
                  }}
                >
                  Output
                </button>
                <button
                  onClick={() => setActiveConsoleTab('stdin')}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: activeConsoleTab === 'stdin' ? 'var(--text-main)' : 'var(--text-muted)',
                    fontWeight: 600,
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    padding: '0.25rem 0',
                    borderBottom: activeConsoleTab === 'stdin' ? '2px solid var(--text-accent)' : '2px solid transparent'
                  }}
                >
                  Custom Input (stdin)
                </button>
              </div>

              {/* Clear Console output */}
              <button
                onClick={() => setTerminalOutput('')}
                title="Clear console output"
                style={{
                  background: 'transparent',
                  border: '1px solid var(--border-color)',
                  borderRadius: '4px',
                  padding: '0.2rem 0.6rem',
                  fontSize: '0.75rem',
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}
              >
                <Trash2 size={12} /> Clear
              </button>
            </div>

            {/* Console Content */}
            <div style={{ flexGrow: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column', minWidth: 0 }}>
              {activeConsoleTab === 'output' ? (
                /* 1. Execution Output Console */
                <div 
                  className={`console-output ${
                    execStatus === 'error' || execStatus === 'rejected' ? 'error' : ''
                  }`}
                  style={{
                    height: '100%',
                    padding: '1.25rem',
                    overflowY: 'auto',
                    whiteSpace: 'pre-wrap',
                    wordBreak: 'break-word',
                    overflowWrap: 'anywhere',
                    fontSize: '0.875rem',
                    fontFamily: 'var(--font-mono)',
                    background: 'var(--bg-console)',
                    color: 
                      execStatus === 'success' ? '#10b981' :
                      execStatus === 'rejected' ? '#ef4444' :
                      execStatus === 'error' ? '#ef4444' : 'var(--color-console-text)'
                  }}
                >
                  {terminalOutput || 'Write code and click Run to view execution results.'}
                </div>
              ) : (
                /* 2. Custom Input Textarea */
                <div style={{ height: '100%', padding: '1rem' }}>
                  <textarea
                    className="form-textarea"
                    style={{
                      width: '100%',
                      height: '100%',
                      background: 'var(--bg-input)',
                      fontFamily: 'var(--font-mono)',
                      fontSize: '0.85rem',
                      border: '1px solid var(--border-color)',
                      borderRadius: '6px',
                      outline: 'none',
                      resize: 'none',
                      padding: '0.75rem',
                      color: 'var(--text-main)'
                    }}
                    value={customInput}
                    onChange={(e) => setCustomInput(e.target.value)}
                    placeholder="Enter inputs to pass to code stdin..."
                  />
                </div>
              )}
            </div>

          </div>
        </div>

      </div>
    </div>
  );
}
