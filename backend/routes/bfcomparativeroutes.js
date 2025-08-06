// bfcomparativeroutes.js
const express = require('express');
const router = express.Router();

const BfComparative = require('../models/bfcomparativemodels');
const BfEnquiry = require('../models/bfenquirymodels');

// GET /api/bfcomparative/:purchaseId - Fetch comparative statement data
router.get('/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;
    let comparative = await BfComparative.findOne({ purchaseId });

    if (!comparative) {
      // Fallback to data from Step 3 (Enquiry) to pre-populate item details
      const enquiryData = await BfEnquiry.findOne({ purchaseId });
      if (!enquiryData || !enquiryData.items || enquiryData.items.length === 0) {
        return res.status(404).json({ message: 'Comparative data not found and no enquiry data to fallback on.' });
      }

      // Create a draft from enquiry data
      const fallbackComparative = {
        purchaseId: enquiryData.purchaseId,
        statementDate: new Date().toISOString().split('T')[0],
        itemDescription: enquiryData.items[0].itemDescription,
        quantity: enquiryData.items[0].quantity,
        vendors: enquiryData.vendors.map(vendor => ({
          vendorName: vendor.name,
          ratePerUnit: 0,
          amount: 0,
          gstPercentage: 0,
          gstAmount: 0,
          total: 0,
          buyBackValue: 0,
          buyBackTotal: 0,
          netValue: 0,
          make: '',
          warranty: '',
          paymentTerms: '',
          deliveryPeriod: '',
          validity: '',
          gstNo: '',
        })),
        recommendation: '',
        status: 'draft',
      };
      return res.status(200).json(fallbackComparative);
    }
    return res.status(200).json(comparative);
  } catch (err) {
    console.error('Error fetching comparative data:', err);
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/bfcomparative/:purchaseId - Save or update comparative statement data
router.put('/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;
    const updatedData = req.body;
    console.log('Received update for comparative:', updatedData);  // <== Add this debug

    const updatedComparative = await BfComparative.findOneAndUpdate(
      { purchaseId },
      { ...updatedData, submittedAt: new Date() },
      { new: true, upsert: true, runValidators: true }
    );
    return res.status(200).json(updatedComparative);
  } catch (err) {
    console.error('Error saving comparative statement:', err);
    return res.status(500).json({ message: 'Failed to save comparative statement.', error: err.message });
  }
});


module.exports = router;