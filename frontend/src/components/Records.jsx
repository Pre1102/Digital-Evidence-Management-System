import React, { useEffect, useMemo, useState } from 'react';
import axios from 'axios';

const Records = () => {
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('date');
  const [selectedCase, setSelectedCase] = useState(null);
  const [details, setDetails] = useState([]);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [detailsError, setDetailsError] = useState('');

  useEffect(() => {
    const fetchCases = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/case/all');
        setCases(res.data.data || []);
      } catch (err) {
        console.error(err);
        setError('Unable to load records');
      } finally {
        setLoading(false);
      }
    };
    fetchCases();
  }, []);

  const filteredCases = useMemo(() => {
    return cases.filter((item) => {
      const text = `${item.caseId} ${item.title} ${item.description}`.toLowerCase();
      return text.includes(search.toLowerCase());
    }).sort((a, b) => {
      if (sort === 'date') return new Date(b.createdAt) - new Date(a.createdAt);
      return a.caseId.localeCompare(b.caseId);
    });
  }, [cases, search, sort]);

  const loadCaseDetails = async (caseId) => {
    setSelectedCase(caseId);
    setDetails([]);
    setDetailsError('');
    setDetailsLoading(true);
    try {
      const res = await axios.get(`http://localhost:5000/api/evidence/verify/${caseId}`);
      setDetails(res.data.data || []);
    } catch (err) {
      console.error(err);
      setDetailsError('Unable to load evidence details for this case');
    } finally {
      setDetailsLoading(false);
    }
  };

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <p className="eyebrow">Evidence Records</p>
          <h1>Auditable Case and Blockchain Records</h1>
        </div>
      </div>

      <section className="section-card">
        <div className="section-head">
          <div>
            <h2>Case Registry</h2>
            <p>Sortable, searchable case overview.</p>
          </div>
          <div className="record-filters">
            <input
              className="input-search"
              placeholder="Search cases..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select value={sort} onChange={(e) => setSort(e.target.value)}>
              <option value="date">Sort by Date</option>
              <option value="case">Sort by Case ID</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="info-card">Loading records...</div>
        ) : error ? (
          <div className="info-card error">{error}</div>
        ) : (
          <div className="records-table-wrapper">
            <table className="records-table">
              <thead>
                <tr>
                  <th>Case ID</th>
                  <th>Title</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCases.map((item) => (
                  <tr key={item._id} className={selectedCase === item.caseId ? 'selected-row' : ''}>
                    <td>{item.caseId}</td>
                    <td>{item.title}</td>
                    <td>{new Date(item.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button className="link-button" onClick={() => loadCaseDetails(item.caseId)}>
                        View Evidence
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedCase && (
        <section className="section-card">
          <div className="section-head">
            <div>
              <h2>Evidence Details for {selectedCase}</h2>
              <p>Blockchain-backed evidence and verification metadata.</p>
            </div>
          </div>

          {detailsLoading ? (
            <div className="info-card">Loading evidence details...</div>
          ) : detailsError ? (
            <div className="info-card error">{detailsError}</div>
          ) : details.length === 0 ? (
            <div className="info-card">No blockchain evidence found for this case.</div>
          ) : (
            <div className="records-table-wrapper" style={{ marginTop: '1.5rem' }}>
              <table className="records-table">
                <thead>
                  <tr>
                    <th>
                      <div className="header-with-help">
                        Evidence CID
                        <span className="help-icon" data-tooltip="The permanent IPFS address of the file. Guaranteed to never change for this specific file version.">ⓘ</span>
                      </div>
                    </th>
                    <th>
                      <div className="header-with-help">
                        Forensic Hash
                        <span className="help-icon" data-tooltip="The unique digital fingerprint (SHA-256) of the file. Proves the data has not been tampered with.">ⓘ</span>
                      </div>
                    </th>
                    <th>
                      <div className="header-with-help">
                        Uploader Wallet
                        <span className="help-icon" data-tooltip="The cryptographic identity of the officer who registered this evidence.">ⓘ</span>
                      </div>
                    </th>
                    <th>Timestamp</th>
                    <th>Audit Trail</th>
                    <th>Integrity</th>
                  </tr>
                </thead>
                <tbody>
                  {details.map((item, index) => (
                    <tr key={index}>
                      <td>
                        <a 
                          href={`https://gateway.pinata.cloud/ipfs/${item.bcRecord.cid}`} 
                          target="_blank" 
                          rel="noreferrer"
                          title={item.bcRecord.cid}
                          className="mono-text"
                        >
                          {item.bcRecord.cid.slice(0, 10)}...{item.bcRecord.cid.slice(-6)}
                        </a>
                      </td>
                      <td className="mono-text" title={item.bcRecord.fileHash}>
                        {item.bcRecord.fileHash.slice(0, 12)}...{item.bcRecord.fileHash.slice(-8)}
                      </td>
                      <td className="mono-text" title={item.bcRecord.uploader}>
                        {item.bcRecord.uploader.slice(0, 6)}...{item.bcRecord.uploader.slice(-4)}
                      </td>
                      <td style={{ fontSize: '0.9rem', color: 'var(--muted)' }}>
                        {new Date(item.bcRecord.timestamp).toLocaleString()}
                      </td>
                      <td>
                        {item.dbRecord.transactionHash ? (
                          <a 
                            href={`https://amoy.polygonscan.com/tx/${item.dbRecord.transactionHash}`} 
                            target="_blank" 
                            rel="noreferrer"
                            className="link-button"
                            style={{ fontSize: '0.8rem' }}
                          >
                            View on PolyScan
                          </a>
                        ) : (
                          <span style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>No Hash Found</span>
                        )}
                      </td>
                      <td>
                        <span className={`status-badge ${item.status === 'MATCH' ? 'verified' : 'mismatch'}`}>
                          {item.status === 'MATCH' ? '✓ VERIFIED' : '⚠ MISMATCH'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}
    </div>
  );
};

export default Records;
