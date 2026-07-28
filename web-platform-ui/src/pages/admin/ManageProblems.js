import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Plus, Edit, Trash2, X, AlertCircle, FileText, Code2, Database } from 'lucide-react';

export default function ManageProblems() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  
  // Modals & Form States
  const [modalOpen, setModalOpen] = useState(false);
  const [editingProblem, setEditingProblem] = useState(null); // null means "Create" mode
  const [formError, setFormError] = useState('');
  const [formTab, setFormTab] = useState('info'); // 'info', 'samples', 'testcases'

  // Form Fields
  const [title, setTitle] = useState('');
  const [difficulty, setDifficulty] = useState('Easy');
  const [tags, setTags] = useState('');
  const [description, setDescription] = useState('');
  const [constraints, setConstraints] = useState('');
  const [sampleInput, setSampleInput] = useState('');
  const [sampleOutput, setSampleOutput] = useState('');
  const [explanation, setExplanation] = useState('');
  const [hints, setHints] = useState('');
  const [visibleTestCases, setVisibleTestCases] = useState('[]');
  const [hiddenTestCases, setHiddenTestCases] = useState('[]');

  // Dynamic Sample Input & Output Pairs
  const [samplePairs, setSamplePairs] = useState([
    { input: '', output: '', explanation: '' }
  ]);

  const handleAddSamplePair = () => {
    setSamplePairs(prev => [...prev, { input: '', output: '', explanation: '' }]);
  };

  const handleRemoveSamplePair = (index) => {
    if (samplePairs.length <= 1) return;
    const updated = samplePairs.filter((_, idx) => idx !== index);
    setSamplePairs(updated);
    if (updated[0]) {
      setSampleInput(updated[0].input);
      setSampleOutput(updated[0].output);
      setExplanation(updated[0].explanation);
    }
  };

  const handleSamplePairChange = (index, field, value) => {
    const updated = [...samplePairs];
    updated[index][field] = value;
    setSamplePairs(updated);

    if (index === 0) {
      if (field === 'input') setSampleInput(value);
      if (field === 'output') setSampleOutput(value);
      if (field === 'explanation') setExplanation(value);
    }

    // Auto sync to visibleTestCases JSON format
    const jsonTestCases = updated.map(p => ({ input: p.input, output: p.output }));
    setVisibleTestCases(JSON.stringify(jsonTestCases, null, 2));
  };

  const fetchProblems = async () => {
    setLoading(true);
    let loadedProblems = [];
    try {
      const response = await axios.get('http://localhost:8080/api/problems');
      loadedProblems = Array.isArray(response.data) ? response.data : (response.data?.content || []);
    } catch (err) {
      console.warn("Could not load problems from API, reading local storage", err);
    }

    if (loadedProblems.length === 0) {
      const savedLocal = localStorage.getItem('admin_problems');
      if (savedLocal !== null) {
        loadedProblems = JSON.parse(savedLocal);
      } else {
        loadedProblems = [];
        localStorage.setItem('admin_problems', JSON.stringify([]));
      }
    }

    setProblems(loadedProblems);
    setLoading(false);
  };

  useEffect(() => {
    fetchProblems();
  }, []);

  const handleOpenCreateModal = () => {
    setEditingProblem(null);
    setFormError('');
    setFormTab('info');
    
    // Clear forms
    setTitle('');
    setDifficulty('Easy');
    setTags('');
    setDescription('');
    setConstraints('');
    setSampleInput('');
    setSampleOutput('');
    setExplanation('');
    setHints('');
    setVisibleTestCases('[\n  {\n    "input": "",\n    "output": ""\n  }\n]');
    setHiddenTestCases('[\n  {\n    "input": "",\n    "output": ""\n  }\n]');
    
    setSamplePairs([
      { input: '', output: '', explanation: '' }
    ]);
    
    setModalOpen(true);
  };

  const handleOpenEditModal = (problem) => {
    setEditingProblem(problem);
    setFormError('');
    setFormTab('info');

    // Populate fields
    setTitle(problem.title || '');
    setDifficulty(problem.difficulty || 'Easy');
    setTags(problem.tags || '');
    setDescription(problem.description || '');
    setConstraints(problem.constraints || '');
    setSampleInput(problem.sampleInput || '');
    setSampleOutput(problem.sampleOutput || '');
    setExplanation(problem.explanation || '');
    setHints(problem.hints || '');
    setVisibleTestCases(problem.visibleTestCases ? JSON.stringify(JSON.parse(problem.visibleTestCases), null, 2) : '[]');
    setHiddenTestCases(problem.hiddenTestCases ? JSON.stringify(JSON.parse(problem.hiddenTestCases), null, 2) : '[]');

    let pairs = [];
    try {
      if (problem.visibleTestCases) {
        const parsed = JSON.parse(problem.visibleTestCases);
        if (Array.isArray(parsed) && parsed.length > 0) {
          pairs = parsed.map(item => ({ input: item.input || '', output: item.output || '', explanation: item.explanation || '' }));
        }
      }
    } catch (e) {}

    if (pairs.length === 0) {
      pairs = [{ input: problem.sampleInput || '', output: problem.sampleOutput || '', explanation: problem.explanation || '' }];
    }
    setSamplePairs(pairs);

    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setEditingProblem(null);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this problem?")) return;
    try {
      await axios.delete(`http://localhost:8080/api/problems/${id}`);
    } catch (err) {
      console.warn("Delete API failed, removing locally...", err);
    }
    const updated = problems.filter(p => p.id !== id);
    setProblems(updated);
    localStorage.setItem('admin_problems', JSON.stringify(updated));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    // Quick JSON check
    try {
      JSON.parse(visibleTestCases);
      JSON.parse(hiddenTestCases);
    } catch (err) {
      setFormError("Invalid JSON structure in Visible or Hidden Test Cases.");
      setFormTab('testcases');
      return;
    }

    const payload = {
      title,
      difficulty,
      tags,
      description,
      constraints,
      sampleInput,
      sampleOutput,
      explanation,
      hints,
      visibleTestCases: JSON.stringify(JSON.parse(visibleTestCases)),
      hiddenTestCases: JSON.stringify(JSON.parse(hiddenTestCases))
    };

    let updatedList = [];
    try {
      if (editingProblem) {
        await axios.put(`http://localhost:8080/api/problems/${editingProblem.id}`, payload);
        updatedList = problems.map(p => p.id === editingProblem.id ? { ...p, ...payload } : p);
      } else {
        const res = await axios.post('http://localhost:8080/api/problems', payload);
        const newObj = res.data?.id ? res.data : { id: Date.now(), ...payload };
        updatedList = [...problems, newObj];
      }
    } catch (err) {
      console.warn("Save API failed, updating local state...", err);
      if (editingProblem) {
        updatedList = problems.map(p => p.id === editingProblem.id ? { ...p, ...payload } : p);
      } else {
        updatedList = [...problems, { id: Date.now(), ...payload }];
      }
    }

    setProblems(updatedList);
    localStorage.setItem('admin_problems', JSON.stringify(updatedList));
    handleCloseModal();
  };

  const filteredProblems = problems.filter(problem =>
    problem.title?.toLowerCase().includes(search.toLowerCase()) ||
    problem.tags?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-container fade-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <div>
          <h1 style={{ fontSize: '1.75rem', fontWeight: 700, marginBottom: '0.5rem' }}>Manage Coding Problems</h1>
          <p style={{ color: 'var(--text-muted)' }}>Publish new challenges, revise constraints, or delete coding questions.</p>
        </div>
        <button onClick={handleOpenCreateModal} className="btn btn-primary" style={{ gap: '0.4rem' }}>
          <Plus size={18} /> Add Problem
        </button>
      </div>

      {/* Toolbar */}
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '2rem' }}>
        <input
          type="text"
          className="form-input"
          placeholder="Search problems by name or tags..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Problems table */}
      <div className="glass-panel" style={{ overflow: 'hidden' }}>
        {loading ? (
          <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>Refreshing problems list...</p>
        ) : filteredProblems.length === 0 ? (
          <p style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-muted)' }}>No problems matching search criteria.</p>
        ) : (
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th style={{ width: '80px' }}>ID</th>
                  <th>Title</th>
                  <th>Difficulty</th>
                  <th>Tags</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProblems.map((p) => (
                  <tr key={p.id}>
                    <td style={{ color: 'var(--text-muted)' }}>#{p.id}</td>
                    <td style={{ fontWeight: 600 }}>{p.title}</td>
                    <td>
                      <span className={`pill ${
                        p.difficulty === 'Easy' ? 'pill-easy' : 
                        p.difficulty === 'Medium' ? 'pill-medium' : 'pill-hard'
                      }`}>{p.difficulty}</span>
                    </td>
                    <td>{p.tags || 'None'}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'flex-end' }}>
                        <button onClick={() => handleOpenEditModal(p)} className="btn btn-secondary btn-sm" style={{ padding: '0.4rem' }}>
                          <Edit size={14} />
                        </button>
                        <button onClick={() => handleDelete(p.id)} className="btn btn-danger btn-sm" style={{ padding: '0.4rem' }}>
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Form Modal */}
      {modalOpen && (
        <div className="modal-overlay">
          <form onSubmit={handleSubmit} className="glass-panel modal-content" style={{ maxWidth: '750px', width: '100%' }}>
            <button type="button" className="modal-close" onClick={handleCloseModal}>
              <X size={20} />
            </button>

            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '1.5rem' }}>
              {editingProblem ? `Edit Problem: ${title}` : 'Add New Problem'}
            </h2>

            {formError && (
              <div style={{ background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.2)', color: 'var(--color-danger)', padding: '0.75rem 1rem', borderRadius: '8px', fontSize: '0.85rem', marginBottom: '1.25rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <AlertCircle size={16} /> {formError}
              </div>
            )}

            {/* Tab navigation */}
            <div style={{ display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.75rem', marginBottom: '1.5rem' }}>
              <button 
                type="button"
                onClick={() => setFormTab('info')}
                style={{
                  background: formTab === 'info' ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                  border: 'none',
                  color: formTab === 'info' ? 'var(--text-main)' : 'var(--text-muted)',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  padding: '0.4rem 1rem',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}
              >
                <FileText size={14} /> General Info
              </button>
              <button 
                type="button"
                onClick={() => setFormTab('samples')}
                style={{
                  background: formTab === 'samples' ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                  border: 'none',
                  color: formTab === 'samples' ? 'var(--text-main)' : 'var(--text-muted)',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  padding: '0.4rem 1rem',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}
              >
                <Code2 size={14} /> Sample Inputs
              </button>
              <button 
                type="button"
                onClick={() => setFormTab('testcases')}
                style={{
                  background: formTab === 'testcases' ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                  border: 'none',
                  color: formTab === 'testcases' ? 'var(--text-main)' : 'var(--text-muted)',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: 600,
                  padding: '0.4rem 1rem',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.25rem'
                }}
              >
                <Database size={14} /> JSON Test Cases
              </button>
            </div>

            {/* TAB CONTENT: GENERAL INFO */}
            {formTab === 'info' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Problem Title</label>
                    <input type="text" className="form-input" value={title} onChange={(e) => setTitle(e.target.value)} required />
                  </div>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label">Difficulty</label>
                    <select className="form-select" value={difficulty} onChange={(e) => setDifficulty(e.target.value)}>
                      <option value="Easy">Easy</option>
                      <option value="Medium">Medium</option>
                      <option value="Hard">Hard</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Tags (comma-separated)</label>
                  <input type="text" className="form-input" placeholder="e.g. Array, Dynamic Programming, Math" value={tags} onChange={(e) => setTags(e.target.value)} />
                </div>

                <div className="form-group">
                  <label className="form-label">Description (Markdown supported)</label>
                  <textarea className="form-textarea" value={description} onChange={(e) => setDescription(e.target.value)} required />
                </div>

                <div className="form-group">
                  <label className="form-label">Constraints</label>
                  <textarea className="form-textarea" style={{ minHeight: '80px' }} value={constraints} onChange={(e) => setConstraints(e.target.value)} />
                </div>

                <div className="form-group">
                  <label className="form-label">Hints (Optional, separate multiple hints with '||')</label>
                  <textarea className="form-textarea" style={{ minHeight: '80px' }} placeholder="e.g. Try sorting the array. || Use a hash map to look up items in O(1)." value={hints} onChange={(e) => setHints(e.target.value)} />
                </div>
              </div>
            )}

            {/* TAB CONTENT: SAMPLES */}
            {formTab === 'samples' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <h4 style={{ fontSize: '0.95rem', fontWeight: 700, margin: 0 }}>Sample Test Cases (Input & Output Pairs)</h4>
                    <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: '0.2rem 0 0 0' }}>
                      Define sample test cases for problem solvers to test their solutions against.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddSamplePair}
                    className="btn btn-primary btn-sm"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.3rem', background: 'linear-gradient(135deg, #22c55e, #16a34a)' }}
                  >
                    <Plus size={14} /> Add Sample Input & Output
                  </button>
                </div>

                {samplePairs.map((pair, index) => (
                  <div 
                    key={index}
                    style={{
                      border: '1px solid var(--border-color)',
                      borderRadius: '8px',
                      padding: '1.25rem',
                      background: 'rgba(0, 0, 0, 0.15)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '1rem',
                      position: 'relative'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px dashed var(--border-color)', paddingBottom: '0.5rem' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.85rem', color: 'var(--color-primary)' }}>
                        Case {index + 1}
                      </span>
                      {samplePairs.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveSamplePair(index)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--color-danger)',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.2rem'
                          }}
                        >
                          <Trash2 size={14} /> Remove Pair
                        </button>
                      )}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" style={{ fontSize: '0.8rem' }}>Sample Input *</label>
                        <textarea
                          className="form-textarea"
                          style={{ minHeight: '70px', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}
                          placeholder="e.g. nums = [2,7,11,15], target = 9"
                          value={pair.input}
                          onChange={(e) => handleSamplePairChange(index, 'input', e.target.value)}
                        />
                      </div>
                      <div className="form-group" style={{ marginBottom: 0 }}>
                        <label className="form-label" style={{ fontSize: '0.8rem' }}>Sample Output *</label>
                        <textarea
                          className="form-textarea"
                          style={{ minHeight: '70px', fontFamily: 'var(--font-mono)', fontSize: '0.85rem' }}
                          placeholder="e.g. [0,1]"
                          value={pair.output}
                          onChange={(e) => handleSamplePairChange(index, 'output', e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontSize: '0.8rem' }}>Explanation (Optional)</label>
                      <textarea
                        className="form-textarea"
                        style={{ minHeight: '60px', fontSize: '0.85rem' }}
                        placeholder="e.g. Because nums[0] + nums[1] == 9, we return [0, 1]."
                        value={pair.explanation}
                        onChange={(e) => handleSamplePairChange(index, 'explanation', e.target.value)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB CONTENT: JSON TEST CASES */}
            {formTab === 'testcases' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
                <div className="form-group">
                  <label className="form-label">Visible Test Cases (JSON format array of objects)</label>
                  <textarea 
                    className="form-textarea" 
                    style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', minHeight: '140px' }} 
                    value={visibleTestCases} 
                    onChange={(e) => setVisibleTestCases(e.target.value)} 
                  />
                  <small style={{ color: 'var(--text-muted)' }}>Format: [&#123; "input": "...", "output": "..." &#125;]</small>
                </div>

                <div className="form-group">
                  <label className="form-label">Hidden Test Cases (JSON format array of objects for grading)</label>
                  <textarea 
                    className="form-textarea" 
                    style={{ fontFamily: 'var(--font-mono)', fontSize: '0.85rem', minHeight: '140px' }} 
                    value={hiddenTestCases} 
                    onChange={(e) => setHiddenTestCases(e.target.value)} 
                  />
                  <small style={{ color: 'var(--text-muted)' }}>Used by testing grader scripts.</small>
                </div>
              </div>
            )}

            {/* Actions */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem', borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem' }}>
              <button type="button" onClick={handleCloseModal} className="btn btn-secondary">
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                {editingProblem ? 'Update Problem' : 'Publish Problem'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
