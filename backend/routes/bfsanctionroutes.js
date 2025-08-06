const express = require('express');
const router = express.Router();
const BfSanction = require('../models/bfsanctionmodels'); // Adjust path as needed

// GET /api/bfsanction/:purchaseId - Fetch sanction data
router.get('/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;
    const sanction = await BfSanction.findOne({ purchaseId });
    if (!sanction) {
      console.log(`Sanction not found for purchaseId: ${purchaseId}.`);
      return res.status(404).json({ message: 'Sanction not found.' });
    }
    console.log(`Sanction fetched for purchaseId: ${purchaseId}`);
    return res.status(200).json(sanction);
  } catch (err) {
    console.error('Error fetching sanction data:', err.stack);
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/bfsanction/:purchaseId - Save or update sanction data
router.put('/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;
    const updatedData = req.body;

    console.log(`Received update for sanction for purchaseId: ${purchaseId}`);
    console.log('Request body:', updatedData);

    const updatedSanction = await BfSanction.findOneAndUpdate(
      { purchaseId },
      { ...updatedData, submittedAt: new Date() },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    console.log(`Sanction data updated for purchaseId: ${purchaseId}`);
    return res.status(200).json(updatedSanction);
  } catch (err) {
    console.error('Error updating sanction data:', err.stack);

    if (err.name === 'ValidationError') {
      const errors = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ message: 'Validation failed', errors });
    }

    return res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
