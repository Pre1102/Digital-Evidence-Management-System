import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';

const AllCases = () => {
  const navigate = useNavigate();
  const [cases, setCases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchCases = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/case/all');
        setCases(res.data.data);
      } catch (err) {
        console.error(err);
        setError('Failed to fetch cases');
      } finally {
        setLoading(false);
      }
    };

    fetchCases();
  }, []);

  if (loading) return <div className="card">Loading cases...</div>;
  if (error) return <div className="card" style={{ color: 'red' }}>{error}</div>;

  return (
    <div className="card">
      <h2>All Cases</h2>
      {cases.length === 0 ? (
        <p>No cases found. Go ahead and create one!</p>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {cases.map((c) => (
            <div 
              key={c._id} 
              onClick={() => navigate(`/verify?caseId=${c.caseId}`)}
              style={{ 
                padding: '1rem', 
                border: '1px solid var(--border)', 
                borderRadius: '4px', 
                backgroundColor: 'var(--bg-color)',
                cursor: 'pointer',
                transition: 'border-color 0.2s'
              }}
              onMouseOver={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
              onMouseOut={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
            >
              <h3 style={{ marginTop: 0, color: 'var(--primary)', display: 'flex', justifyContent: 'space-between' }}>
                {c.caseId}
                <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {new Date(c.createdAt).toLocaleDateString()}
                </span>
              </h3>
              <p style={{ fontWeight: 'bold', margin: '0.5rem 0' }}>{c.title}</p>
              <p style={{ margin: 0, color: 'var(--text-muted)' }}>{c.description}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AllCases;
