import React, { useState } from 'react';
import axios from 'axios';
import { BrowserProvider, Contract, parseUnits } from 'ethers';
import ConnectWallet from './ConnectWallet';

const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || '';
const ABI = [
  'function uploadEvidence(string memory caseId, string memory fileHash, string memory cid) public'
];
const EvidenceUpload = ({ account, setAccount }) => {
  const [caseId, setCaseId] = useState('');
  const [file, setFile] = useState(null);
  const [statusMessage, setStatusMessage] = useState('Select a file or drag it into the upload area to begin.');
  const [step, setStep] = useState('idle');
  const [preparedData, setPreparedData] = useState(null);
  const [result, setResult] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const activeAccount = account;

  const handleDrop = (event) => {
    event.preventDefault();
    const droppedFile = event.dataTransfer.files[0];
    if (droppedFile) {
      setFile(droppedFile);
      setStatusMessage(`File ready: ${droppedFile.name}`);
      setStep('idle');
      setResult(null);
      setPreparedData(null);
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
  };

  const handleUpload = async (event) => {
    event.preventDefault();
    if (!caseId || !file) {
      alert('Please enter a Case ID and select a file.');
      return;
    }

    if (!account) {
      alert('Please connect your wallet to upload evidence.');
      return;
    }

    setIsLoading(true);
    setStatusMessage('Uploading to IPFS and generating forensic hash...');
    setStep('uploading');
    setResult(null);

    try {
      const formData = new FormData();
      formData.append('caseId', caseId);
      formData.append('file', file);
      formData.append('uploader', activeAccount);

      const response = await axios.post('http://localhost:5000/api/evidence/upload', formData);
      const { cid, fileHash, evidenceId } = response.data;

      setPreparedData({ cid, fileHash, evidenceId });
      setStatusMessage('IPFS upload complete. Forensic hash generated successfully.');
      setStep('ready');
    } catch (error) {
      console.error(error);
      setStatusMessage('Upload failed: ' + (error.response?.data?.details || error.response?.data?.error || error.message));
      setStep('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleStoreOnBlockchain = async () => {
    if (!preparedData) {
      return;
    }

    if (!account) {
      alert('Please connect your wallet to store evidence on the blockchain.');
      return;
    }

    setIsLoading(true);
    setStep('blockchain');
    setStatusMessage('Anchoring evidence metadata on blockchain...');

    try {
      const provider = new BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new Contract(CONTRACT_ADDRESS, ABI, signer);
      const tx = await contract.uploadEvidence(caseId, preparedData.fileHash, preparedData.cid, {
        maxFeePerGas: parseUnits('40', 'gwei'),
        maxPriorityFeePerGas: parseUnits('40', 'gwei')
      });

      setStatusMessage(`Transaction pending: ${tx.hash}`);
      const receipt = await tx.wait();
      const block = await provider.getBlock(receipt.blockNumber);

      await axios.put('http://localhost:5000/api/evidence/update-tx', {
        evidenceId: preparedData.evidenceId,
        transactionHash: tx.hash,
        uploader: activeAccount
      });

      setResult({
        cid: preparedData.cid,
        fileHash: preparedData.fileHash,
        transactionHash: tx.hash,
        blockTimestamp: new Date(block.timestamp * 1000).toLocaleString()
      });
      setStatusMessage('Evidence anchored and audit trail updated successfully.');
      setStep('success');
    } catch (error) {
      console.error(error);
      setStatusMessage('Blockchain operation failed: ' + (error.response?.data?.details || error.response?.data?.error || error.message));
      setStep('error');
    } finally {
      setIsLoading(false);
    }
  };

  const progressValue = {
    idle: 10,
    uploading: 35,
    ready: 55,
    blockchain: 80,
    success: 100,
    error: 100
  }[step];

  if (!account) {
    return (
      <div className="page-shell">
        <div className="section-card" style={{ textAlign: 'center', padding: '4rem 2rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: '1.5rem' }}>🔐</div>
          <h2>Action Required: Connect Wallet</h2>
          <p style={{ color: 'var(--muted)', marginBottom: '2rem', maxWidth: '400px', margin: '0 auto 2rem' }}>
            To anchor forensic evidence on the blockchain, you must authorize this session with your MetaMask wallet.
          </p>
          <ConnectWallet account={account} setAccount={setAccount} />
        </div>
      </div>
    );
  }

  return (
    <div className="page-shell">
      <div className="page-header">
        <div>
          <p className="eyebrow">Secure Evidence Onboarding</p>
          <h1>Upload Evidence</h1>
        </div>
      </div>

      <section className="section-card upload-card">
        <div className="upload-grid">
          <div className="upload-dropzone" onDrop={handleDrop} onDragOver={handleDragOver}>
            <div className="upload-drop-text">
              <strong>Drag & drop evidence file here</strong>
              <span>Or click to select a file</span>
            </div>
            <input
              type="file"
              className="file-input"
              onChange={(e) => {
                setFile(e.target.files[0]);
                setStatusMessage(`File ready: ${e.target.files[0]?.name}`);
                setStep('idle');
                setResult(null);
                setPreparedData(null);
              }}
            />
          </div>

          <div className="upload-panel">
            <div className="form-group">
              <label>Case ID</label>
              <input type="text" value={caseId} onChange={(e) => setCaseId(e.target.value)} placeholder="Enter case identifier" required />
            </div>

            <div className="wallet-box">
              <span className="wallet-title">Uploader Wallet</span>
              <span className="wallet-value">{account ? `${account.slice(0, 6)}...${account.slice(-4)}` : 'Not connected'}</span>
              {!account && <ConnectWallet account={account} setAccount={setAccount} />}
            </div>

            <button className="primary-button" onClick={handleUpload} disabled={isLoading} type="button">
              {step === 'uploading' ? 'Uploading...' : 'Upload to IPFS'}
            </button>

            <div className="status-block">
              <div className={`status-pill status-${step}`}>{statusMessage}</div>
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${progressValue}%` }} />
              </div>
            </div>

            {step === 'ready' && (
              <button className="secondary-button" onClick={handleStoreOnBlockchain} disabled={isLoading} type="button">
                Store on Blockchain
              </button>
            )}

            {preparedData && (
              <div className="summary-card">
                <h3>Upload Summary</h3>
                <p><strong>CID:</strong> <a href={`https://gateway.pinata.cloud/ipfs/${preparedData.cid}`} target="_blank" rel="noreferrer">{preparedData.cid}</a></p>
                <p><strong>File Hash:</strong> <span className="break-text">{preparedData.fileHash}</span></p>
              </div>
            )}

            {result && (
              <div className="result-card">
                <h3>Blockchain Anchor</h3>
                <p><strong>Transaction:</strong> <a href={`https://amoy.polygonscan.com/tx/${result.transactionHash}`} target="_blank" rel="noreferrer">{result.transactionHash}</a></p>
                <p><strong>Block Timestamp:</strong> {result.blockTimestamp}</p>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};

export default EvidenceUpload;
