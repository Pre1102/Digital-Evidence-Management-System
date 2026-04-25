const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const caseRoutes = require('./routes/case');
const evidenceRoutes = require('./routes/evidence');
const authRoutes = require('./routes/auth');

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/evidence_db')
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

app.use('/api/case', caseRoutes);
app.use('/api/evidence', evidenceRoutes);
app.use('/api/auth', authRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
