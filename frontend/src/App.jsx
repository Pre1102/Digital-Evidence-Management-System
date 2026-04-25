import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import axios from 'axios';
import Dashboard from './components/Dashboard';
import Sidebar from './components/Sidebar';
import CaseAdd from './components/CaseAdd';
import EvidenceUpload from './components/EvidenceUpload';
import Records from './components/Records';
import EvidenceVerifyUpload from './components/EvidenceVerifyUpload';
import Login from './components/Login';
import Register from './components/Register';
import './index.css';

function App() {
  const [account, setAccount] = useState('');
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [role, setRole] = useState(localStorage.getItem('role'));

  // Role Mapping Configuration (as per spec)
  const WALLET_ROLES = {
    '0x645fd26eEDA2F192E5715DE16E69aEdec121164B': 'admin',
    '0x71C7656EC7ab88b098defB751B7401B5f6d8976F': 'officer',
    '0x3C44CdDdB6a900fa2b585dd299e03d12FA4293BC': 'viewer'
  };

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [token]);

  // Update role based on wallet connection (spec requirement)
  useEffect(() => {
    if (account && WALLET_ROLES[account]) {
      const newRole = WALLET_ROLES[account];
      if (newRole !== role) {
        setRole(newRole);
        localStorage.setItem('role', newRole);
      }
    }
  }, [account]);

  useEffect(() => {
    if (!window.ethereum) return;

    const refreshAccounts = async () => {
      try {
        const accounts = await window.ethereum.request({ method: 'eth_accounts' });
        if (accounts && accounts.length > 0) {
          setAccount(accounts[0]);
        } else {
          setAccount('');
        }
      } catch (error) {
        console.warn('Unable to read Ethereum accounts', error);
      }
    };

    refreshAccounts();

    const handleAccountsChanged = (accounts) => {
      if (accounts && accounts.length > 0) {
        setAccount(accounts[0]);
      } else {
        setAccount('');
      }
    };

    window.ethereum.on('accountsChanged', handleAccountsChanged);
    const handleChainChanged = () => window.location.reload();
    window.ethereum.on('chainChanged', handleChainChanged);

    return () => {
      if (window.ethereum.removeListener) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    setToken(null);
    setRole(null);
    setAccount('');
  };

  return (
    <Router>
      <div className="app-shell">
        {token ? (
          <Sidebar account={account} setAccount={setAccount} role={role} />
        ) : null}

        <div className={token ? 'main-panel' : 'auth-panel'}>
          {token ? (
            <div className="topbar">
              <div className="topbar-title">EviChain Secure Evidence Platform</div>
              <button className="logout-button" onClick={handleLogout}>Logout</button>
            </div>
          ) : null}

          <main className="page-content">
            <Routes>
              {!token ? (
                <>
                  <Route path="/login" element={<Login setToken={setToken} setRole={setRole} />} />
                  <Route path="/register" element={<Register />} />
                  <Route path="*" element={<Navigate to="/login" />} />
                </>
              ) : (
                <>
                  <Route path="/dashboard" element={<Dashboard account={account} role={role} />} />
                  <Route path="/records" element={<Records />} />
                {(role === 'admin' || role === 'officer') && (
                  <Route path="/upload" element={<EvidenceUpload account={account} setAccount={setAccount} />} />
                )}
                <Route path="/verify" element={<EvidenceVerifyUpload />} />
                <Route path="/cases" element={<Navigate to="/records" />} />
                <Route path="/verify-upload" element={<Navigate to="/verify" />} />
                {role === 'admin' && <Route path="/create-case" element={<CaseAdd />} />}
                <Route path="/" element={<Navigate to="/dashboard" />} />
                <Route path="*" element={<Navigate to="/dashboard" />} />
                </>
              )}
            </Routes>
          </main>
        </div>
      </div>
    </Router>
  );
}

export default App;
