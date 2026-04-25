const express = require('express');
const router = express.Router();
const crypto = require('crypto');
const multer = require('multer');
const pinataSDK = require('@pinata/sdk');
const stream = require('stream');
const { ethers } = require('ethers');
const axios = require('axios');
const fs = require('fs');
const Evidence = require('../models/Evidence');
const Case = require('../models/Case');
const { verifyToken, allowRoles } = require('../middleware/auth');

const ABI = [
  "function uploadEvidence(string memory caseId, string memory fileHash, string memory cid) public",
  "function getEvidences(string memory caseId) public view returns (tuple(string fileHash, string cid, address uploader, uint256 timestamp)[])"
];

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    if (!fs.existsSync('uploads')) {
      fs.mkdirSync('uploads');
    }
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + '-' + file.originalname);
  }
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith('image/') || file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only Images and PDFs are allowed.'));
  }
};

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: fileFilter
});

const pinata = new pinataSDK(process.env.PINATA_API_KEY, process.env.PINATA_SECRET_KEY);

// POST /api/evidence/upload
router.post('/upload', verifyToken, allowRoles('admin', 'officer'), (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message });
    next();
  });
}, async (req, res) => {
  try {
    const { caseId, uploader } = req.body;
    if (!caseId || !req.file) {
      if (req.file) {
        try { fs.unlinkSync(req.file.path); } catch (e) {}
      }
      return res.status(400).json({ error: 'caseId and file are required' });
    }

    const caseExists = await Case.findOne({ caseId });
    if (!caseExists) {
      try { fs.unlinkSync(req.file.path); } catch (e) {}
      return res.status(404).json({ error: 'Case ID does not exist' });
    }

    // 1. Generate SHA-256 hash
    const fileBuffer = fs.readFileSync(req.file.path);
    const hashSum = crypto.createHash('sha256');
    hashSum.update(fileBuffer);
    const fileHash = hashSum.digest('hex');

    // 2. Upload to Pinata (IPFS)
    const bufferStream = fs.createReadStream(req.file.path);

    const options = {
      pinataMetadata: {
        name: req.file.originalname
      }
    };
    
    const uploadRes = await pinata.pinFileToIPFS(bufferStream, options);
    const cid = uploadRes.IpfsHash;

    // Clean up temporary disk file safely after ipfs upload
    try { fs.unlinkSync(req.file.path); } catch (e) {}

    const newEvidence = new Evidence({
      caseId,
      fileName: req.file.originalname,
      cid: cid,
      fileHash: fileHash,
      uploadedBy: uploader
    });
    
    await newEvidence.save();

    res.status(200).json({ 
      message: 'File pinned to IPFS successfully. Waiting for blockchain transaction.',
      cid: cid,
      fileHash: fileHash,
      evidenceId: newEvidence._id
    });
  } catch (error) {
    console.error('Upload Error:', error);
    try { if (req.file) fs.unlinkSync(req.file.path); } catch (e) {}
    res.status(500).json({ error: 'Internal server error', details: error.toString() || error.message });
  }
});

