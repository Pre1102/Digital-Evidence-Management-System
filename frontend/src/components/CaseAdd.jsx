import React, { useState } from 'react';
import axios from 'axios';

const CaseAdd = () => {
  const [formData, setFormData] = useState({ caseId: '', title: '', description: '' });
  const [status, setStatus] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setStatus('Creating case...');
      await axios.post('http://localhost:5000/api/case/create', formData);
      setStatus('Case created successfully!');
      setFormData({ caseId: '', title: '', description: '' });
    } catch (err) {
      console.error(err);
      setStatus(err.response?.data?.error || 'Failed to create case');
    }
  };

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <p className="eyebrow">Case Management</p>
          <h1>Initialize Case Record</h1>
          <p className="page-intro">Create a unique case identifier to anchor digital evidence and maintain a secure chain of custody.</p>
        </div>
      </div>

      <div className="section-card" style={{ maxWidth: '800px' }}>
        <form onSubmit={handleSubmit} className="form-grid">
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '1.5rem' }}>
            <div className="form-group">
              <label>Case Identifier</label>
              <input 
                type="text" 
                name="caseId" 
                value={formData.caseId} 
                onChange={handleChange} 
                placeholder="e.g. CASE-2024-001" 
                required 
              />
              <span style={{ fontSize: '0.8rem', color: 'var(--muted)', marginTop: '0.5rem', display: 'block' }}>
                Unique system-wide identifier.
              </span>
            </div>
            <div className="form-group">
              <label>Case Title / Subject</label>
              <input 
                type="text" 
                name="title" 
                value={formData.title} 
                onChange={handleChange} 
                placeholder="Brief summary of the case" 
                required 
              />
            </div>
          </div>
          
          <div className="form-group full-width">
            <label>Detailed Description</label>
            <textarea 
              name="description" 
              value={formData.description} 
              onChange={handleChange} 
              rows="6" 
              placeholder="Provide comprehensive details about the investigation or purpose of this case record..."
            ></textarea>
          </div>
          
          <div className="form-actions" style={{ justifyContent: 'flex-start', marginTop: '1rem' }}>
            <button type="submit" className="primary-button" style={{ padding: '1rem 2.5rem' }}>
              Register Case
            </button>
          </div>
        </form>
        
        {status && (
          <div className={`status-message ${status.includes('successfully') ? 'success' : 'error'}`} style={{ marginTop: '2rem' }}>
            {status}
          </div>
        )}
      </div>
    </div>
  );
};

export default CaseAdd;
