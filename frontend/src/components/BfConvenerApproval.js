import React, { useState, useEffect } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import "jspdf-autotable";

const commonStyles = {
  container: {
    backgroundColor: '#0D1B2A',
    color: '#E0E1DD',
    minHeight: '100vh',
    padding: '2rem',
    fontFamily: 'sans-serif',
  },
  header: {
    color: '#3A8DFF',
    textAlign: 'center',
    marginBottom: '2rem',
  },
  formSection: {
    backgroundColor: '#162E4D',
    padding: '2rem',
    borderRadius: '1.2rem',
    boxShadow: '0 5px 15px rgba(0,0,0,0.4)',
    marginBottom: '2rem',
  },
  formGroup: {
    marginBottom: '1.5rem',
  },
  label: {
    display: 'block',
    marginBottom: '0.5rem',
    fontWeight: 'bold',
    color: '#E0E1DD',
  },
  input: {
    width: '100%',
    padding: '0.75rem',
    borderRadius: '0.5rem',
    border: '1px solid #415A77',
    backgroundColor: '#0D1B2A',
    color: '#E0E1DD',
    fontSize: '1rem',
  },
  readOnlyInput: {
    backgroundColor: '#2A405A',
    cursor: 'not-allowed',
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    marginBottom: '1rem',
  },
  tableHeader: {
    backgroundColor: '#1E2A3B',
    color: '#E0E1DD',
    fontWeight: 'bold',
    padding: '0.75rem',
    textAlign: 'left',
    borderBottom: '2px solid #415A77',
  },
  tableCell: {
    padding: '0.75rem',
    borderBottom: '1px solid #415A77',
  },
  buttonContainer: {
    display: 'flex',
    justifyContent: 'center',
    gap: '1rem',
    marginTop: '2rem',
    flexWrap: 'wrap',
  },
  button: {
    padding: '0.75rem 1.5rem',
    borderRadius: '0.5rem',
    border: 'none',
    cursor: 'pointer',
    fontWeight: 'bold',
    transition: 'background-color 0.3s ease, transform 0.1s ease',
  },
  buttonDisabled: {
    backgroundColor: '#415A77',
    color: '#9E9E9E',
    cursor: 'not-allowed',
  },
  primaryButton: {
    backgroundColor: '#3A8DFF',
    color: '#FFFFFF',
  },
  secondaryButton: {
    backgroundColor: '#415A77',
    color: '#E0E1DD',
  },
  successButton: {
    backgroundColor: '#28a745',
    color: '#FFFFFF',
  },
  previewSection: {
    backgroundColor: '#FFFFFF',
    color: '#000000',
    padding: '2rem',
    borderRadius: '1.2rem',
    marginTop: '2rem',
    minHeight: '800px',
  },
  previewContent: {
    fontFamily: 'Times New Roman, serif',
    lineHeight: '1.4',
    padding: '20mm',
  },
  previewHeader: {
    textAlign: 'center',
    fontSize: '1.5rem',
    fontWeight: 'bold',
    marginBottom: '1rem',
  },
  previewText: {
    fontSize: '1rem',
    marginBottom: '1rem',
  },
  previewTable: {
    width: '100%',
    borderCollapse: 'collapse',
    marginTop: '1rem',
    marginBottom: '2rem',
  },
  previewTableTh: {
    border: '1px solid #000',
    padding: '8px',
    backgroundColor: '#f2f2f2',
    textAlign: 'left',
  },
  previewTableTd: {
    border: '1px solid #000',
    padding: '8px',
  },
  signatureContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: '4rem',
  },
  signatureBlock: {
    textAlign: 'center',
    width: '25%',
  },
  signatureLine: {
    borderTop: '1px solid #000',
    marginBottom: '0.5rem',
  },
  statusMessageContainer: {
    position: 'fixed',
    top: '20px',
    right: '20px',
    padding: '1rem',
    borderRadius: '0.5rem',
    fontWeight: 'bold',
    zIndex: 1000,
    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
    transition: 'opacity 0.5s ease',
    maxWidth: '320px',
  },
  success: {
    backgroundColor: '#28a745',
    color: '#fff',
  },
  error: {
    backgroundColor: '#dc3545',
    color: '#fff',
  },
  warning: {
    backgroundColor: '#ffc107',
    color: '#343a40',
  },
};

const getFormattedDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = (today.getMonth() + 1).toString().padStart(2, '0');
  const day = today.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
};

function ConvenerCommitteeApproval({ purchaseId, onNextStep, onPreviousStep }) {
  const [formData, setFormData] = React.useState({
    purchaseId: purchaseId || '',
    refNo: purchaseId || '',
    purchaseName: '',
    date: getFormattedDate(),
    subject: '',
    refMinutesDate: '',
    vendor: '',
    itemDetails: [
      { description: '', location: '', basicPrice: 0, quantity: 0, totalBasicPrice: 0, gst: 0, totalAmount: 0 },
    ],
    buyBackValue: 0,
    approximateCost: 0,
    headOfAccount: '',
    budgetAllotted: 0,
    amountIncurred: 0,
    balance: 0,
    signatures: [],
  });

  const [isLoading, setIsLoading] = React.useState(false);
  const [status, setStatus] = React.useState('');
  const [messageType, setMessageType] = React.useState('');
  const [isCompleted, setIsCompleted] = React.useState(false);

  // New states for HOD submission and approval
  const [isSubmittedToHOD, setIsSubmittedToHOD] = React.useState(false);
  const [hodApprovalStatus, setHodApprovalStatus] = React.useState('pending');

  // Load initial data from backend (Step 1 and Step 2)
  React.useEffect(() => {
    if (!purchaseId) return;

    setFormData((prevData) => ({ ...prevData, purchaseId, refNo: purchaseId }));

    const loadData = async () => {
      try {
        const responseStep1 = await fetch(`http://localhost:5000/api/bfminutesmeeting/${purchaseId}`);
        const dataStep1 = responseStep1.ok ? await responseStep1.json() : {};

        const responseStep2 = await fetch(`http://localhost:5000/api/bfconvenerapproval/${purchaseId}`);
        const dataStep2 = responseStep2.ok ? await responseStep2.json() : {};

        setFormData((prevData) => {
          const mappedItems = dataStep2.items && dataStep2.items.length > 0
            ? dataStep2.items.map((item) => ({
                description: item.itemDescription || '',
                location: item.location || '',
                basicPrice: item.basicPrice || 0,
                quantity: item.quantity || 0,
                totalBasicPrice: item.totalBasicPrice || 0,
                gst: item.gstValue || 0,
                totalAmount: item.totalAmount || 0,
              }))
            : (dataStep1.itemsToReplace || []).map((item) => ({
                description: item.itemDescription || '',
                location: item.location || '',
                basicPrice: 0,
                quantity: item.quantity || 0,
                totalBasicPrice: 0,
                gst: 0,
                totalAmount: 0,
              }));

          return {
            ...prevData,
            ...dataStep2,
            subject: dataStep1.subject || prevData.subject,
            refMinutesDate: dataStep1.meetingDate || prevData.refMinutesDate,
            vendor: dataStep2.vendor || dataStep1.vendorName || prevData.vendor,
            itemDetails: mappedItems.length > 0 ? mappedItems : prevData.itemDetails,
            // Populate the new fields from the backend
            buyBackValue: dataStep2.buyBackValue || 0,
            approximateCost: dataStep2.approximateCost || 0,
            budgetAllotted: dataStep2.budgetAllotted || 0,
            amountIncurred: dataStep2.amountIncurred || 0,
            balance: (dataStep2.budgetAllotted || 0) - (dataStep2.amountIncurred || 0),
          };
        });

        if (responseStep2.ok) {
          setIsCompleted(dataStep2.isCompleted || false);
          setStatus('Existing draft for Step 2 loaded successfully.');
          setMessageType('success');
        } else {
          setStatus('No existing draft found for Step 2. Data from Step 1 has been loaded.');
          setMessageType('warning');
          setIsCompleted(false);
        }
      } catch (error) {
        console.error('Error loading data:', error);
        setStatus('Could not load existing data.');
        setMessageType('error');
        setIsCompleted(false);
      }
    };

    loadData();
  }, [purchaseId]);

  // Polling HOD approval status every 15 seconds to reflect updates reliably
  React.useEffect(() => {
    if (!formData.purchaseId) return;

    const fetchHodApprovalStatus = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/hod/step2approvalstatus/${formData.purchaseId}`);
        if (!response.ok) throw new Error('Failed to fetch HOD approval status');
        const data = await response.json();

        setHodApprovalStatus(data.approvalStatus || 'pending');
        setIsSubmittedToHOD(!!data.isSubmitted);

        if (data.approvalStatus === 'approved') {
          setIsCompleted(true);
          setStatus('HOD has approved Step 2. You may proceed to the next step.');
          setMessageType('success');
        } else if (data.approvalStatus === 'rejected') {
          setStatus('HOD has rejected the Step 2 request. Please review and resubmit.');
          setMessageType('error');
          setIsCompleted(false);
        } else {
          setStatus('Waiting for HOD approval.');
          setMessageType('warning');
          setIsCompleted(false);
        }
      } catch (error) {
        console.error('Error fetching HOD approval status:', error);
        setStatus('Could not fetch HOD approval status.');
        setMessageType('error');
      }
    };

    // Initial fetch
    fetchHodApprovalStatus();

    // Poll approval status every 15 seconds
    const interval = setInterval(fetchHodApprovalStatus, 15000);

    return () => clearInterval(interval);
  }, [formData.purchaseId]);

  const generatePdf = (fileName) => {
    const input = document.getElementById('pdf-preview-content');
    if (!input) {
      console.error('Element not found: pdf-preview-content');
      return;
    }

    html2canvas(input, {
      scale: 3,
      useCORS: true,
      scrollY: -window.scrollY,
    })
      .then(canvas => {
        const imgData = canvas.toDataURL('image/png');
        const pdf = new jsPDF('p', 'mm', 'a4');
        const pdfWidth = pdf.internal.pageSize.getWidth();
        const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
        let position = 0;

        if (pdfHeight < pdf.internal.pageSize.getHeight()) {
          pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
        } else {
          let heightLeft = pdfHeight;
          let pageHeight = pdf.internal.pageSize.getHeight();

          while (heightLeft > 0) {
            pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight);
            heightLeft -= pageHeight;
            position -= pageHeight;
            if (heightLeft > 0) pdf.addPage();
          }
        }

        pdf.save(fileName);
      })
      .catch(error => {
        console.error('Error generating PDF:', error);
        setStatus('Failed to generate PDF. Please try again.');
        setMessageType('error');
      });
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevData => ({ ...prevData, [name]: value }));
  };

  const handleItemChange = (index, e) => {
    const { name, value } = e.target;
    const newItems = [...formData.itemDetails];

    if (name === 'description' || name === 'location') {
      newItems[index][name] = value;
    } else {
      const numericValue = parseFloat(value) || 0;
      newItems[index][name] = numericValue;

      // Recalculate totals if relevant
      if (name === 'basicPrice' || name === 'quantity') {
        newItems[index].totalBasicPrice = newItems[index].basicPrice * newItems[index].quantity;
        newItems[index].totalAmount = newItems[index].totalBasicPrice + newItems[index].gst;
      } else if (name === 'gst') {
        newItems[index].totalAmount = newItems[index].totalBasicPrice + newItems[index].gst;
      }
    }

    setFormData(prevData => ({ ...prevData, itemDetails: newItems }));
  };

  const handleSave = async (isCompleting = false) => {
    setIsLoading(true);
    setStatus('');
    setMessageType('');
    try {
      if (!formData.purchaseId) throw new Error('Purchase ID is required');

      const url = `http://localhost:5000/api/bfconvenerapproval/${formData.purchaseId}`;
      const approvalStatus = isCompleting ? 'APPROVED' : 'PENDING';

      const payload = {
        ...formData,
        approvalStatus,
        items: formData.itemDetails.map((item, idx) => ({
          slNo: idx + 1,
          itemDescription: item.description || '',
          location: item.location || '',
          basicPrice: Number(item.basicPrice) || 0,
          quantity: Number(item.quantity) || 0,
          totalBasicPrice: Number(item.totalBasicPrice) || 0,
          gstValue: Number(item.gst) || 0,
          totalAmount: Number(item.totalAmount) || 0,
        })),
        signatures: formData.signatures || [],
        // Include the new fields in the payload
        buyBackValue: Number(formData.buyBackValue) || 0,
        approximateCost: Number(formData.approximateCost) || 0,
        budgetAllotted: Number(formData.budgetAllotted) || 0,
        amountIncurred: Number(formData.amountIncurred) || 0,
        balance: Number(formData.budgetAllotted) - Number(formData.amountIncurred),
      };
      delete payload.itemDetails;

      const response = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to save or update.');
      }

      const responseData = await response.json();
      setIsCompleted(responseData.approvalStatus === 'APPROVED');
      setStatus(isCompleting ? 'Step 2 completed and saved successfully!' : 'Draft saved successfully!');
      setMessageType('success');
    } catch (err) {
      console.error('Error saving/updating draft:', err);
      setStatus(`Error: ${err.message}`);
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSubmitToHOD = async () => {
    setIsLoading(true);
    setStatus('');
    setMessageType('');
    try {
      if (!formData.purchaseId) throw new Error('Purchase ID is required');

      const submitUrl = `http://localhost:5000/api/hod/step2requests`;

      const payload = {
        purchaseId: formData.purchaseId,
        refNo: formData.refNo,
        date: formData.date,
        vendor: formData.vendor,
        itemDetails: formData.itemDetails,
        buyBackValue: Number(formData.buyBackValue) || 0,
        approximateCost: Number(formData.approximateCost) || 0,
        headOfAccount: formData.headOfAccount,
        budgetAllotted: Number(formData.budgetAllotted) || 0,
        amountIncurred: Number(formData.amountIncurred) || 0,
        balance: Number(formData.budgetAllotted) - Number(formData.amountIncurred),
        submittedBy: 'ConvenerCommittee',
        submittedAt: new Date().toISOString(),
        status: 'pending',
      };

      const response = await fetch(submitUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const text = await response.text();
        console.error('Server response:', text);
        throw new Error('Failed to submit request to HOD. Server returned non-JSON response.');
      }

      await response.json();

      setIsSubmittedToHOD(true);
      setStatus('Step 2 request submitted to HOD for approval.');
      setMessageType('success');
    } catch (err) {
      console.error('Error submitting to HOD:', err);
      setStatus(`Error: ${err.message}`);
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const generatePreviewContent = () => {
    const itemName = formData.itemDetails[0]?.description || 'items';
    const isBuyBack = formData.buyBackValue > 0;
    const totalAmount = formData.itemDetails.reduce((sum, item) => sum + item.totalAmount, 0);
    const totalAmountAfterBuyback = totalAmount - formData.buyBackValue;

    return (
      <div style={commonStyles.previewContent} id="pdf-preview-content">
        <p style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '1.2rem', marginBottom: '1rem' }}>
          Department of Computer Science and Engineering
        </p>

        <p><strong>Ref.No.</strong> : {formData.purchaseId}</p>
        <p><strong>Dated</strong> : {formData.date}</p>

        <p style={{ marginTop: '2rem' }}><strong>SUBMITTED TO THE CONVENER COMMITTEE :</strong></p>
        <p style={{ marginTop: '2rem' }}>
          <strong>SUB:</strong> DCSE – Purchase of {formData.itemDetails.reduce((sum, item) => sum + item.quantity, 0)} Nos. of {itemName} {isBuyBack ? 'under buy back scheme ' : ''}– Approval – Requested – Reg.
        </p>

        <p><strong>Ref :</strong> Minutes of the Meeting of Technical Committee - Purchase of {formData.subject} Dated {formData.refMinutesDate || '[Date]'}</p>

        <p style={{ marginTop: '1rem' }}>
          It is submitted that, the following {itemName} are not in working condition.
        </p>
        <p>
          The service person inspected the {itemName} and suggested to replace with new {itemName}.
        </p>
        <p>
          The Technical Committee met on {formData.refMinutesDate || '[Date]'} and recommended to replace the {itemName}
          {isBuyBack ? ' under buy back scheme' : ''}.
        </p>

        <p style={{ marginTop: '1rem' }}>In this regard, a rough cost estimate was received from M/s. {formData.vendor || '[Vendor Name]'}, as detailed below:</p>

        <table style={commonStyles.previewTable}>
          <thead>
            <tr>
              <th style={commonStyles.previewTableTh}>Item Description</th>
              <th style={commonStyles.previewTableTh}>Location</th>
              <th style={commonStyles.previewTableTh}>Basic Price Rs.</th>
              <th style={commonStyles.previewTableTh}>Quantity in Nos.</th>
              <th style={commonStyles.previewTableTh}>Total Basic Price Rs.</th>
              <th style={commonStyles.previewTableTh}>GST Value Rs.</th>
              <th style={commonStyles.previewTableTh}>Total Amount Rs.</th>
            </tr>
          </thead>
          <tbody>
            {formData.itemDetails.map((item, index) => (
              <tr key={index}>
                <td style={commonStyles.previewTableTd}>{item.description}</td>
                <td style={commonStyles.previewTableTd}>{item.location}</td>
                <td style={commonStyles.previewTableTd}>{item.basicPrice.toLocaleString('en-IN')}</td>
                <td style={commonStyles.previewTableTd}>{item.quantity}</td>
                <td style={commonStyles.previewTableTd}>{item.totalBasicPrice.toLocaleString('en-IN')}</td>
                <td style={commonStyles.previewTableTd}>{item.gst.toLocaleString('en-IN')}</td>
                <td style={commonStyles.previewTableTd}>{item.totalAmount.toLocaleString('en-IN')}</td>
              </tr>
            ))}
            <tr>
              <td colSpan={4} style={{ ...commonStyles.previewTableTd, textAlign: 'right', fontWeight: 'bold' }}>Total</td>
              <td style={commonStyles.previewTableTd}>
                {formData.itemDetails.reduce((sum, item) => sum + item.totalBasicPrice, 0).toLocaleString('en-IN')}
              </td>
              <td style={commonStyles.previewTableTd}>
                {formData.itemDetails.reduce((sum, item) => sum + item.gst, 0).toLocaleString('en-IN')}
              </td>
              <td style={commonStyles.previewTableTd}>
                {totalAmount.toLocaleString('en-IN')}
              </td>
            </tr>
            <tr>
              <td colSpan={6} style={{ ...commonStyles.previewTableTd, textAlign: 'right', fontWeight: 'bold' }}>Less : Buyback value</td>
              <td style={commonStyles.previewTableTd}>
                (-) {formData.buyBackValue.toLocaleString('en-IN')}
              </td>
            </tr>
            <tr>
              <td colSpan={6} style={{ ...commonStyles.previewTableTd, textAlign: 'right', fontWeight: 'bold' }}>Net Total</td>
              <td style={commonStyles.previewTableTd}>
                {totalAmountAfterBuyback.toLocaleString('en-IN')}
              </td>
            </tr>
          </tbody>
        </table>

        <p>
          The approximate cost involved in this purchase is Rs.
          {formData.approximateCost.toLocaleString('en-IN')}/- ({formData.approximateCost} only) including price escalation.
        </p>
        <p>
          The expenditure may be debited under the head of account {formData.headOfAccount || '[Head of Account]'}
        </p>
        <p>
          Budget Allotted B.E {getFormattedDate().substring(0, 4)}-{parseInt(getFormattedDate().substring(0, 4)) + 1} :
          Rs. {formData.budgetAllotted.toLocaleString('en-IN')}/-
        </p>
        <p>Amount incurred so far including this bill : Rs. {formData.amountIncurred.toLocaleString('en-IN')}/-</p>
        <p>Balance : Rs. {(formData.budgetAllotted - formData.amountIncurred).toLocaleString('en-IN')}/-</p>

        <p style={{ marginTop: '2rem' }}>
          It is requested that approval may be given for purchase of {formData.itemDetails.reduce((sum, item) => sum + item.quantity, 0)} Nos. of {itemName} under buyback scheme, as per purchase procedure (quotations will be called from various firms).
        </p>

        <p>For approval on (A) please,</p>

        <div style={commonStyles.signatureContainer}>
          <div style={commonStyles.signatureBlock}>
            <div style={commonStyles.signatureLine} />
            <p>HOD, CSE</p>
          </div>
          <div style={commonStyles.signatureBlock}>
            <div style={commonStyles.signatureLine} />
            <p>Dean CEG</p>
          </div>
          <div style={commonStyles.signatureBlock}>
            <div style={commonStyles.signatureLine} />
            <p>Finance officer</p>
          </div>
          <div style={commonStyles.signatureBlock}>
            <div style={commonStyles.signatureLine} />
            <p>Additional Registrar</p>
          </div>
          <div style={commonStyles.signatureBlock}>
            <div style={commonStyles.signatureLine} />
            <p>REGISTRAR</p>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div style={commonStyles.container}>
      <h1 style={commonStyles.header}>Convener Committee Approval (Step 2)</h1>
      {status && (
        <div style={{ ...commonStyles.statusMessageContainer, ...commonStyles[messageType] }}>
          {status}
        </div>
      )}
      <div style={commonStyles.formSection}>
        <h2 className="text-xl font-semibold text-blue-300 mb-4">Approval Details</h2>

        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Purchase ID</label>
          <input
            type="text"
            name="purchaseId"
            readOnly
            value={formData.purchaseId}
            style={{ ...commonStyles.input, ...commonStyles.readOnlyInput }}
          />
        </div>

        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Date</label>
          <input type="date" name="date" value={formData.date} onChange={handleChange} style={commonStyles.input} />
        </div>

        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Vendor Name</label>
          <input type="text" name="vendor" value={formData.vendor} onChange={handleChange} style={commonStyles.input} />
        </div>

        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Purchase Name</label>
          <input type="text" name="purchaseName" value={formData.purchaseName} onChange={handleChange} style={commonStyles.input} />
        </div>

        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Subject</label>
          <input
            type="text"
            name="subject"
            value={formData.subject}
            onChange={handleChange}
            placeholder="Enter subject"
            style={commonStyles.input}
          />
        </div>

        <h3 className="text-lg font-semibold text-blue-300 mt-8 mb-4">Item Details & Cost Estimate</h3>

        <table style={commonStyles.table}>
          <thead>
            <tr>
              <th style={commonStyles.tableHeader}>Item Description</th>
              <th style={commonStyles.tableHeader}>Location</th>
              <th style={commonStyles.tableHeader}>Basic Price Rs.</th>
              <th style={commonStyles.tableHeader}>Quantity in Nos.</th>
              <th style={commonStyles.tableHeader}>Total Basic Price Rs.</th>
              <th style={commonStyles.tableHeader}>GST Value Rs.</th>
              <th style={commonStyles.tableHeader}>Total Amount Rs.</th>
            </tr>
          </thead>
          <tbody>
            {formData.itemDetails.map((item, index) => (
              <tr key={index}>
                <td style={commonStyles.tableCell}>
                  <input
                    type="text"
                    name="description"
                    value={item.description}
                    onChange={(e) => handleItemChange(index, e)}
                    style={{ ...commonStyles.input, border: 'none' }}
                  />
                </td>
                <td style={commonStyles.tableCell}>
                  <input
                    type="text"
                    name="location"
                    value={item.location}
                    onChange={(e) => handleItemChange(index, e)}
                    style={{ ...commonStyles.input, border: 'none' }}
                  />
                </td>
                <td style={commonStyles.tableCell}>
                  <input
                    type="number"
                    name="basicPrice"
                    value={item.basicPrice}
                    onChange={(e) => handleItemChange(index, e)}
                    style={{ ...commonStyles.input, border: 'none' }}
                  />
                </td>
                <td style={commonStyles.tableCell}>
                  <input
                    type="number"
                    name="quantity"
                    value={item.quantity}
                    onChange={(e) => handleItemChange(index, e)}
                    style={{ ...commonStyles.input, border: 'none' }}
                  />
                </td>
                <td style={commonStyles.tableCell}>
                  <input
                    type="number"
                    name="totalBasicPrice"
                    value={item.totalBasicPrice}
                    onChange={(e) => handleItemChange(index, e)}
                    style={{ ...commonStyles.input, border: 'none' }}
                  />
                </td>
                <td style={commonStyles.tableCell}>
                  <input
                    type="number"
                    name="gst"
                    value={item.gst}
                    onChange={(e) => handleItemChange(index, e)}
                    style={{ ...commonStyles.input, border: 'none' }}
                  />
                </td>
                <td style={commonStyles.tableCell}>
                  <input
                    type="number"
                    name="totalAmount"
                    value={item.totalAmount}
                    onChange={(e) => handleItemChange(index, e)}
                    style={{ ...commonStyles.input, border: 'none' }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Buy-back Value</label>
          <input type="number" name="buyBackValue" value={formData.buyBackValue} onChange={handleChange} style={commonStyles.input} />
        </div>

        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Approximate Cost</label>
          <input type="number" name="approximateCost" value={formData.approximateCost} onChange={handleChange} style={commonStyles.input} />
        </div>

        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Head of Account</label>
          <input type="text" name="headOfAccount" value={formData.headOfAccount} onChange={handleChange} style={commonStyles.input} />
        </div>

        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Budget Allotted</label>
          <input type="number" name="budgetAllotted" value={formData.budgetAllotted} onChange={handleChange} style={commonStyles.input} />
        </div>

        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Amount Incurred</label>
          <input type="number" name="amountIncurred" value={formData.amountIncurred} onChange={handleChange} style={commonStyles.input} />
        </div>

        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Balance</label>
          <input
            type="number"
            name="balance"
            value={formData.budgetAllotted - formData.amountIncurred}
            readOnly
            style={{ ...commonStyles.input, ...commonStyles.readOnlyInput }}
          />
        </div>
      </div>

      <div style={commonStyles.buttonContainer}>
        <button onClick={onPreviousStep} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Previous Step</button>

        <button
          onClick={() => generatePdf(`${formData.purchaseId}-convener-approval.pdf`)}
          style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}
        >
          Generate PDF
        </button>

        <button
          onClick={() => handleSave(false)}
          disabled={isLoading}
          style={{
            ...commonStyles.button,
            ...commonStyles.secondaryButton,
            ...(isLoading ? commonStyles.buttonDisabled : {}),
          }}
        >
          Save Draft
        </button>

        <button
          onClick={handleSubmitToHOD}
          disabled={isLoading || isSubmittedToHOD}
          style={{
            ...commonStyles.button,
            ...commonStyles.primaryButton,
            ...(isLoading || isSubmittedToHOD ? commonStyles.buttonDisabled : {}),
          }}
        >
          {isSubmittedToHOD ? 'Request Submitted to HOD' : 'Submit to HOD'}
        </button>

        <button
          onClick={() => handleSave(true)}
          disabled={isLoading || isCompleted}
          style={{
            ...commonStyles.button,
            ...(isCompleted ? commonStyles.successButton : commonStyles.secondaryButton),
            ...(isLoading || isCompleted ? commonStyles.buttonDisabled : {}),
          }}
        >
          {isCompleted ? 'Step 2 Completed' : 'Complete Step 2'}
        </button>

        <button
          onClick={onNextStep}
          disabled={!isCompleted || hodApprovalStatus !== 'approved'}
          style={{
            ...commonStyles.button,
            ...commonStyles.primaryButton,
            ...(!isCompleted || hodApprovalStatus !== 'approved' ? commonStyles.buttonDisabled : {}),
          }}
        >
          Proceed to Next Step
        </button>
      </div>

      <h2 className="text-2xl font-bold mt-10 mb-4 text-center text-blue-400">PDF Preview</h2>
      <div style={commonStyles.previewSection}>
        <div id="pdf-preview-content">{generatePreviewContent()}</div>
      </div>
    </div>
  );
}

export default ConvenerCommitteeApproval;