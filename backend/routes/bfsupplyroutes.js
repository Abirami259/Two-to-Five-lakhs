const express = require('express');
const router = express.Router();
const BfSupplyOrder = require('../models/bfsupplymodels'); // Assuming the model is in the same directory

// GET /api/bfsupplyorders/:purchaseId - Fetch supply order data
router.get('/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;
    const supplyOrder = await BfSupplyOrder.findOne({ purchaseId });
    if (!supplyOrder) {
      console.log(`Supply order not found for purchaseId: ${purchaseId}.`);
      return res.status(404).json({ message: 'Supply order not found.' });
    }
    console.log(`Supply order fetched for purchaseId: ${purchaseId}`);
    return res.status(200).json(supplyOrder);
  } catch (err) {
    console.error('Error fetching supply order data:', err);
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/bfsupplyorders/:purchaseId - Save or update supply order data
router.put('/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;
    const updatedData = req.body;
    console.log(`Received update for supply order for purchaseId: ${purchaseId}`);
    console.log('Request body:', updatedData);

    const updatedSupplyOrder = await BfSupplyOrder.findOneAndUpdate(
      { purchaseId },
      { ...updatedData, submittedAt: new Date() },
      { new: true, upsert: true, runValidators: true }
    );
    console.log(`Supply order data updated for purchaseId: ${purchaseId}`);
    return res.status(200).json(updatedSupplyOrder);
  } catch (err) {
    console.error('Error updating supply order data:', err);

    if (err.name === 'ValidationError') {
      const errors = Object.keys(err.errors).map(key => err.errors[key].message);
      return res.status(400).json({ message: 'Validation failed', errors: errors });
    }

    return res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;