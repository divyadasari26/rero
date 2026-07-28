import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getTrackById } from './tracksData';
import { Clock, FileText, Wifi, HelpCircle, ArrowRight, Play, CheckCircle2, X, Award } from 'lucide-react';

const sampleMcqData = {
  react: [
    {
      q: "Which React Hook is used to perform side effects such as data fetching or DOM updates?",
      options: ["useState", "useEffect", "useContext", "useReducer"],
      correct: 1,
      explanation: "useEffect is executed after render to perform side effects like timers, subscriptions, and API calls."
    },
    {
      q: "What prop key must be uniquely provided when rendering a list of elements in React?",
      options: ["key", "id", "ref", "index"],
      correct: 0,
      explanation: "React uses the `key` prop to identify which items have changed, been added, or removed."
    }
  ],
  python: [
    {
      q: "Which built-in Python function returns the length (number of items) of an object?",
      options: ["len()", "size()", "count()", "length()"],
      correct: 0,
      explanation: "`len(obj)` returns the number of items in a sequence or collection."
    },
    {
      q: "How do you define a function in Python syntax?",
      options: ["def my_func():", "function my_func()", "fn my_func()", "def: my_func()"],
      correct: 0,
      explanation: "Functions in Python are declared using the `def` keyword followed by the function name."
    }
  ],
  java: [
    {
      q: "Which keyword is used by a class to inherit from a base class in Java?",
      options: ["extends", "implements", "inherits", "super"],
      correct: 0,
      explanation: "Java uses the `extends` keyword for class inheritance."
    },
    {
      q: "What is the default initial value of an uninitialized primitive boolean field in Java?",
      options: ["false", "true", "null", "0"],
      correct: 0,
      explanation: "Primitive boolean instance/static variables default to `false` in Java."
    }
  ],
  c: [
    {
      q: "Which C operator is used to access the memory address of a variable?",
      options: ["&", "*", "->", "%"],
      correct: 0,
      explanation: "The address-of operator `&` yields the memory address of its operand."
    },
    {
      q: "Which header file is required to use printf() and scanf() in C?",
      options: ["<stdio.h>", "<stdlib.h>", "<string.h>", "<math.h>"],
      correct: 0,
      explanation: "`<stdio.h>` defines standard input/output functions including printf and scanf."
    }
  ],
  cpp: [
    {
      q: "Which stream object is used for standard console output in C++?",
      options: ["std::cout", "std::cin", "printf()", "console.log"],
      correct: 0,
      explanation: "`std::cout` is the standard output stream in C++."
    },
    {
      q: "Which C++ feature allows multiple functions in the same scope to share a name with different parameters?",
      options: ["Function Overloading", "Function Overriding", "Virtual Dispatch", "Encapsulation"],
      correct: 0,
      explanation: "Function Overloading allows multiple functions with the same name but different signatures."
    }
  ],
  javascript: [
    {
      q: "Which keyword declares a block-scoped variable in modern ES6 JavaScript?",
      options: ["let", "var", "global", "def"],
      correct: 0,
      explanation: "`let` and `const` create block-scoped variables in modern JavaScript."
    },
    {
      q: "What does Array.prototype.map() return in JavaScript?",
      options: ["A new array with transformed elements", "The original modified array", "A boolean value", "undefined"],
      correct: 0,
      explanation: "`map()` creates a new array populated with the results of calling a function on every element."
    }
  ]
};

