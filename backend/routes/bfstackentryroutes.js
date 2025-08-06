const express = require('express');
const router = express.Router();
const BfStackentry = require('../models/bfstackentrymodels'); // Adjust path as needed

// GET /api/bfstackentry/:purchaseId - Fetch stack entry data
router.get('/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;
    const stackentry = await BfStackentry.findOne({ purchaseId });
    if (!stackentry) {
      console.log(`Stack entry not found for purchaseId: ${purchaseId}.`);
      return res.status(404).json({ message: 'Stack entry not found.' });
    }
    console.log(`Stack entry fetched for purchaseId: ${purchaseId}`);
    return res.status(200).json(stackentry);
  } catch (err) {
    console.error('Error fetching stack entry data:', err.stack);
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/bfstackentry/:purchaseId - Save or update stack entry data
router.put('/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;
    const updatedData = req.body;

    console.log(`Received update for stack entry for purchaseId: ${purchaseId}`);
    console.log('Request body:', updatedData);

    const updatedStackentry = await BfStackentry.findOneAndUpdate(
      { purchaseId },
      { ...updatedData, submittedAt: new Date() },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    console.log(`Stack entry data updated for purchaseId: ${purchaseId}`);
    return res.status(200).json(updatedStackentry);
  } catch (err) {
    console.error('Error updating stack entry data:', err.stack);

    if (err.name === 'ValidationError') {
      const errors = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ message: 'Validation failed', errors });
    }

    return res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;