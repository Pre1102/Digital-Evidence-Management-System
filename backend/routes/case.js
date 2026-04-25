const express = require('express');
const router = express.Router();
const Case = require('../models/Case');
const { verifyToken, allowRoles } = require('../middleware/auth');

// POST /api/case/create
router.post('/create', verifyToken, allowRoles('admin'), async (req, res) => {
  try {
    const { caseId, title, description } = req.body;
    
    if (!caseId || !title) {
      return res.status(400).json({ error: 'caseId and title are required' });
    }

    const newCase = new Case({ caseId, title, description });
    await newCase.save();

    res.status(201).json({ message: 'Case created successfully', data: newCase });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({ error: 'Case ID already exists' });
    }
    console.error('Create case error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /api/case/all
router.get('/all', verifyToken, allowRoles('admin', 'officer', 'viewer'), async (req, res) => {
  try {
    const cases = await Case.find().sort({ createdAt: -1 });
    res.status(200).json({ data: cases });
  } catch (error) {
    console.error('Fetch cases error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
