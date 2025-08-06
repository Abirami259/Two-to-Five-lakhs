const express = require('express');
const router = express.Router();
const BfAuditremark = require('../models/bfauditremarkmodels');

router.get('/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;
    const auditRemark = await BfAuditremark.findOne({ purchaseId });
    if (!auditRemark) {
      return res.status(404).json({ message: 'Audit remark not found.' });
    }
    res.status(200).json(auditRemark);
  } catch (error) {
    console.error('Error fetching audit remark:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

router.put('/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;
    const updateData = req.body;

    const updatedRemark = await BfAuditremark.findOneAndUpdate(
      { purchaseId },
      updateData,
      { new: true, upsert: true, runValidators: true }
    );

    res.status(200).json(updatedRemark);
  } catch (error) {
    console.error('Error updating audit remark:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;
