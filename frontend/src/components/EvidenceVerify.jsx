import React, { useState } from 'react';
import axios from 'axios';
import { useLocation } from 'react-router-dom';

const EvidenceVerify = () => {
  const location = useLocation();
  const queryParams = new URLSearchParams(location.search);
  const initialCaseId = queryParams.get('caseId') || '';

  const [caseId, setCaseId] = useState(initialCaseId);
  const [verificationResults, setVerificationResults] = useState([]);
  const [status, setStatus] = useState('');
  const [isVerifying, setIsVerifying] = useState(false);

  const handleVerify = async (e) => {
    e.preventDefault();
    try {
      setIsVerifying(true);
      setStatus('Backend is contacting IPFS and Blockchain for full zero-trust verification...');
      const res = await axios.get(`http://localhost:5000/api/evidence/verify/${caseId}`);
      setVerificationResults(res.data.data);
      setStatus('Verification complete.');
    } catch (err) {
      console.error(err);
      setStatus('Verification failed: ' + (err.response?.data?.error || err.message));
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="card">
      <h2>Verify Evidence</h2>
      <form onSubmit={handleVerify} className="form-group">
        <label>Case ID</label>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <input type="text" value={caseId} style={{ flex: 1 }} onChange={(e) => setCaseId(e.target.value)} required />
          <button type="submit" className="btn" disabled={isVerifying}>
             {isVerifying ? 'Verifying...' : 'Verify'}
          </button>
        </div>
      </form>
      {status && <p style={{ marginBottom: '1rem' }}>{status}</p>}
      
      {verificationResults.length > 0 && (
        <div style={{ marginTop: '2rem' }}>
          <h3>Full Verification Results</h3>
          {verificationResults.map((result, i) => (
            <div key={i} style={{ padding: '1rem', border: '1px solid var(--border)', marginBottom: '1rem', borderRadius: '4px',
              background: result.status === 'MATCH' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
              borderColor: result.status === 'MATCH' ? 'var(--success)' : '#ef4444'
            }}>
              <h4 style={{marginTop: 0, color: result.status === 'MATCH' ? 'var(--success)' : '#ef4444'}}>
                {result.status === 'MATCH' ? '✓ INTEGRITY VERIFIED (MATCH)' : '⚠ INTEGRITY FAILED (TAMPERED)'}
              </h4>
              
              <p><strong>File Name:</strong> {result.dbRecord.fileName}</p>
              <p><strong>CID:</strong> <a href={`https://gateway.pinata.cloud/ipfs/${result.dbRecord.cid}`} target="_blank" rel="noreferrer" style={{color: 'var(--primary)'}}>{result.dbRecord.cid}</a></p>
              <p><strong>SHA-256 Hash:</strong> <span style={{ wordBreak: 'break-all' }}>{result.dbRecord.fileHash}</span></p>
              <p><strong>Transaction:</strong> <a href={`https://amoy.polygonscan.com/tx/${result.dbRecord.transactionHash}`} target="_blank" rel="noreferrer" style={{color: 'var(--primary)'}}>{result.dbRecord.transactionHash}</a></p>
              
              {result.status === 'TAMPERED' && (
                <div style={{marginTop: '1rem', color: '#ef4444'}}>
                  <strong>Tamper Details:</strong>
                  <ul>
                    {result.details.map((detail, idx) => <li key={idx}>{detail}</li>)}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default EvidenceVerify;
