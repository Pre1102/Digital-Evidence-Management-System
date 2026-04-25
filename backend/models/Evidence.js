const mongoose = require('mongoose');

const evidenceSchema = new mongoose.Schema({
  caseId: { type: String, required: true },
  fileName: { type: String, required: true },
  cid: { type: String, required: true },
  fileHash: { type: String, required: true },
  transactionHash: { type: String },
  uploadedBy: { type: String },
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Evidence', evidenceSchema);
