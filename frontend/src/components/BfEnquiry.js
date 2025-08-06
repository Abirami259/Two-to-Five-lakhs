import React, { useState, useRef, useEffect } from 'react';
import { jsPDF } from 'jspdf';
import logoSrc from './AUlogo.jpg'; // Imported as URL, will convert to Base64 below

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

// Utility: Convert image URL to Base64 asynchronously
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

const getFormattedDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = (today.getMonth() + 1).toString().padStart(2, '0');
  const day = today.getDate().toString().padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const EnquiryForm = ({ purchaseId, onNextStep, onPreviousStep }) => {
  const [formData, setFormData] = useState({
    purchaseId: purchaseId || '',
    lrno: '',
    subject: '',
    dueDate: '',
    itemDetails: [{ description: '', quantity: '' }],
    vendors: [],
  });

  const [lrnoIndex, setLrnoIndex] = useState(1);
  const [newVendor, setNewVendor] = useState({ name: '', address: '' });
  const [status, setStatus] = useState('');
  const [messageType, setMessageType] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const pdfRef = useRef(null);
  const [isCompleted, setIsCompleted] = useState(false);
  // We hold base64 logo here once loaded
  const [logoBase64, setLogoBase64] = useState('');

  // Convert logo on mount
  useEffect(() => {
    toBase64(logoSrc)
      .then(setLogoBase64)
      .catch((err) => {
        console.error('Logo conversion error:', err);
        setLogoBase64(''); // fallback to empty, won't crash PDF but no logo shown
      });
  }, []);

  // Load data if purchaseId provided
  useEffect(() => {
    if (!purchaseId) return;

    const loadData = async () => {
      try {
        const response = await fetch(`http://localhost:5000/api/bfenquiry/${purchaseId}`);
        if (!response.ok) throw new Error('Failed to fetch data from backend.');
        const data = await response.json();
        setFormData((prev) => ({
          ...prev,
          purchaseId: data.purchaseId || prev.purchaseId,
          lrno: data.lrNo || prev.lrno,
          subject: data.subject || prev.subject,
          dueDate: data.date || prev.dueDate,
          itemDetails: data.items?.length
            ? data.items.map((item) => ({
                description: item.itemDescription || '',
                quantity: item.quantity || '',
              }))
            : [{ description: '', quantity: '' }],
          vendors: data.vendors || [],
        }));
        setStatus('Data loaded successfully.');
        setMessageType('success');
      } catch (error) {
        console.error('Error loading data:', error);
        setStatus('Could not load data.');
        setMessageType('error');
      }
    };

    loadData();
  }, [purchaseId]);

  // Prevent infinite update loops for lrno generation by checking change
  useEffect(() => {
    if (formData.itemDetails.length > 0 && formData.itemDetails[0].description) {
      const formattedItemName = formData.itemDetails[0].description.replace(/[^a-zA-Z0-9]/g, '_').toLowerCase();
      const currentYear = new Date().getFullYear();
      const nextYear = currentYear + 1;
      const newLrno = `DCSE/${formattedItemName}/${String(lrnoIndex).padStart(2, '0')}/${currentYear}-${nextYear}`;
      if (formData.lrno !== newLrno) {
        setFormData((prev) => ({
          ...prev,
          lrno: newLrno,
        }));
      }
    }
  }, [formData.itemDetails, lrnoIndex]);

  // Safe getters for first itemDetails entry to avoid runtime errors
  const firstItem = formData.itemDetails && formData.itemDetails.length > 0
    ? formData.itemDetails[0]
    : { description: '', quantity: '' };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleItemChange = (index, e) => {
    const { name, value } = e.target;
    const newItemDetails = [...formData.itemDetails];
    newItemDetails[index] = { ...newItemDetails[index], [name]: value };
    setFormData((prev) => ({ ...prev, itemDetails: newItemDetails }));
  };

  const handleAddVendor = () => {
    if (newVendor.name.trim() && newVendor.address.trim()) {
      setFormData((prev) => ({
        ...prev,
        vendors: [...prev.vendors, newVendor],
      }));
      setNewVendor({ name: '', address: '' });
      setStatus('Vendor added successfully.');
      setMessageType('success');
    } else {
      setStatus('Please fill both vendor name and address before adding.');
      setMessageType('warning');
    }
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    let yPos = 20;
    const pageHeight = doc.internal.pageSize.height;
    const margin = 20;
    const availableHeight = pageHeight - margin;

    const addPage = () => {
      doc.addPage();
      yPos = margin;
    };

    const checkPageBreak = (requiredHeight) => {
      if (yPos + requiredHeight > availableHeight) {
        addPage();
      }
    };

    // Add Logo and Header (use base64 logo)
    if (logoBase64) {
      doc.addImage(logoBase64, 'JPEG', 20, yPos, 20, 20);
    }
    doc.setFontSize(12);
    doc.setFont('times', 'bold');
    doc.text('DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING', 105, yPos + 5, null, null, 'center');
    doc.setFont('times', 'normal');
    doc.text('COLLEGE OF ENGINEERING GUINDY CAMPUS', 105, yPos + 10, null, null, 'center');
    doc.text('ANNA UNIVERSITY, CHENNAI 600 025.', 105, yPos + 15, null, null, 'center');
    yPos += 30;

    // Add Lr.No and Date
    checkPageBreak(15);
    doc.text(`Lr.No. ${formData.lrno}`, 20, yPos);
    doc.text(`Dated: ${getFormattedDate()}`, 180, yPos, null, null, 'right');
    yPos += 15;

    // Add To and Vendor Addresses
    checkPageBreak(10);
    doc.text('To', 20, yPos);
    yPos += 10;
    if (formData.vendors.length > 0) {
      formData.vendors.forEach((vendor) => {
        const vendorNameHeight = 5;
        const addressLines = doc.splitTextToSize(String(vendor.address), 160);
        const addressHeight = addressLines.length * 5;
        checkPageBreak(vendorNameHeight + addressHeight + 5);
        doc.text(String(vendor.name), 20, yPos);
        yPos += vendorNameHeight;
        doc.text(addressLines, 20, yPos);
        yPos += addressHeight + 5;
      });
    } else {
      checkPageBreak(10);
      doc.text('Address to be enclosed', 20, yPos);
      yPos += 10;
    }

    // Add Sir/Madam and Subject
    checkPageBreak(25);
    doc.text('Sir/Madam,', 20, yPos);
    yPos += 10;
    doc.setFont('times', 'bold');
    const subjectText = `Sub: DCSE Anna University - Quotation called for towards Purchase of ${formData.subject || 'Items'} - Reg.`;
    doc.text(subjectText, 20, yPos);
    const subjectWidth = doc.getTextWidth(subjectText);
    doc.line(20, yPos + 1, 20 + subjectWidth, yPos + 1);
    yPos += 7;
    doc.setFont('times', 'normal');

    // Add main body paragraph
    const bodyText = `Please furnish your quotation, in duplicate, for the items described in the schedule below in a closed cover addressed to:

The Head of the Department
Department of Computer Science and Engineering,
CEG Campus, Anna University, Chennai 600 025.

so as to reach on or before ${formData.dueDate || 'date'}.

The cover containing the quotation in duplicate may be sent by post duly sealed with wax and superscripted as Quotation as per Lr.No. ${formData.lrno}, Dated: ${getFormattedDate()} due on ${formData.dueDate || 'date'}.

Quotations should be furnished only for the items required and available in ready stock, for free delivery in the institution and should contain details such as (i) Make/Brand/Type of the items offered, (ii) Complete specifications of the items offered including the materials, (iii) Illustrative pamphlets/drawings, (iv) HSN Code (v) ISI Certificate, if any wherever available.

ST and SC, packing and forwarding charges for free delivery in the institution should be furnished separately. The rates quoted will be taken as net and for free delivery in the institution, if the above details are not furnished. The form of Certificate will be issued in respect of items for which C.S.T is chargeable. The C or D Form is not applicable in respect of this institution. Off Season and Special Discount, if any, applicable to Educational Institution may please be indicated separately. In case of quoting special academic price the original price of the items may also be quoted.

The required delivery period for the supply of the items and the validity period for the rates quoted may also be separately mentioned. Advance payment or payment against delivery is not normally possible. Quotations should not be sent through anyone, unless specifically required to do so, under proper authorization, or delivered in person under any circumstances. Please note that quotations received in covers which are not sealed and which are received late will not be considered. Please mentioned separate GST Number. Please avoid sending the quotations towards the close of the last date.`;
    const bodyLines = doc.splitTextToSize(bodyText, 170);
    checkPageBreak(bodyLines.length * 5 + 10);
    doc.text(bodyLines, 20, yPos);
    yPos += bodyLines.length * 5 + 10;

    // Add Schedule of Items table
    checkPageBreak(20 + formData.itemDetails.length * 8);
    doc.setFont('times', 'bold');
    doc.text('Schedule of Items', 20, yPos);
    yPos += 5;

    // Table creation for items
    const tableHeaders = ['Item Description', 'Quantity in Nos.'];
    const tableData = formData.itemDetails.map((item) => [item.description, item.quantity]);
    const tableHeaderHeight = 8;
    const tableRowHeight = 8;

    checkPageBreak(tableHeaderHeight);
    doc.setDrawColor(0);
    doc.setFillColor(242, 242, 242);
    doc.rect(20, yPos, 170, tableHeaderHeight, 'F');
    doc.setLineWidth(0.1);
    doc.line(20, yPos, 190, yPos);
    doc.line(20, yPos + tableHeaderHeight, 190, yPos + tableHeaderHeight);
    doc.setFont('times', 'bold');
    doc.text(tableHeaders[0], 22, yPos + 5);
    doc.text(tableHeaders[1], 150, yPos + 5);
    yPos += tableHeaderHeight;

    doc.setFont('times', 'normal');
    tableData.forEach((row) => {
      checkPageBreak(tableRowHeight);
      doc.rect(20, yPos, 170, tableRowHeight);
      doc.text(String(row[0]), 22, yPos + 5);
      doc.text(String(row[1]), 150, yPos + 5);
      yPos += tableRowHeight;
    });

    yPos += 10;

    // Add Terms and Conditions
    const terms = [
      'Battery batch certificate shall be given indicating date of manufacturing (Not Before 6 Months).',
      'Old Batteries shall be taken from existing places.',
      'Please visit for installation and buy back of batteries.',
    ];
    checkPageBreak(15 + terms.length * 5);
    doc.setFont('times', 'bold');
    doc.text('Terms and Conditions:', 20, yPos);
    yPos += 5;
    doc.setFont('times', 'normal');
    terms.forEach((term) => {
      doc.text(`\u2022 ${term}`, 25, yPos);
      yPos += 5;
    });

    // Add List of Vendors table
    yPos += 10;
    doc.setFont('times', 'bold');
    doc.text('List of Vendors/Suppliers to Whom Enquiry is sent:', 20, yPos);
    yPos += 5;

    const vendorHeaders = ['S. No.', 'Vendor Name', 'Vendor Address'];
    const vendorTableHeaderHeight = 8;
    const vendorTableRowHeight = 8;

    checkPageBreak(vendorTableHeaderHeight);
    doc.setFillColor(242, 242, 242);
    doc.rect(20, yPos, 170, vendorTableHeaderHeight, 'F');
    doc.setLineWidth(0.1);
    doc.line(20, yPos, 190, yPos);
    doc.line(20, yPos + vendorTableHeaderHeight, 190, yPos + vendorTableHeaderHeight);
    doc.setFont('times', 'bold');
    doc.text(vendorHeaders[0], 22, yPos + 5);
    doc.text(vendorHeaders[1], 50, yPos + 5);
    doc.text(vendorHeaders[2], 120, yPos + 5);
    yPos += vendorTableHeaderHeight;

    doc.setFont('times', 'normal');
    if (formData.vendors.length > 0) {
      formData.vendors.forEach((vendor, index) => {
        const vendorAddressLines = doc.splitTextToSize(String(vendor.address), 65);
        const vendorAddressHeight = vendorAddressLines.length * 5;
        const requiredRowHeight = Math.max(vendorTableRowHeight, vendorAddressHeight + 2);

        checkPageBreak(requiredRowHeight);
        doc.rect(20, yPos, 170, requiredRowHeight);
        doc.text(String(index + 1), 22, yPos + 5);
        doc.text(String(vendor.name), 50, yPos + 5);
        doc.text(vendorAddressLines, 120, yPos + 5);
        yPos += requiredRowHeight;
      });
    } else {
      checkPageBreak(vendorTableRowHeight);
      doc.rect(20, yPos, 170, vendorTableRowHeight);
      doc.text('No vendors added yet.', 105, yPos + 5, null, null, 'center');
      yPos += vendorTableRowHeight;
    }

    yPos += 20;

    // Add signature
    checkPageBreak(10);
    doc.text('HEAD OF THE DEPARTMENT(I/c)', 180, yPos, null, null, 'right');
    doc.save(`Enquiry_${formData.lrno || 'unknown'}.pdf`);
  };

  const handleSaveDraft = async () => {
    setIsLoading(true);
    setStatus('');
    setMessageType('');
    try {
      const payload = {
        purchaseId: formData.purchaseId,
        lrNo: formData.lrno,
        date: formData.dueDate,
        vendors: formData.vendors,
        subject: formData.subject,
        items: formData.itemDetails.map((item, index) => ({
          slNo: index + 1,
          itemDescription: item.description,
          quantity: item.quantity,
        })),
        status: 'draft',
      };
      const response = await fetch(`http://localhost:5000/api/bfenquiry/${formData.purchaseId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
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

  const renderPdfContent = () => (
    <div style={{ padding: '20mm', fontSize: '12pt', lineHeight: 1.5, fontFamily: 'Times New Roman' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
        <img
          src={logoSrc}
          alt="Anna University Logo"
          style={{ width: 80, height: 80, marginRight: 20 }}
        />
        <div style={{ textAlign: 'center' }}>
          <p style={{ fontWeight: 'bold' }}>DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING</p>
          <p>COLLEGE OF ENGINEERING GUINDY CAMPUS</p>
          <p>ANNA UNIVERSITY, CHENNAI 600 025.</p>
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 20 }}>
        <p>Lr.No. {formData.lrno}</p>
        <p>Dated: {getFormattedDate()}</p>
      </div>
      <p style={{ marginBottom: 20 }}>To</p>
      <div style={{ marginBottom: 20 }}>
        {formData.vendors.length > 0 ? (
          formData.vendors.map((vendor, index) => (
            <div key={index} style={{ marginBottom: 10 }}>
              <p>{vendor.name}</p>
              <p>
                {vendor.address.split('\n').map((line, i) => (
                  <span key={i}>
                    {line}
                    <br />
                  </span>
                ))}
              </p>
            </div>
          ))
        ) : (
          <p>Address to be enclosed</p>
        )}
      </div>
      <p style={{ marginBottom: 10 }}>Sir/Madam,</p>
      <p style={{ marginBottom: 10 }}>
        <span style={{ textDecoration: 'underline' }}>
          Sub: DCSE Anna University - Quotation called for towards Purchase of {formData.subject || 'Items'} - Reg.
        </span>
      </p>
      <p style={{ marginTop: 20 }}>
        Please furnish your quotation, in duplicate, for the items described in the schedule below in a closed cover addressed to:
      </p>
      <div style={{ margin: '20px 0 20px 40px' }}>
        <p>The Head of the Department</p>
        <p>Department of Computer Science and Engineering,</p>
        <p>CEG Campus, Anna University, Chennai 600 025.</p>
      </div>
      <p>
        so as to reach on or before {formData.dueDate || 'date'}.
      </p>
      <p style={{ marginTop: 20 }}>
        The cover containing the quotation in duplicate may be sent by post duly sealed with wax and superscripted as Quotation as per Lr.No. {formData.lrno}, Dated: {getFormattedDate()} due on {formData.dueDate || 'date'}.
      </p>
      <p style={{ marginTop: 20 }}>
        Quotations should be furnished only for the items required and available in ready stock, for free delivery in the institution and should contain details such as (i) Make/Brand/Type of the items offered, (ii) Complete specifications of the items offered including the materials, (iii) Illustrative pamphlets/drawings, (iv) HSN Code (v) ISI Certificate, if any wherever available.
      </p>
      <p style={{ marginTop: 20 }}>
        ST and SC, packing and forwarding charges for free delivery in the institution should be furnished separately. The rates quoted will be taken as net and for free delivery in the institution, if the above details are not furnished. The form of Certificate will be issued in respect of items for which C.S.T is chargeable. The C or D Form is not applicable in respect of this institution. Off Season and Special Discount, if any, applicable to Educational Institution may please be indicated separately. In case of quoting special academic price the original price of the items may also be quoted.
      </p>
      <p style={{ marginTop: 20 }}>
        The required delivery period for the supply of the items and the validity period for the rates quoted may also be separately mentioned. Advance payment or payment against delivery is not normally possible. Quotations should not be sent through anyone, unless specifically required to do so, under proper authorization, or delivered in person under any circumstances. Please note that quotations received in covers which are not sealed and which are received late will not be considered. Please mentioned separate GST Number. Please avoid sending the quotations towards the close of the last date.
      </p>
      <p style={{ marginTop: 20, fontWeight: 'bold' }}>Schedule of Items</p>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 10, marginBottom: 20 }}>
        <thead>
          <tr>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left', fontWeight: 'bold' }}>Item Description</th>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left', fontWeight: 'bold' }}>Quantity in Nos.</th>
          </tr>
        </thead>
        <tbody>
          {formData.itemDetails.map((item, index) => (
            <tr key={index}>
              <td style={{ border: '1px solid black', padding: 8 }}>{item.description}</td>
              <td style={{ border: '1px solid black', padding: 8 }}>{item.quantity}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p style={{ marginTop: 20, fontWeight: 'bold' }}>Terms and Conditions:</p>
      <ul style={{ marginLeft: 20, listStyleType: 'disc' }}>
        <li>Battery batch certificate shall be given indicating date of manufacturing (Not Before 6 Months).</li>
        <li>Old Batteries shall be taken from existing places.</li>
        <li>Please visit for installation and buy back of batteries.</li>
      </ul>
      <p style={{ marginTop: 20, fontWeight: 'bold' }}>List of Vendors/Suppliers to Whom Enquiry is sent:</p>
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 10, marginBottom: 20 }}>
        <thead>
          <tr>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left', fontWeight: 'bold' }}>S. No.</th>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left', fontWeight: 'bold' }}>Vendor Name</th>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left', fontWeight: 'bold' }}>Vendor Address</th>
          </tr>
        </thead>
        <tbody>
          {formData.vendors.length > 0 ? (
            formData.vendors.map((vendor, index) => (
              <tr key={index}>
                <td style={{ border: '1px solid black', padding: 8 }}>{index + 1}</td>
                <td style={{ border: '1px solid black', padding: 8 }}>{vendor.name}</td>
                <td style={{ border: '1px solid black', padding: 8 }}>{vendor.address}</td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan="3" style={{ border: '1px solid black', padding: 8, textAlign: 'center' }}>No vendors added yet.</td>
            </tr>
          )}
        </tbody>
      </table>
      <div style={{ textAlign: 'right', marginTop: 50 }}>
        <p>HEAD OF THE DEPARTMENT(I/c)</p>
      </div>
    </div>
  );

  return (
    <div style={commonStyles.container}>
      <h1 style={commonStyles.header}>Enquiry (Step 3)</h1>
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
            value={formData.purchaseId}
            readOnly
            style={{ ...commonStyles.input, ...commonStyles.readOnlyInput }}
          />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Lr.No.</label>
          <input
            type="text"
            name="lrno"
            value={formData.lrno}
            readOnly
            style={{ ...commonStyles.input, ...commonStyles.readOnlyInput }}
          />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Subject</label>
          <input
            type="text"
            name="subject"
            value={formData.subject}
            onChange={handleInputChange}
            style={commonStyles.input}
          />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Due Date</label>
          <input
            type="date"
            name="dueDate"
            value={formData.dueDate}
            onChange={handleInputChange}
            style={commonStyles.input}
          />
        </div>
        <h3 className="text-lg font-semibold text-blue-300 mt-8 mb-4">Schedule of Items</h3>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ flex: 2 }}>
            <label style={commonStyles.label}>Item Description</label>
            <input
              type="text"
              name="description"
              value={firstItem.description}
              onChange={(e) => handleItemChange(0, e)}
              style={commonStyles.input}
              // Removed readOnly to allow editing; add if truly needed
            />
          </div>
          <div style={{ flex: 1 }}>
            <label style={commonStyles.label}>Quantity</label>
            <input
              type="number"
              name="quantity"
              value={firstItem.quantity}
              onChange={(e) => handleItemChange(0, e)}
              style={commonStyles.input}
              // Removed readOnly to allow editing
            />
          </div>
        </div>
        <h3 className="text-lg font-semibold text-blue-300 mt-8 mb-4">Add Vendors</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <input
            type="text"
            placeholder="Vendor Name"
            value={newVendor.name}
            onChange={(e) => setNewVendor({ ...newVendor, name: e.target.value })}
            style={commonStyles.input}
          />
          <textarea
            placeholder="Vendor Address"
            value={newVendor.address}
            onChange={(e) => setNewVendor({ ...newVendor, address: e.target.value })}
            style={commonStyles.input}
            rows="4"
          />
          <button
            onClick={handleAddVendor}
            style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}
          >
            Add Vendor
          </button>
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
          onClick={() =>
            setFormData((prev) => ({
              ...prev,
              lrno: '',
              subject: '',
              dueDate: '',
              itemDetails: [{ description: '', quantity: '' }],
              vendors: [],
            }))
          }
          style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}
        >
          Reset
        </button>
        <button
          onClick={handleSaveDraft}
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
  onClick={() => setIsCompleted(true)}
  style={{ ...commonStyles.button, ...commonStyles.successButton }}
>
  Complete
</button>

        <button
  onClick={onNextStep}
  disabled={!isCompleted}
  style={{
    ...commonStyles.button,
    ...commonStyles.primaryButton,
    ...(!isCompleted ? commonStyles.buttonDisabled : {})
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
      <div style={commonStyles.previewSection} ref={pdfRef}>
        {renderPdfContent()}
      </div>
    </div>
  );
};

export default EnquiryForm;
