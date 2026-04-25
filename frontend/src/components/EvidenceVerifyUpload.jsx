import React, { useState } from 'react';
import axios from 'axios';

const EvidenceVerifyUpload = () => {
  const [caseId, setCaseId] = useState('');
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('Upload evidence and verify against blockchain records.');
  const [matchResult, setMatchResult] = useState('');
  const [computedHash, setComputedHash] = useState('');
  const [storedHash, setStoredHash] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleVerifyUpload = async (e) => {
    e.preventDefault();
    if (!caseId || !file) {
      alert('Please provide Case ID and select a file');
      return;
    }

    setIsLoading(true);
    setMatchResult('');
    setStoredHash('');
    setStatus('Computing forensic hash and comparing with blockchain registry...');

    try {
      const formData = new FormData();
      formData.append('caseId', caseId);
      formData.append('file', file);

      const uploadRes = await axios.post('http://localhost:5000/api/evidence/verify-upload', formData);
      const { status: apiStatus, fileHash } = uploadRes.data;
      setComputedHash(fileHash);
      setMatchResult(apiStatus);
      setStatus('Local hash computed. Fetching stored evidence metadata...');

      try {
        const verifyRes = await axios.get(`http://localhost:5000/api/evidence/verify/${caseId}`);
        const evidence = verifyRes.data.data || [];
        const selected = evidence.find((item) => item.bcRecord.fileHash === fileHash) || evidence[0];
        setStoredHash(selected?.bcRecord?.fileHash || 'Not available');
      } catch (detailError) {
        console.warn('Could not retrieve stored hash', detailError);
        setStoredHash('Unavailable');
      }
    } catch (err) {
      console.error(err);
      setStatus('Verification failed: ' + (err.response?.data?.error || err.message));
      setMatchResult('ERROR ❌');
    } finally {
      setIsLoading(false);
    }
  };

  const isVerified = matchResult.includes('VERIFIED') || matchResult.includes('MATCH');

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <p className="eyebrow">Integrity Verification</p>
          <h1>Verify Evidence</h1>
          <p className="page-intro">Upload a file and compare its hash with the stored blockchain record for tamper detection.</p>
        </div>
      </div>

      <section className="section-card verify-card">
        <form className="verify-form" onSubmit={handleVerifyUpload}>
          <div className="form-group">
            <label>Case ID</label>
            <input type="text" value={caseId} onChange={(e) => setCaseId(e.target.value)} placeholder="Enter case ID" required />
          </div>

          <div className="form-group">
            <label>Evidence File</label>
            <input type="file" onChange={(e) => setFile(e.target.files[0])} required />
          </div>

          <button type="submit" className="primary-button" disabled={isLoading}>
            {isLoading ? 'Verifying...' : 'Verify File'}
          </button>
        </form>

        <div className="verify-summary">
          <div className="status-card">
            <span className={isVerified ? 'status-dot success' : 'status-dot danger'} />
            <div>
              <p>Status</p>
              <strong>{matchResult || 'Pending'}</strong>
            </div>
          </div>

          <div className="hash-card">
            <h3>Computed Hash</h3>
            <p className="break-text">{computedHash || 'Waiting for upload...'}</p>
          </div>

          <div className="hash-card">
            <h3>Stored Blockchain Hash</h3>
            <p className="break-text">{storedHash || 'Waiting for blockchain lookup...'}</p>
          </div>
        </div>

        <div className={isVerified ? 'result-box success' : 'result-box danger'}>
          <p>{status}</p>
        </div>
      </section>
    </div>
  );
};

export default EvidenceVerifyUpload;
