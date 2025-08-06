const express = require('express');
const router = express.Router();

const Purchase = require('../models/purchase.model');             // Purchase model to get purchase info
const BfEnquiry = require('../models/bfenquirymodels');           // Step 3 enquiry model
const BfConvenerApproval = require('../models/bfconvenerapprovalmodels'); // Step 2 convener approval model

// Function to generate the next Lr.No. based on subject and financial year range
async function generateLrNo(subject) {
  const currentYear = new Date().getFullYear();
  let startYear, endYear;
  if (new Date().getMonth() >= 3) { // April to December
    startYear = currentYear;
    endYear = currentYear + 1;
  } else { // January to March
    startYear = currentYear - 1;
    endYear = currentYear;
  }
  const yearRange = `${startYear}-${endYear}`;

  const cleanSubject = subject.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
  const regex = new RegExp(`DCSE/${cleanSubject}/\\d+/${yearRange}`);

  const latestEnquiry = await BfEnquiry.findOne({ lrNo: regex }).sort({ lrNo: -1 });

  let nextSerial = 1;
  if (latestEnquiry) {
    const match = latestEnquiry.lrNo.match(new RegExp(`DCSE/${cleanSubject}/(\\d+)/`));
    if (match && match[1]) {
      nextSerial = parseInt(match[1], 10) + 1;
    }
  }

  const paddedSerial = String(nextSerial).padStart(2, '0');

  return `DCSE/${cleanSubject}/${paddedSerial}/${yearRange}`;
}

// GET /api/bfenquiry/:purchaseId - Fetch enquiry data for given purchaseId
// If not found or items empty, fallback to Step 2 convener approval data always
router.get('/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;

    // Fetch Step 3 enquiry data
    let enquiry = await BfEnquiry.findOne({ purchaseId });

    if (!enquiry || !enquiry.items || enquiry.items.length === 0) {
      // Always fallback to Step 2 data regardless of buy back or not
      const prevStepData = await BfConvenerApproval.findOne({ purchaseId });
      if (!prevStepData) {
        return res.status(404).json({ message: 'Enquiry data not found for this purchase ID.' });
      }

      // Generate LR No for the fallback enquiry
      const generatedLrNo = await generateLrNo(prevStepData.subject || 'items');

      // Build fallback enquiry object
      const fallbackEnquiry = {
        purchaseId,
        lrNo: generatedLrNo,
        subject: prevStepData.subject || '',
        date: prevStepData.date || '',
        items: prevStepData.items || [],
        vendors: prevStepData.vendors || [],
        status: 'draft',
      };

      return res.status(200).json(fallbackEnquiry);
    }

    // Enquiry exists and has items. Return as is.
    return res.status(200).json(enquiry);

  } catch (err) {
    console.error('Error fetching enquiry data:', err);
    return res.status(500).json({ message: 'Server error', error: err.message });
  }
});

// PUT /api/bfenquiry/:purchaseId - Save or update enquiry data for given purchaseId
router.put('/:purchaseId', async (req, res) => {
  try {
    const { purchaseId } = req.params;
    const { lrNo, date, vendors, subject, items, status } = req.body;

    let finalLrNo = lrNo;

    if (!finalLrNo || (finalLrNo && !finalLrNo.includes(subject))) {
      finalLrNo = await generateLrNo(subject);
    }

    const updatedEnquiry = await BfEnquiry.findOneAndUpdate(
      { purchaseId },
      {
        lrNo: finalLrNo,
        date,
        vendors,
        subject,
        items,
        status,
        submittedAt: new Date(),
      },
      {
        new: true,
        upsert: true,
        runValidators: true,
      }
    );

    return res.status(200).json(updatedEnquiry);
  } catch (err) {
    console.error('Error saving enquiry:', err);
    return res.status(500).json({ message: 'Failed to save enquiry.', error: err.message });
  }
});

module.exports = router;
