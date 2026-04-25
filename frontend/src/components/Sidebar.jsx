import React from 'react';
import { NavLink } from 'react-router-dom';
import ConnectWallet from './ConnectWallet';

const navItems = [
  { label: 'Dashboard', path: '/dashboard', icon: '🏠' },
  { label: 'Upload Evidence', path: '/upload', icon: '📤' },
  { label: 'Records', path: '/records', icon: '📁' },
  { label: 'Verify', path: '/verify', icon: '🛡️' },
];

const Sidebar = ({ account, setAccount, role }) => {
  const walletLabel = account
    ? `${account.slice(0, 6)}...${account.slice(-4)}`
    : 'Wallet not connected';

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-mark">E</div>
        <div>
          <div className="brand-title">EviChain</div>
          <div className="brand-subtitle">Digital Evidence</div>
        </div>
      </div>

      {role !== 'viewer' && (
        <div className="sidebar-wallet-card">
          <div className="wallet-info-header">
            <span className="wallet-label">{account ? 'Live Connection' : 'Wallet Status'}</span>
            {role && (
              <span className={`role-badge ${role}`}>
                {role.toUpperCase()}
              </span>
            )}
          </div>
          <span className="wallet-value">{walletLabel}</span>
          
          {account && (
            <div className="demo-hint">
              Switch MetaMask account to change role
            </div>
          )}
          
          <div style={{ marginTop: '1rem' }}>
            <ConnectWallet account={account} setAccount={setAccount} />
          </div>
        </div>
      )}

      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}
          >
            <span className="sidebar-icon">{item.icon}</span>
            <span>{item.label}</span>
          </NavLink>
        ))}
        {role === 'admin' && (
          <NavLink
            to="/create-case"
            className={({ isActive }) => isActive ? 'sidebar-link active sidebar-link-secondary' : 'sidebar-link sidebar-link-secondary'}
          >
            <span className="sidebar-icon">📝</span>
            <span>Create Case</span>
          </NavLink>
        )}
      </nav>
    </aside>
  );
};

export default Sidebar;
