// BfComparative.js
import React, { useState, useEffect, useRef } from 'react';
import { jsPDF } from 'jspdf';
import { applyPlugin } from 'jspdf-autotable';
import logoSrc from './AUlogo.jpg';

applyPlugin(jsPDF);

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
  dangerButton: {
    backgroundColor: '#dc3545',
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

const toBase64 = (url) =>
  new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.onload = function () {
      const canvas = document.createElement('canvas');
      canvas.width = this.width;
      canvas.height = this.height;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(this, 0, 0);
      const dataURL = canvas.toDataURL('image/jpeg');
      resolve(dataURL);
    };
    img.onerror = () => reject(new Error('Failed to load image for Base64 conversion'));
    img.src = url;
  });

const getFormattedDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  const year = date.getFullYear();
  const month = (date.getMonth() + 1).toString().padStart(2, '0');
  const day = date.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Helper function to define the initial state of the form
const getInitialComparativeData = (purchaseId) => ({
  purchaseId: purchaseId || '',
  statementDate: getFormattedDate(new Date()),
  itemDescription: '',
  quantity: 0,
  vendors: [],
  recommendation: '',
  status: 'draft',
  
});

const ComparativeForm = ({ purchaseId, onPreviousStep, onNextStep }) => {
  const [comparativeData, setComparativeData] = useState(getInitialComparativeData(purchaseId));
  const [status, setStatus] = useState('');
  const [messageType, setMessageType] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [logoBase64, setLogoBase64] = useState('');
  const [isCompleted, setIsCompleted] = useState(false);
  const [lowestVendor, setLowestVendor] = useState(null);
  const pdfPreviewRef = useRef(null);

  useEffect(() => {
    toBase64(logoSrc)
      .then(setLogoBase64)
      .catch((err) => {
        console.error('Logo conversion error:', err);
        setLogoBase64('');
      });
  }, []);
  useEffect(() => {
  const lv = calculateLowestVendor(comparativeData.vendors);
  setComparativeData((prev) => ({ ...prev, lowestVendor: lv }));
}, [comparativeData.vendors]);
useEffect(() => {
  // Whenever vendors or lowest vendor changes, update recommendation
  const recommendationText = generateRecommendation();
  setComparativeData(prev => ({ ...prev, recommendation: recommendationText }));
}, [comparativeData.vendors, comparativeData.lowestVendor]);



  useEffect(() => {
    if (!purchaseId) return;

    const loadData = async () => {
      setIsLoading(true);
      try {
        const response = await fetch(`http://localhost:5000/api/bfcomparative/${purchaseId}`);
        if (!response.ok) {
          throw new Error('Failed to fetch data.');
        }
        const data = await response.json();
        setComparativeData((prev) => ({
          ...prev,
          ...data,
          statementDate: getFormattedDate(data.statementDate),
        }));
        setIsCompleted(data.status === 'submitted');
        setStatus('Comparative statement data loaded.');
        setMessageType('success');
      } catch (error) {
        console.error('Error loading data:', error);
        setStatus('Could not load comparative data. Falling back to default values.');
        setMessageType('warning');
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [purchaseId]);
  const numberToWordMap = {
  0:"Zero", 1:"One", 2:"Two", 3:"Three", 4:"Four", 5:"Five", 6:"Six", 7:"Seven",
  8:"Eight", 9:"Nine", 10:"Ten", 11:"Eleven", 12:"Twelve", 13:"Thirteen", 14:"Fourteen",
  15:"Fifteen", 16:"Sixteen", 17:"Seventeen", 18:"Eighteen", 19:"Nineteen", 20:"Twenty"
};

const generateRecommendation = () => {
  const totalVendors = comparativeData.vendors.length;
  const quotationsReceived = comparativeData.quotationsReceived || totalVendors;
  const lowestVendor = comparativeData.lowestVendor || {};
  const lowestVendorName = lowestVendor.vendorName || "N/A";
  const lowestVendorAddress = lowestVendor.address || ""; // Add address field if available

  // Convert numbers to words if within map, fallback to number as string
  const totalFirmsWord = numberToWordMap[totalVendors] || totalVendors.toString();
  const quotationsReceivedWord = numberToWordMap[quotationsReceived] || quotationsReceived.toString();

  return `Purchase Enquiries were sent to ${totalFirmsWord} firms and quotations were received from ${quotationsReceivedWord} firms. Among the remaining ${quotationsReceivedWord} firms, ${lowestVendorName}${lowestVendorAddress ? ', ' + lowestVendorAddress : ''}, has quoted the lowest total cost.`;
};


  const calculateVendorValues = (vendor) => {
    const amount = vendor.ratePerUnit * comparativeData.quantity;
    const gstAmount = amount * (vendor.gstPercentage / 100);
    const total = amount + gstAmount;
    const buyBackTotal = vendor.buyBackValue * comparativeData.quantity;
    const netValue = total - buyBackTotal;
    return {
      ...vendor,
      amount: parseFloat(amount.toFixed(2)),
      gstAmount: parseFloat(gstAmount.toFixed(2)),
      total: parseFloat(total.toFixed(2)),
      buyBackTotal: parseFloat(buyBackTotal.toFixed(2)),
      netValue: parseFloat(netValue.toFixed(2)),
    };
  };
  const calculateLowestVendor = (vendors) => {
  return vendors.reduce((min, v) => (!min || v.netValue < min.netValue ? v : min), null);
};

  const handleVendorInputChange = (index, e) => {
    const { name, value } = e.target;
    const newVendors = [...comparativeData.vendors];
    const updatedVendor = { ...newVendors[index], [name]: parseFloat(value) || 0 };
    newVendors[index] = calculateVendorValues(updatedVendor);
    setComparativeData((prev) => ({
      ...prev,
      vendors: newVendors,
    }));
  };

  const handleVendorStringInputChange = (index, e) => {
    const { name, value } = e.target;
    const newVendors = [...comparativeData.vendors];
    newVendors[index] = { ...newVendors[index], [name]: value };
    setComparativeData((prev) => ({
      ...prev,
      vendors: newVendors,
    }));
  };

  const handleGeneralInputChange = (e) => {
    const { name, value } = e.target;
    setComparativeData((prev) => ({ ...prev, [name]: value }));
  };
  
  const handleAddVendor = () => {
    const newVendor = {
      vendorName: '',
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
    };
    setComparativeData((prev) => ({
      ...prev,
      vendors: [...prev.vendors, newVendor],
    }));
  };

  const handleReset = () => {
    setComparativeData(getInitialComparativeData(purchaseId));
    setIsCompleted(false);
    setStatus('');
    setMessageType('');
  };

  const handleSaveDraft = async () => {
    setIsLoading(true);
    setStatus('');
    setMessageType('');
    try {
      const payload = {
  ...comparativeData,
  lowestVendor: comparativeData.lowestVendor,
  status: 'draft' // or 'submitted'
};
      const response = await fetch(`http://localhost:5000/api/bfcomparative/${purchaseId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...comparativeData, status: 'draft' }),
      });
      if (!response.ok) throw new Error('Failed to save draft.');
      setStatus('Draft saved successfully!');
      setMessageType('success');
    } catch (err) {
      console.error('Error saving draft:', err);
      setStatus(`Error: ${err.message}`);
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleComplete = async () => {
    setIsLoading(true);
    setStatus('');
    setMessageType('');
    try {
      const response = await fetch(`http://localhost:5000/api/bfcomparative/${purchaseId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...comparativeData, status: 'submitted' }),
      });
      if (!response.ok) throw new Error('Failed to submit comparative statement.');
      setIsCompleted(true);
      setStatus('Comparative statement submitted successfully!');
      setMessageType('success');
    } catch (err) {
      console.error('Error submitting statement:', err);
      setStatus(`Error: ${err.message}`);
      setMessageType('error');
      setIsCompleted(false);
    } finally {
      setIsLoading(false);
    }
  };
  const getLowestVendor = (vendors) => {
  if (!vendors || vendors.length === 0) return null;
  return vendors.reduce((min, v) => (min === null || v.netValue < min.netValue ? v : min), null);
};

const payload = {
  ...comparativeData,
  lowestVendor,  // Add separately in DB document
  status: 'draft', // or 'submitted'
};
  const generatePDF = () => {
    const doc = new jsPDF({
      orientation: 'landscape',
    });
    let yPos = 10;
    const pageWidth = doc.internal.pageSize.width;

    // Add Logo and Header
    if (logoBase64) {
      doc.addImage(logoBase64, 'JPEG', 10, yPos, 20, 20);
    }
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Comparative Statement', pageWidth / 2, yPos + 5, { align: 'center' });
    doc.setFontSize(10);
    doc.text('DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING', pageWidth / 2, yPos + 15, { align: 'center' });
    doc.text('COLLEGE OF ENGINEERING GUINDY CAMPUS, ANNA UNIVERSITY, CHENNAI 600 025.', pageWidth / 2, yPos + 20, { align: 'center' });
    yPos += 30;
    

    // Basic Info
    doc.setFont('helvetica', 'normal');
    doc.text(`Purchase ID: ${comparativeData.purchaseId}`, 10, yPos);
    doc.text(`Statement Date: ${comparativeData.statementDate}`, pageWidth - 10, yPos, { align: 'right' });
    yPos += 7;
    doc.text(`Item Description: ${comparativeData.itemDescription}`, 10, yPos);
    yPos += 7;
    doc.text(`Quantity: ${comparativeData.quantity}`, 10, yPos);
    yPos += 15;

    let finalY = yPos;

    if (comparativeData.vendors && comparativeData.vendors.length > 0) {
      const tableColumn = [
        "Vendor Name", "Rate/Unit", "Amount", "GST %", "GST Amount", "Total",
        "Buy-Back Value", "Buy-Back Total", "Net Value", "Make", "Warranty",
        "Payment Terms", "Delivery Period", "Validity", "GST No"
      ];
      const tableRows = comparativeData.vendors.map(vendor => [
        vendor.vendorName, vendor.ratePerUnit, vendor.amount, vendor.gstPercentage,
        vendor.gstAmount, vendor.total, vendor.buyBackValue, vendor.buyBackTotal,
        vendor.netValue, vendor.make, vendor.warranty, vendor.paymentTerms,
        vendor.deliveryPeriod, vendor.validity, vendor.gstNo
      ]);

      doc.autoTable({
        head: [tableColumn],
        body: tableRows,
        startY: yPos,
        theme: 'grid',
        styles: { fontSize: 8, cellPadding: 2, halign: 'center' },
        headStyles: { fillColor: [20, 31, 42], textColor: [224, 225, 221], fontStyle: 'bold' },
        columnStyles: { 0: { halign: 'left' }, 8: { fontStyle: 'bold' } },
        didDrawPage: (data) => {
          finalY = data.cursor.y;
        }
      });

      if (doc.autoTable.previous) {
        finalY = doc.autoTable.previous.finalY;
      }
    }
    
    

    // Add text with sufficient spacing after the table, using finalY
    const lineSpacing = 10;
    const paddingAfterTable = 15;
    doc.setFontSize(10);
    doc.text(`Recommendation: ${comparativeData.recommendation}`, 10, finalY + paddingAfterTable);
    
    doc.text('Approved by:', 10, finalY + paddingAfterTable + lineSpacing);
    doc.text('______________________', 10, finalY + paddingAfterTable + lineSpacing + 5);
    doc.text('Head of Department(i/c)', 10, finalY + paddingAfterTable + lineSpacing + 10);
    
    doc.save(`Comparative_Statement_${comparativeData.purchaseId}.pdf`);
  };

  const renderComparativeTable = () => (
    <div style={{ overflowX: 'auto', marginTop: '2rem' }}>
      <h3 style={{ ...commonStyles.label, marginBottom: '1rem' }}>Comparative Table</h3>
      <table style={{ width: '100%', borderCollapse: 'collapse', backgroundColor: '#162E4D' }}>
        <thead>
          <tr>
            <th style={{ border: '1px solid #415A77', padding: '0.75rem' }}>Vendor Name</th>
            <th style={{ border: '1px solid #415A77', padding: '0.75rem' }}>Rate/Unit</th>
            <th style={{ border: '1px solid #415A77', padding: '0.75rem' }}>Amount</th>
            <th style={{ border: '1px solid #415A77', padding: '0.75rem' }}>GST %</th>
            <th style={{ border: '1px solid #415A77', padding: '0.75rem' }}>GST Amount</th>
            <th style={{ border: '1px solid #415A77', padding: '0.75rem' }}>Total</th>
            <th style={{ border: '1px solid #415A77', padding: '0.75rem' }}>Buy-Back Value</th>
            <th style={{ border: '1px solid #415A77', padding: '0.75rem' }}>Buy-Back Total</th>
            <th style={{ border: '1px solid #415A77', padding: '0.75rem' }}>Net Value</th>
            <th style={{ border: '1px solid #415A77', padding: '0.75rem' }}>Make</th>
            <th style={{ border: '1px solid #415A77', padding: '0.75rem' }}>Warranty</th>
            <th style={{ border: '1px solid #415A77', padding: '0.75rem' }}>Payment Terms</th>
            <th style={{ border: '1px solid #415A77', padding: '0.75rem' }}>Delivery Period</th>
            <th style={{ border: '1px solid #415A77', padding: '0.75rem' }}>Validity</th>
            <th style={{ border: '1px solid #415A77', padding: '0.75rem' }}>GST No</th>
          </tr>
        </thead>
        <tbody>
          {comparativeData.vendors.map((vendor, index) => (
            <tr key={index}>
              <td style={{ border: '1px solid #415A77', padding: '0.75rem' }}>
                <input
                  type="text"
                  name="vendorName"
                  value={vendor.vendorName}
                  onChange={(e) => handleVendorStringInputChange(index, e)}
                  style={{ ...commonStyles.input, width: 'auto' }}
                />
              </td>
              <td style={{ border: '1px solid #415A77', padding: '0.75rem' }}>
                <input
                  type="number"
                  name="ratePerUnit"
                  value={vendor.ratePerUnit}
                  onChange={(e) => handleVendorInputChange(index, e)}
                  style={{ ...commonStyles.input, width: 'auto' }}
                />
              </td>
              <td style={{ border: '1px solid #415A77', padding: '0.75rem' }}>
                <input
                  type="number"
                  name="amount"
                  value={vendor.amount}
                  readOnly
                  style={{ ...commonStyles.input, ...commonStyles.readOnlyInput, width: 'auto' }}
                />
              </td>
              <td style={{ border: '1px solid #415A77', padding: '0.75rem' }}>
                <input
                  type="number"
                  name="gstPercentage"
                  value={vendor.gstPercentage}
                  onChange={(e) => handleVendorInputChange(index, e)}
                  style={{ ...commonStyles.input, width: 'auto' }}
                />
              </td>
              <td style={{ border: '1px solid #415A77', padding: '0.75rem' }}>
                <input
                  type="number"
                  name="gstAmount"
                  value={vendor.gstAmount}
                  readOnly
                  style={{ ...commonStyles.input, ...commonStyles.readOnlyInput, width: 'auto' }}
                />
              </td>
              <td style={{ border: '1px solid #415A77', padding: '0.75rem' }}>
                <input
                  type="number"
                  name="total"
                  value={vendor.total}
                  readOnly
                  style={{ ...commonStyles.input, ...commonStyles.readOnlyInput, width: 'auto' }}
                />
              </td>
              <td style={{ border: '1px solid #415A77', padding: '0.75rem' }}>
                <input
                  type="number"
                  name="buyBackValue"
                  value={vendor.buyBackValue}
                  onChange={(e) => handleVendorInputChange(index, e)}
                  style={{ ...commonStyles.input, width: 'auto' }}
                />
              </td>
              <td style={{ border: '1px solid #415A77', padding: '0.75rem' }}>
                <input
                  type="number"
                  name="buyBackTotal"
                  value={vendor.buyBackTotal}
                  readOnly
                  style={{ ...commonStyles.input, ...commonStyles.readOnlyInput, width: 'auto' }}
                />
              </td>
              <td style={{ border: '1px solid #415A77', padding: '0.75rem', fontWeight: 'bold' }}>
                <input
                  type="number"
                  name="netValue"
                  value={vendor.netValue}
                  readOnly
                  style={{ ...commonStyles.input, ...commonStyles.readOnlyInput, width: 'auto' }}
                />
              </td>
              <td style={{ border: '1px solid #415A77', padding: '0.75rem' }}>
                <input
                  type="text"
                  name="make"
                  value={vendor.make}
                  onChange={(e) => handleVendorStringInputChange(index, e)}
                  style={{ ...commonStyles.input, width: 'auto' }}
                />
              </td>
              <td style={{ border: '1px solid #415A77', padding: '0.75rem' }}>
                <input
                  type="text"
                  name="warranty"
                  value={vendor.warranty}
                  onChange={(e) => handleVendorStringInputChange(index, e)}
                  style={{ ...commonStyles.input, width: 'auto' }}
                />
              </td>
              <td style={{ border: '1px solid #415A77', padding: '0.75rem' }}>
                <input
                  type="text"
                  name="paymentTerms"
                  value={vendor.paymentTerms}
                  onChange={(e) => handleVendorStringInputChange(index, e)}
                  style={{ ...commonStyles.input, width: 'auto' }}
                />
              </td>
              <td style={{ border: '1px solid #415A77', padding: '0.75rem' }}>
                <input
                  type="text"
                  name="deliveryPeriod"
                  value={vendor.deliveryPeriod}
                  onChange={(e) => handleVendorStringInputChange(index, e)}
                  style={{ ...commonStyles.input, width: 'auto' }}
                />
              </td>
              <td style={{ border: '1px solid #415A77', padding: '0.75rem' }}>
                <input
                  type="text"
                  name="validity"
                  value={vendor.validity}
                  onChange={(e) => handleVendorStringInputChange(index, e)}
                  style={{ ...commonStyles.input, width: 'auto' }}
                />
              </td>
              <td style={{ border: '1px solid #415A77', padding: '0.75rem' }}>
                <input
                  type="text"
                  name="gstNo"
                  value={vendor.gstNo}
                  onChange={(e) => handleVendorStringInputChange(index, e)}
                  style={{ ...commonStyles.input, width: 'auto' }}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const renderPdfContent = () => {
    const tableHeaders = ["Vendor Name", "Rate/Unit", "Amount", "GST %", "GST Amount", "Total", "Buy-Back Value", "Buy-Back Total", "Net Value", "Make", "Warranty", "Payment Terms", "Delivery Period", "Validity", "GST No"];
    
    return (
      <div style={{ padding: '20mm', fontSize: '10pt', lineHeight: 1.5, fontFamily: 'Helvetica' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '20px' }}>
          {logoBase64 && (
            <img src={logoBase64} alt="AU Logo" style={{ width: 80, height: 80, marginRight: '20px' }} />
          )}
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontWeight: 'bold', fontSize: '14pt' }}>Comparative Statement</p>
            <p style={{ fontSize: '10pt' }}>DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING</p>
            <p style={{ fontSize: '10pt' }}>COLLEGE OF ENGINEERING GUINDY CAMPUS, ANNA UNIVERSITY, CHENNAI 600 025.</p>
          </div>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
          <p>Purchase ID: {comparativeData.purchaseId}</p>
          <p>Statement Date: {comparativeData.statementDate}</p>
        </div>
        <p>Item Description: {comparativeData.itemDescription}</p>
        <p>Quantity: {comparativeData.quantity}</p>
        
        <h3 style={{ marginTop: '20px', fontWeight: 'bold' }}>Comparative Table</h3>
        {comparativeData.vendors.length > 0 ? (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
              <thead>
                <tr style={{ backgroundColor: '#f2f2f2', color: '#000000' }}>
                  {tableHeaders.map((header, index) => (
                    <th key={index} style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparativeData.vendors.map((vendor, index) => (
                  <tr key={index}>
                    <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'left' }}>{vendor.vendorName}</td>
                    <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>{vendor.ratePerUnit}</td>
                    <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>{vendor.amount}</td>
                    <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>{vendor.gstPercentage}</td>
                    <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>{vendor.gstAmount}</td>
                    <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>{vendor.total}</td>
                    <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>{vendor.buyBackValue}</td>
                    <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>{vendor.buyBackTotal}</td>
                    <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center', fontWeight: 'bold' }}>{vendor.netValue}</td>
                    <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>{vendor.make}</td>
                    <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>{vendor.warranty}</td>
                    <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>{vendor.paymentTerms}</td>
                    <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>{vendor.deliveryPeriod}</td>
                    <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>{vendor.validity}</td>
                    <td style={{ border: '1px solid #ddd', padding: '8px', textAlign: 'center' }}>{vendor.gstNo}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p style={{ fontStyle: 'italic', marginTop: '10px' }}>No vendor data to display.</p>
        )}
        
        <p style={{ marginTop: '20px' }}>Recommendation: {comparativeData.recommendation}</p>
        
        <div style={{ marginTop: '50px' }}>
          <p>Approved by:</p>
          <p>______________________</p>
          <p>Head of Department(i/c)</p>
        </div>
      </div>
    );
  };

  return (
    <div style={commonStyles.container}>
      <h1 style={commonStyles.header}>Comparative Statement (Step 4)</h1>
      {status && (
        <div style={{ ...commonStyles.statusMessageContainer, ...commonStyles[messageType] }}>
          {status}
        </div>
      )}

      <div style={commonStyles.formSection}>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Purchase ID</label>
          <input
            type="text"
            name="purchaseId"
            value={comparativeData.purchaseId}
            readOnly
            style={{ ...commonStyles.input, ...commonStyles.readOnlyInput }}
          />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Statement Date</label>
          <input
            type="date"
            name="statementDate"
            value={comparativeData.statementDate}
            onChange={handleGeneralInputChange}
            style={commonStyles.input}
          />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Item Description</label>
          <input
            type="text"
            name="itemDescription"
            value={comparativeData.itemDescription}
            readOnly
            style={{ ...commonStyles.input, ...commonStyles.readOnlyInput }}
          />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Quantity</label>
          <input
            type="number"
            name="quantity"
            value={comparativeData.quantity}
            readOnly
            style={{ ...commonStyles.input, ...commonStyles.readOnlyInput }}
          />
        </div>

        {renderComparativeTable()}
        <button
          onClick={handleAddVendor}
          style={{ ...commonStyles.button, ...commonStyles.secondaryButton, marginTop: '1rem' }}
        >
          Add Vendor
        </button>

        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Recommendation</label>
          <textarea
            name="recommendation"
            value={comparativeData.recommendation}
            onChange={handleGeneralInputChange}
            rows="4"
            style={commonStyles.input}
          />
        </div>
      </div>

      <div style={commonStyles.buttonContainer}>
        <button
          onClick={onPreviousStep}
          style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}
        >
          Previous Step
        </button>
        <button
          onClick={handleReset}
          style={{ ...commonStyles.button, ...commonStyles.dangerButton }}
          disabled={isLoading}
        >
          Reset
        </button>
        <button
          onClick={handleSaveDraft}
          
          style={{
            ...commonStyles.button,
            ...commonStyles.secondaryButton,
            
          }}
        >
          Save Draft
        </button>
        <button
          onClick={handleComplete}
          disabled={isLoading || isCompleted}
          style={{
            ...commonStyles.button,
            ...commonStyles.successButton,
            ...((isLoading || isCompleted) ? commonStyles.buttonDisabled : {}),
          }}
        >
          Complete
        </button>
        <button
          onClick={onNextStep}
          disabled={!isCompleted}
          style={{
            ...commonStyles.button,
            ...commonStyles.primaryButton,
            ...(!isCompleted ? commonStyles.buttonDisabled : {}),
          }}
        >
          Proceed to Next Step
        </button>
        <button
          onClick={generatePDF}
          style={{ ...commonStyles.button, ...commonStyles.primaryButton }}
        >
          Generate PDF
        </button>
      </div>

      <h2 style={{ ...commonStyles.header, marginTop: '2rem' }}>PDF Preview</h2>
      <div style={commonStyles.previewSection} ref={pdfPreviewRef}>
        {renderPdfContent()}
      </div>
    </div>
  );
};

export default ComparativeForm;