export default function CertificationWelcome({ user }) {
  const { trackId } = useParams();
  const navigate = useNavigate();
  const track = getTrackById(trackId || 'react');

  const [showSampleModal, setShowSampleModal] = useState(false);
  const [sampleAnswers, setSampleAnswers] = useState({});

  const sampleQuestions = sampleMcqData[track.id] || sampleMcqData.javascript;

  const handleSelectSampleOption = (qIdx, optIdx) => {
    setSampleAnswers(prev => ({
      ...prev,
      [qIdx]: optIdx
    }));
  };

  return (
    <div className="page-container fade-in" style={{ padding: '2.5rem 1.5rem', maxWidth: '1100px', margin: '0 auto' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: '2rem' }}>
        
        {/* Left Side: Welcome Banner & Quick Info */}
        <div 
          className="glass-panel" 
          style={{ 
            padding: '2.5rem', 
            borderRadius: '20px', 
            background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.1) 0%, rgba(99, 102, 241, 0.05) 100%)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column',
            justify: 'space-between'
          }}
        >
          <div>
            <span style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', color: '#10b981', letterSpacing: '0.05em' }}>
              SkillHub Certification
            </span>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-main)', marginTop: '0.5rem', marginBottom: '1.25rem', lineHeight: '1.25' }}>
              Welcome to {track.title} Certification Test
            </h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: '1.6', marginBottom: '2rem' }}>
              This test measures your practical skills in software engineering and problem solving. Make sure you are prepared before beginning.
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '1rem', 
                  padding: '1rem', 
                  borderRadius: '12px', 
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-color)'
                }}
              >
                <div style={{ padding: '0.75rem', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
                  <Clock size={24} />
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Duration</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)' }}>{track.durationMinutes} Minutes</div>
                </div>
              </div>

              <div 
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '1rem', 
                  padding: '1rem', 
                  borderRadius: '12px', 
                  background: 'var(--bg-card)',
                  border: '1px solid var(--border-color)'
                }}
              >
                <div style={{ padding: '0.75rem', borderRadius: '10px', background: 'rgba(99, 102, 241, 0.15)', color: 'var(--color-primary)' }}>
                  <FileText size={24} />
                </div>
                <div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>Questions</div>
                  <div style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-main)' }}>{track.questionCount || 4} Questions</div>
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px dashed var(--border-color)' }}>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0 }}>
              Need assistance? Read our FAQ or reach out to candidate support.
            </p>
          </div>
        </div>

        {/* Right Side: Instructions */}
        <div 
          className="glass-panel" 
          style={{ 
            padding: '2.5rem', 
            borderRadius: '20px',
            background: 'var(--bg-card)',
            border: '1px solid var(--border-color)',
            display: 'flex',
            flexDirection: 'column',
            justify: 'space-between'
          }}
        >
          <div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 700, marginBottom: '1.5rem', color: 'var(--text-main)' }}>
              Important Test Instructions
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <div style={{ padding: '0.4rem', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', flexShrink: 0 }}>
                  <Clock size={18} />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 0.2rem', color: 'var(--text-main)' }}>Timed Assessment</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0, lineHeight: '1.5' }}>
                    The 60-minute timer will start immediately once you proceed to the test workspace.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <div style={{ padding: '0.4rem', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', flexShrink: 0 }}>
                  <Wifi size={18} />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 0.2rem', color: 'var(--text-main)' }}>Stable Internet Connection</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0, lineHeight: '1.5' }}>
                    Ensure your device remains connected to high-speed internet throughout the session.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <div style={{ padding: '0.4rem', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', flexShrink: 0 }}>
                  <Play size={18} />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 0.2rem', color: 'var(--text-main)' }}>Sample Test Recommendation</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0, lineHeight: '1.5' }}>
                    Click <strong>"Try Sample Test"</strong> below to answer 2 practice MCQs tailored for {track.title}.
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                <div style={{ padding: '0.4rem', borderRadius: '50%', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', flexShrink: 0 }}>
                  <HelpCircle size={18} />
                </div>
                <div>
                  <h4 style={{ fontSize: '0.95rem', fontWeight: 700, margin: '0 0 0.2rem', color: 'var(--text-main)' }}>Read FAQs & Guidelines</h4>
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0, lineHeight: '1.5' }}>
                    Do not refresh or leave the active tab during testing. Plagiarism is strictly monitored.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '2.5rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)' }}>
            <button
              onClick={() => setShowSampleModal(true)}
              className="btn btn-secondary"
              style={{ padding: '0.8rem 1.5rem', fontWeight: 600, flex: 1 }}
            >
              Try Sample Test
            </button>
            <button
              onClick={() => navigate(`/certifications/${track.id}/sections`)}
              className="btn btn-primary"
              style={{
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: '#ffffff',
                border: 'none',
                padding: '0.8rem 1.75rem',
                fontWeight: 700,
                display: 'inline-flex',
                alignItems: 'center',
                justify: 'center',
                gap: '0.5rem',
                flex: 1,
                boxShadow: '0 4px 14px rgba(16, 185, 129, 0.3)'
              }}
            >
              Continue <ArrowRight size={18} />
            </button>
          </div>
        </div>

      </div>

      {/* Sample MCQs Practice Modal */}
      {showSampleModal && (
        <div 
          style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0, 0, 0, 0.6)',
            backdropFilter: 'blur(5px)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justify: 'center',
            padding: '1.5rem'
          }}
        >
          <div 
            className="glass-panel"
            style={{
              width: '100%',
              maxWidth: '680px',
              maxHeight: '90vh',
              overflowY: 'auto',
              borderRadius: '24px',
              padding: '2.5rem',
              background: 'var(--bg-card)',
              border: '1px solid var(--border-color)',
              boxShadow: 'var(--shadow-xl)',
              position: 'relative'
            }}
          >
            {/* Modal Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid var(--border-color)', pb: '1rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                <div style={{ padding: '0.5rem', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
                  <Award size={22} />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.35rem', fontWeight: 800, margin: 0, color: 'var(--text-main)' }}>
                    Sample Practice Test
                  </h3>
                  <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                    2 Sample MCQs for {track.title}
                  </span>
                </div>
              </div>

              <button
                onClick={() => setShowSampleModal(false)}
                style={{
                  background: 'var(--bg-secondary-btn)',
                  border: '1px solid var(--border-color)',
                  color: 'var(--text-main)',
                  borderRadius: '50%',
                  width: '36px',
                  height: '36px',
                  display: 'flex',
                  alignItems: 'center',
                  justify: 'center',
                  cursor: 'pointer'
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* 2 Sample MCQs list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
              {sampleQuestions.map((qObj, qIdx) => {
                const selectedOpt = sampleAnswers[qIdx];
                const hasSelected = selectedOpt !== undefined;
                const isCorrect = selectedOpt === qObj.correct;

                return (
                  <div 
                    key={qIdx}
                    style={{
                      padding: '1.5rem',
                      borderRadius: '16px',
                      background: 'var(--bg-panel)',
                      border: '1px solid var(--border-color)'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.75rem' }}>
                      <span style={{ fontSize: '0.8rem', fontWeight: 800, color: '#10b981', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                        Sample Question {qIdx + 1} of 2
                      </span>
                    </div>

                    <h4 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: '1.25rem', lineHeight: '1.4' }}>
                      {qObj.q}
                    </h4>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                      {qObj.options.map((opt, optIdx) => {
                        const isThisSelected = selectedOpt === optIdx;
                        const optionLetter = String.fromCharCode(65 + optIdx);

                        return (
                          <div
                            key={optIdx}
                            onClick={() => handleSelectSampleOption(qIdx, optIdx)}
                            style={{
                              padding: '1rem 1.25rem',
                              borderRadius: '12px',
                              border: isThisSelected ? '2px solid #10b981' : '1px solid var(--border-color)',
                              background: isThisSelected ? 'rgba(16, 185, 129, 0.12)' : 'var(--bg-card)',
                              display: 'flex',
                              alignItems: 'center',
                              justify: 'space-between',
                              gap: '1rem',
                              cursor: 'pointer',
                              transition: 'all 0.2s ease'
                            }}
                          >
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                              <div
                                style={{
                                  width: '32px',
                                  height: '32px',
                                  borderRadius: '8px',
                                  background: isThisSelected ? '#10b981' : 'var(--bg-secondary-btn)',
                                  color: isThisSelected ? '#ffffff' : 'var(--text-main)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justify: 'center',
                                  fontWeight: 800,
                                  fontSize: '0.9rem',
                                  flexShrink: 0
                                }}
                              >
                                {optionLetter}
                              </div>
                              <span style={{ fontSize: '0.95rem', fontWeight: isThisSelected ? 700 : 500, color: 'var(--text-main)' }}>
                                {opt}
                              </span>
                            </div>

                            {isThisSelected && (
                              <CheckCircle2 size={20} color="#10b981" />
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Explanation Feedback */}
                    {hasSelected && (
                      <div 
                        style={{
                          marginTop: '1.25rem',
                          padding: '0.9rem 1.1rem',
                          borderRadius: '10px',
                          background: isCorrect ? 'rgba(16, 185, 129, 0.12)' : 'rgba(239, 68, 68, 0.12)',
                          border: isCorrect ? '1px solid rgba(16, 185, 129, 0.3)' : '1px solid rgba(239, 68, 68, 0.3)',
                          fontSize: '0.85rem',
                          color: 'var(--text-main)',
                          lineHeight: '1.5'
                        }}
                      >
                        <strong style={{ color: isCorrect ? '#10b981' : '#ef4444' }}>
                          {isCorrect ? '✓ Correct Answer!' : '✗ Incorrect Option'}
                        </strong>
                        <p style={{ margin: '0.25rem 0 0', color: 'var(--text-muted)' }}>
                          {qObj.explanation}
                        </p>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Modal Footer Controls */}
            <div style={{ marginTop: '2rem', paddingTop: '1.5rem', borderTop: '1px solid var(--border-color)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <button
                onClick={() => setSampleAnswers({})}
                className="btn btn-secondary"
                style={{ padding: '0.65rem 1.2rem', fontSize: '0.85rem' }}
              >
                Reset Sample Answers
              </button>

              <button
                onClick={() => {
                  setShowSampleModal(false);
                  navigate(`/certifications/${track.id}/sections`);
                }}
                className="btn btn-primary"
                style={{
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  padding: '0.65rem 1.5rem',
                  fontWeight: 700,
                  fontSize: '0.9rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.4rem'
                }}
              >
                Start Real Assessment <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
