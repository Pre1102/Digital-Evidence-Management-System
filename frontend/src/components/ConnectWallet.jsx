import React, { useState } from 'react';

const ConnectWallet = ({ account, setAccount }) => {
  const [connecting, setConnecting] = useState(false);

  const switchNetwork = async () => {
    if (!window.ethereum) {
      throw new Error('MetaMask is not installed');
    }

    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: '0x13882' }], // Polygon Amoy
      });
    } catch (switchError) {
      if (switchError.code === 4902) {
        await window.ethereum.request({
          method: 'wallet_addEthereumChain',
          params: [{
            chainId: '0x13882',
            chainName: 'Polygon Amoy Testnet',
            nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
            rpcUrls: ['https://rpc-amoy.polygon.technology/'],
            blockExplorerUrls: ['https://amoy.polygonscan.com/']
          }]
        });
      } else {
        throw switchError;
      }
    }
  };

  const connect = async () => {
    if (!window.ethereum) {
      alert('Please install MetaMask to continue');
      return;
    }

    setConnecting(true);
    try {
      await switchNetwork();
      
      // Force manual account selection popup
      await window.ethereum.request({
        method: 'wallet_requestPermissions',
        params: [{ eth_accounts: {} }]
      });

      const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
      if (accounts && accounts.length > 0) {
        setAccount(accounts[0]);
      }
    } catch (err) {
      console.error('Wallet connection error:', err);
      if (err.code === 4001) {
        alert('Wallet connection rejected');
      } else {
        alert(err.message || 'Unable to connect wallet');
      }
    } finally {
      setConnecting(false);
    }
  };

  return (
    <div className="connect-wallet-wrapper" style={{ width: '100%' }}>
      {!account || connecting ? (
        <button 
          className="primary-button connect-wallet-button" 
          onClick={connect} 
          disabled={connecting}
          style={{ width: '100%', fontSize: '0.9rem', padding: '0.75rem' }}
        >
          {connecting ? (
            <>
              <span className="spinner"></span>
              Connecting...
            </>
          ) : (
            'Connect MetaMask'
          )}
        </button>
      ) : (
        <button 
          className="secondary-button connect-wallet-button" 
          onClick={connect}
          style={{ width: '100%', fontSize: '0.8rem', padding: '0.6rem' }}
        >
          🔄 Change Wallet
        </button>
      )}
    </div>
  );
};

export default ConnectWallet;
