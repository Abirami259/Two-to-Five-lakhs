const express = require('express');
const router = express.Router();
const BfClaimbill = require('../models/bfclaimbillmodels');

// GET /api/bfclaimbill/:purchaseId - Fetch claim bill data by purchaseId
router.get('/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;
    const claimBill = await BfClaimbill.findOne({ purchaseId });

    if (!claimBill) {
      console.log(`Claim bill not found for purchaseId: ${purchaseId}.`);
      return res.status(404).json({ message: 'Claim bill not found.' });
    }

    console.log(`Claim bill fetched for purchaseId: ${purchaseId}`);
    return res.status(200).json(claimBill);
  } catch (err) {
    console.error('Error fetching claim bill data:', err.stack);
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/bfclaimbill/:purchaseId - Save or update claim bill data by purchaseId
router.put('/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;
    const updatedData = req.body;

    // Log received data for debugging
    console.log(`Received update for claim bill for purchaseId: ${purchaseId}`);
    console.log('Request body:', updatedData);

    // Find existing record by purchaseId, update if exists, otherwise insert new
    const updatedClaimBill = await BfClaimbill.findOneAndUpdate(
      { purchaseId },
      { ...updatedData },
      {
        new: true,               // return the modified document
        upsert: true,            // create document if not found
        runValidators: true,     // enforce schema validations
        setDefaultsOnInsert: true
      }
    );

    console.log(`Claim bill data updated for purchaseId: ${purchaseId}`);
    return res.status(200).json(updatedClaimBill);
  } catch (err) {
    console.error('Error updating claim bill data:', err.stack);

    if (err.name === 'ValidationError') {
      const errors = Object.values(err.errors).map(e => e.message);
      return res.status(400).json({ message: 'Validation failed', errors });
    }

    return res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;
