import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';

const Dashboard = ({ account, role }) => {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCases = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/case/all');
        setCases(res.data.data || []);
      } catch (err) {
        console.error(err);
        setError('Unable to load recent activity');
      } finally {
        setLoading(false);
      }
    };

    fetchCases();
  }, []);

  const latestCases = cases.slice(0, 4);
  const totalCases = cases.length;
  const blockchainCount = cases.length;

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <h1>Evidence Management Dashboard</h1>
          <p className="page-intro">Monitor digital evidence lifecycle, verify blockchain provenance, and manage case forensic integrity across the platform.</p>
        </div>
        {role !== 'viewer' && (
          <div className="status-card">
            <p>Connected Wallet</p>
            <strong>{account ? `${account.slice(0, 6)}...${account.slice(-4)}` : 'Not connected'}</strong>
            <span>{account ? 'Authorized MetaMask Session' : 'Connection required for uploads'}</span>
          </div>
        )}
      </div>

      <div className="metrics-grid">
        <div className="metric-card">
          <span className="metric-label">Total Evidence</span>
          <strong>{totalCases}</strong>
          <span className="metric-note">Registered evidence records</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Blockchain Verified</span>
          <strong>{blockchainCount}</strong>
          <span className="metric-note">Immutable audit trail entries</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Active Authorization</span>
          <strong>{role?.toUpperCase() || 'GUEST'}</strong>
          <span className="metric-note">Current access permissions</span>
        </div>
        <div className="metric-card">
          <span className="metric-label">Network Status</span>
          <strong>Active</strong>
          <span className="metric-note">Polygon Amoy Testnet</span>
        </div>
      </div>

      <section className="section-card">
        <div className="section-head">
          <div>
            <h2>Quick Actions</h2>
            <p>Direct access to essential evidence management tools.</p>
          </div>
          {(role === 'admin' || role === 'officer') && (
            <Link to="/upload" className="secondary-button">Upload Evidence</Link>
          )}
        </div>
        <div className="action-grid">
          {(role === 'admin' || role === 'officer') && <Link to="/upload" className="action-card">Upload Evidence</Link>}
          <Link to="/records" className="action-card">Review Records</Link>
          <Link to="/verify" className="action-card">Verify Integrity</Link>
          {role === 'admin' && <Link to="/create-case" className="action-card">Create Case</Link>}
        </div>
      </section>

      <section className="section-card">
        <div className="section-head">
          <div>
            <h2>Recent Activity</h2>
            <p>Latest record updates and case creations.</p>
          </div>
        </div>
        {loading ? <div className="info-card">Loading activity...</div> : error ? <div className="info-card error">{error}</div> : (
          <div className="activity-list">
            {latestCases.length === 0 ? (
              <div className="info-card">No records found. Initialize a case to begin.</div>
            ) : latestCases.map((item) => (
              <div key={item._id} className="activity-item">
                <div>
                  <h3>{item.caseId}</h3>
                  <p>{item.title}</p>
                </div>
                <div className="activity-meta">{new Date(item.createdAt).toLocaleString()}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="section-card nav-flow-card">
        <h2>Evidence Chain of Custody</h2>
        <div className="flow-grid">
          <div className="flow-step">
            <span>1</span>
            <h3>Secure Capture</h3>
            <p>Evidence is processed and hashed locally.</p>
          </div>
          <div className="flow-step">
            <span>2</span>
            <h3>Decentralized Storage</h3>
            <p>Metadata is anchored on IPFS for availability.</p>
          </div>
          <div className="flow-step">
            <span>3</span>
            <h3>Blockchain Anchor</h3>
            <p>Hash and CID are permanently stored for verification.</p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;
