# Digital Evidence Management System (EviChain)

A full-stack decentralized application (dApp) for managing and verifying digital evidence securely using blockchain and IPFS.

## Tech Stack
- **Frontend**: React.js, Vite, Ethers.js
- **Backend**: Node.js, Express, MongoDB (Mongoose), Multer, Pinata SDK
- **Blockchain**: Solidity, Polygon Amoy Testnet, Hardhat

## Project Structure
- `blockchain/`: Contains Hardhat setup, Solidity Smart Contracts, and deployment scripts.
- `backend/`: Express.js server for API routes, IPFS hashing and file uploads, and MongoDB interaction.
- `frontend/`: React app for the UI and MetaMask interactions.

---

## Setup Instructions

### Prerequisites
1. **Node.js** (v18+ recommended)
2. **MongoDB** (running locally or a Mongo URI)
3. **Pinata API Keys** (for IPFS): Get these from pinata.cloud
4. **MetaMask Extension** with Polygon Amoy testnet RPC and Test MATIC.

### 1. Smart Contract Deployment (Blockchain)
```bash
cd blockchain
npm install
```
- Open `blockchain/.env` and add:
  ```env
  RPC_URL=https://rpc-amoy.polygon.technology/
  PRIVATE_KEY=your_metamask_private_key
  ```
- Deploy the contract:
  ```bash
  npx hardhat run scripts/deploy.js --network amoy
  ```
- **Copy the deployed Contract Address**.

### 2. Backend Setup
```bash
cd backend
npm install
```
- Open `backend/.env` and update:
  ```env
  PORT=5000
  MONGO_URI=mongodb://localhost:27017/evidence_db
  PINATA_JWT=your_pinata_jwt_here
  ```
- Start the server:
  ```bash
  node index.js
  ```

### 3. Frontend Setup
```bash
cd frontend
npm install
```
- Create a `.env` file in the `frontend` folder containing the deployed contract address:
  ```env
  VITE_CONTRACT_ADDRESS=your_deployed_contract_address
  ```
- Ensure `src/components/EvidenceUpload.jsx` and `EvidenceVerify.jsx` point to `import.meta.env.VITE_CONTRACT_ADDRESS` (already configured).
- Start the development server:
  ```bash
  npm run dev
  ```
  
### Usage Flow
1. **Create Case**: Go to the homepage and create a Case using a unique Case ID.
2. **Upload Evidence**: Connect MetaMask. Provide the Case ID and file. Backend uploads to IPFS + returns CID/Hash. Frontend prompts MetaMask to sign transaction.
3. **Verify Evidence**: Input CaseID → system fetches file from IPFS, generates SHA-256 hash, and compares it with the hash stored on blockchain.
