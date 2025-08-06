const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

// Step 2 Request Schema with optional subject field added
const step2RequestSchema = new mongoose.Schema({
  purchaseId: { type: String, required: true, unique: true },
  subject: { type: String }, // Added subject field here
  refNo: String,
  date: String,
  vendor: String,
  itemDetails: Array,  // Array of objects with item info
  buyBackValue: Number,
  approximateCost: Number,
  headOfAccount: String,
  budgetAllotted: Number,
  amountIncurred: Number,
  balance: Number,
  submittedBy: String,
  submittedAt: Date,
  approvalStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending',
  },
  approvedBy: String, // e.g. HOD user id or name
  approvalDate: Date,
  rejectionReason: String,
});

const Step2Request = mongoose.model('Step2Request', step2RequestSchema);

// POST /api/hod/step2requests
router.post('/step2requests', async (req, res) => {
  try {
    const {
      purchaseId,
      subject,       // accept subject on creation
      refNo,
      date,
      vendor,
      itemDetails,
      buyBackValue,
      approximateCost,
      headOfAccount,
      budgetAllotted,
      amountIncurred,
      balance,
      submittedBy,
      submittedAt,
    } = req.body;

    // Prevent duplicate submission
    const existing = await Step2Request.findOne({ purchaseId });
    if (existing) {
      return res.status(400).json({ message: 'Step 2 request for this Purchase ID already submitted.' });
    }

    const newRequest = new Step2Request({
      purchaseId,
      subject,
      refNo,
      date,
      vendor,
      itemDetails,
      buyBackValue,
      approximateCost,
      headOfAccount,
      budgetAllotted,
      amountIncurred,
      balance,
      submittedBy,
      submittedAt: submittedAt ? new Date(submittedAt) : new Date(),
      approvalStatus: 'pending',
    });

    await newRequest.save();

    res.status(201).json({ message: 'Step 2 request submitted to HOD successfully.', data: newRequest });
  } catch (err) {
    console.error('Error submitting Step 2 request to HOD:', err);
    res.status(500).json({ message: 'Failed to submit Step 2 request.', error: err.message });
  }
});

// GET /api/hod/step2requests (fetch all without filtering amountRange)
router.get('/step2requests', async (req, res) => {
  try {
    // Temporarily removing amountRange filtering
    const requests = await Step2Request.find({}).sort({ submittedAt: -1 });

    console.log('Step 2 requests fetched:', requests.length);

    res.status(200).json(requests);
  } catch (err) {
    console.error('Error fetching Step 2 requests for HOD:', err);
    res.status(500).json({ message: 'Failed to fetch Step 2 requests.', error: err.message });
  }
});

// POST /api/hod/step2approval/:purchaseId
router.post('/step2approval/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;
    const { status, approvedBy, rejectionReason } = req.body;

    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status. Must be "approved" or "rejected".' });
    }

    const updateData = {
      approvalStatus: status,
      approvedBy: status === 'approved' ? approvedBy : undefined,
      approvalDate: new Date(),
      rejectionReason: status === 'rejected' ? rejectionReason || null : null,
    };

    const updatedRequest = await Step2Request.findOneAndUpdate(
      { purchaseId },
      updateData,
      { new: true }
    );

    if (!updatedRequest) {
      return res.status(404).json({ message: 'Step 2 request not found.' });
    }

    res.status(200).json({ message: `Request ${status} successfully.`, data: updatedRequest });
  } catch (err) {
    console.error('Error updating Step 2 approval:', err);
    res.status(500).json({ message: 'Failed to update Step 2 approval.', error: err.message });
  }
});

// GET /api/hod/step2approvalstatus/:purchaseId
router.get('/step2approvalstatus/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;
    const request = await Step2Request.findOne({ purchaseId });

    if (!request) {
      return res.status(404).json({ message: 'Step 2 request not found.' });
    }

    res.status(200).json({
      purchaseId: request.purchaseId,
      approvalStatus: request.approvalStatus,
      isSubmitted: true,
      approvedBy: request.approvedBy,
      approvalDate: request.approvalDate,
      rejectionReason: request.rejectionReason,
    });
  } catch (err) {
    console.error('Error fetching Step 2 approval status:', err);
    res.status(500).json({ message: 'Failed to fetch Step 2 approval status.', error: err.message });
  }
});

module.exports = router;