// GET /api/evidence/verify/:id
router.get('/verify/:id', verifyToken, allowRoles('admin', 'officer', 'viewer'), async (req, res) => {
  try {
    const caseId = req.params.id;
    
    const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
    const contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, ABI, provider);
    const bcEvidencesRaw = await contract.getEvidences(caseId);
    
    if (!bcEvidencesRaw || bcEvidencesRaw.length === 0) {
      return res.status(404).json({ error: 'No evidence found on Blockchain for this case' });
    }

    const bcEvidences = bcEvidencesRaw.map(e => ({
      fileHash: e.fileHash,
      cid: e.cid,
      uploader: e.uploader,
      timestamp: Number(e.timestamp) * 1000
    }));

    // Fetch DB evidences only for enriching UI (fileName, transactionHash)
    const dbEvidences = await Evidence.find({ caseId });
    const uiDataMap = {};
    dbEvidences.forEach(ev => uiDataMap[ev.cid] = ev);

    const results = [];

    // Verify each evidence from BLOCKCHAIN as the absolute source of truth
    for (const bcEv of bcEvidences) {
      let status = "MATCH";
      let details = [];
      const dbMatch = uiDataMap[bcEv.cid] || { 
        fileName: 'Unknown File', 
        transactionHash: 'Verify on blockchain explorer', 
        cid: bcEv.cid, 
        fileHash: bcEv.fileHash 
      };

      // Download file from IPFS to verify hash
      try {
        const ipfsRes = await axios.get(`https://gateway.pinata.cloud/ipfs/${bcEv.cid}`, { responseType: 'arraybuffer' });
        const hashSum = crypto.createHash('sha256');
        hashSum.update(Buffer.from(ipfsRes.data));
        const downloadedHash = hashSum.digest('hex');

        if (downloadedHash !== bcEv.fileHash) {
           status = "TAMPERED";
           details.push("IPFS downloaded file hash does not match Blockchain hash!");
        }
      } catch (ipfsErr) {
        status = "TAMPERED";
        details.push("Failed to download file from IPFS or verify integrity");
      }

      results.push({
        dbRecord: dbMatch,
        bcRecord: bcEv,
        status,
        details
      });
    }

    res.status(200).json({ data: results });
  } catch (error) {
    console.error('Verify error:', error);
    res.status(500).json({ error: 'Internal server error', details: error.toString() || error.message });
  }
});

// PUT /api/evidence/update-tx
router.put('/update-tx', verifyToken, allowRoles('admin'), async (req, res) => {
  try {
    const { evidenceId, transactionHash, uploader } = req.body;
    const evidence = await Evidence.findByIdAndUpdate(
        evidenceId, 
        { transactionHash, uploader },
        { new: true }
    );
    res.status(200).json({ message: 'Transaction hash updated', data: evidence });
  } catch (error) {
    console.error('Update tx error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /api/evidence/verify-upload
router.post('/verify-upload', verifyToken, allowRoles('admin', 'officer', 'viewer'), (req, res, next) => {
  upload.single('file')(req, res, (err) => {
    if (err) return res.status(400).json({ error: err.message });
    next();
  });
}, async (req, res) => {
  try {
    const { caseId } = req.body;
    if (!caseId || !req.file) {
      if (req.file) {
        try { fs.unlinkSync(req.file.path); } catch (e) {}
      }
      return res.status(400).json({ error: 'caseId and file are required' });
    }

    // Generate SHA-256 hash of the uploaded file
    const fileBuffer = fs.readFileSync(req.file.path);
    const hashSum = crypto.createHash('sha256');
    hashSum.update(fileBuffer);
    const uploadedFileHash = hashSum.digest('hex');

    // Clean up temporary disk file safely
    try { fs.unlinkSync(req.file.path); } catch (e) {}

    // Connect to blockchain
    const provider = new ethers.JsonRpcProvider(process.env.RPC_URL);
    const contract = new ethers.Contract(process.env.CONTRACT_ADDRESS, ABI, provider);
    
    // Fetch stored evidence
    const bcEvidencesRaw = await contract.getEvidences(caseId);
    
    if (!bcEvidencesRaw || bcEvidencesRaw.length === 0) {
      return res.status(404).json({ error: 'No evidence found on Blockchain for this case' });
    }

    let isMatch = false;
    // Iterate through all evidences for this case to find a matching hash
    for (const e of bcEvidencesRaw) {
      if (e.fileHash === uploadedFileHash) {
        isMatch = true;
        break;
      }
    }

    if (isMatch) {
      return res.status(200).json({ status: 'MATCH ✅', fileHash: uploadedFileHash });
    } else {
      return res.status(200).json({ status: 'TAMPERED ❌', fileHash: uploadedFileHash });
    }

  } catch (error) {
    console.error('Verify upload error:', error);
    try { if (req.file) fs.unlinkSync(req.file.path); } catch (e) {}
    res.status(500).json({ error: 'Internal server error or Blockchain call failure', details: error.toString() || error.message });
  }
});

module.exports = router;
