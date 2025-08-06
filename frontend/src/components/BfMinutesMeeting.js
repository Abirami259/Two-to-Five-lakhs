// BfMinutesMeeting.js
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

const initialFormData = {
  purchaseId: '',
  itemName: '',
  dateOfMeeting: getFormattedDate(),
  committeeMembers: [
    { name: '', designation: '', department: '' }
  ],
  serviceEngineer: '',
  vendorName: '',
  buyBackScheme: false,
  items: [
    { slNo: 1, description: '', location: '', quantity: 1, stockEntry: '' }
  ],
};

function BfMinutesMeeting({ purchaseId, onNextStep }) {
  const [formData, setFormData] = useState(initialFormData);
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState('');
  const [messageType, setMessageType] = useState('');
  const [isCompleted, setIsCompleted] = useState(false);

  useEffect(() => {
    if (purchaseId) {
      setFormData(prevData => ({
        ...prevData,
        purchaseId: purchaseId
      }));

      const loadDraft = async () => {
        try {
          const response = await fetch(`http://localhost:5000/api/bfminutesmeeting/${purchaseId}`);
          if (response.ok) {
            const existingData = await response.json();
            setFormData(prevData => ({
              ...prevData,
              ...existingData,
              items: existingData.itemsToReplace.map((item, index) => ({
                slNo: index + 1,
                description: item.itemDescription,
                location: item.location,
                quantity: item.quantity,
                stockEntry: item.stockEntry,
              })),
              itemName: existingData.subject,
              dateOfMeeting: existingData.meetingDate,
              committeeMembers: existingData.committeeMembers || [],
              buyBackScheme: existingData.committeeRecommendation.includes('buy-back scheme'),
            }));
            setIsCompleted(existingData.isCompleted || false);
            setStatus('Existing draft loaded successfully.');
            setMessageType('success');
          } else if (response.status === 404) {
            setStatus('No existing draft found. Please fill out the form.');
            setMessageType('warning');
            setIsCompleted(false);
          } else {
            throw new Error('Failed to load existing draft.');
          }
        } catch (error) {
          console.error('Error loading draft:', error);
          setStatus('Could not load existing draft.');
          setMessageType('error');
          setIsCompleted(false);
        }
      };
      loadDraft();
    }
  }, [purchaseId]);

  const generatePdf = (fileName) => {
    const input = document.getElementById('pdf-preview-content');
    if (!input) {
      console.error('Element not found: pdf-preview-content');
      return;
    }

    html2canvas(input, {
      scale: 2,
      useCORS: true,
    }).then((canvas) => {
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210;
      const imgHeight = canvas.height * imgWidth / canvas.width;
      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(fileName);
    }).catch(error => {
      console.error('Error generating PDF:', error);
      setStatus('Failed to generate PDF. Please try again.');
      setMessageType('error');
    });
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleMemberChange = (index, e) => {
    const { name, value } = e.target;
    const newMembers = [...formData.committeeMembers];
    newMembers[index][name] = value;
    setFormData(prevData => ({
      ...prevData,
      committeeMembers: newMembers,
    }));
  };

  const addMember = () => {
    setFormData(prevData => ({
      ...prevData,
      committeeMembers: [...prevData.committeeMembers, { name: '', designation: '', department: '' }],
    }));
  };

  const handleItemChange = (index, e) => {
    const { name, value } = e.target;
    const newItems = [...formData.items];
    newItems[index][name] = name === 'slNo' || name === 'quantity' ? parseInt(value) || '' : value;
    setFormData(prevData => ({
      ...prevData,
      items: newItems,
    }));
  };

  const addItem = () => {
    setFormData(prevData => ({
      ...prevData,
      items: [...prevData.items, { slNo: prevData.items.length + 1, description: '', location: '', quantity: 1, stockEntry: '' }],
    }));
  };

  const handleSave = async (isCompleting = false) => {
    setIsLoading(true);
    setStatus('');
    setMessageType('');
    try {
      if (!formData.purchaseId) throw new Error('Purchase ID is required');

      const url = `http://localhost:5000/api/bfminutesmeeting/${formData.purchaseId}`;

      const payload = {
        purchaseId: formData.purchaseId,
        subject: formData.itemName,
        meetingDate: formData.dateOfMeeting,
        committeeMembers: formData.committeeMembers.filter(member => member.name), // filter out empty members
        itemsToReplace: formData.items.filter(item => item.description).map(item => ({
          itemDescription: item.description,
          location: item.location,
          quantity: item.quantity,
          stockEntry: item.stockEntry,
        })),
        committeeRecommendation: formData.buyBackScheme
          ? 'The committee recommended that the items be replaced under a buy-back scheme.'
          : 'The committee recommended that the items be replaced.',
        isCompleted: isCompleting,
      };

      const response = await fetch(url, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to save or update draft.');
      }

      const responseData = await response.json();
      setIsCompleted(responseData.isCompleted || false);
      setStatus(isCompleting ? 'Step 1 completed and saved successfully!' : 'Draft saved successfully!');
      setMessageType('success');

    } catch (err) {
      console.error('Error saving/updating draft:', err);
      setStatus(`Error: ${err.message}`);
      setMessageType('error');
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData(initialFormData);
    setIsCompleted(false);
    setStatus('');
    setMessageType('');
  };

  const generatePreviewContent = () => (
    <div style={commonStyles.previewContent} id="pdf-preview-content">
      <h1 style={{ ...commonStyles.previewHeader, fontSize: '1.75rem' }}>MINUTES OF THE MEETING OF TECHNICAL COMMITTEE</h1>
      <p style={{ ...commonStyles.previewText, fontWeight: 'bold', textAlign: 'center' }}>PURCHASE OF {formData.itemName}</p>
      <p style={{ ...commonStyles.previewText, marginTop: '2rem' }}>
        <strong>Purchase ID:</strong> {formData.purchaseId}
      </p>
      <p style={commonStyles.previewText}>
        <strong>Date:</strong> {getFormattedDate()}
      </p>
      <p style={commonStyles.previewText}>
        The Technical Committee constituted for the Department of Computer Science and Engineering met on {formData.dateOfMeeting || '[Date of Meeting]'} at 12.00 Noon in the Department of Computer Science and Engineering to replace the {formData.itemName} available in the department.
      </p>
      <p style={commonStyles.previewText}>
        The following members were present:
      </p>
      <ul style={{ marginBottom: '1rem' }}>
        {formData.committeeMembers.map((member, index) => (
          <li key={index} style={{ marginBottom: '0.25rem' }}>
            {member.name}, {member.designation}, {member.department}
          </li>
        ))}
      </ul>
      <p style={commonStyles.previewText}>
        The service engineer from {formData.serviceEngineer || '[Service Engineer Name]'} had checked the items and suggested to replace them. The Technical Committee members also observed that the following items are not in working condition:
      </p>
      <h3 className="text-lg font-semibold text-blue-300 mt-8 mb-4">Items Not in Working Condition</h3>
      <table style={commonStyles.previewTable}>
        <thead>
          <tr>
            <th style={commonStyles.previewTableTh}>Sl. No.</th>
            <th style={commonStyles.previewTableTh}>Item Description</th>
            <th style={commonStyles.previewTableTh}>Location</th>
            <th style={commonStyles.previewTableTh}>Quantity in Nos.</th>
            <th style={commonStyles.previewTableTh}>Stock Entry</th>
          </tr>
        </thead>
        <tbody>
          {formData.items.map((item, index) => (
            <tr key={index}>
              <td style={commonStyles.previewTableTd}>{item.slNo}</td>
              <td style={commonStyles.previewTableTd}>{item.description}</td>
              <td style={commonStyles.previewTableTd}>{item.location}</td>
              <td style={commonStyles.previewTableTd}>{item.quantity}</td>
              <td style={commonStyles.previewTableTd}>{item.stockEntry}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {formData.buyBackScheme && (
        <p style={commonStyles.previewText}>
          Hence, the Technical committee members recommended that, the above items may be replaced under a buy-back scheme.
        </p>
      )}
      <div style={commonStyles.signatureContainer}>
        {formData.committeeMembers.map((member, index) => (
          <div key={index} style={commonStyles.signatureBlock}>
            <div style={commonStyles.signatureLine}></div>
            <p style={{ margin: 0, fontSize: '0.9rem', fontWeight: 'bold' }}>{member.name || 'Name'}</p>
            <p style={{ margin: 0, fontSize: '0.8rem' }}>{member.designation || 'Designation'}</p>
            <p style={{ margin: 0, fontSize: '0.8rem' }}>{member.department || 'Department'}</p>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div style={commonStyles.container}>
      <h1 style={commonStyles.header}>Minutes of Technical Committee Meeting (Step 1)</h1>
      {status && (
        <div style={{ ...commonStyles.statusMessageContainer, ...commonStyles[messageType] }}>
          {status}
        </div>
      )}
      <div style={commonStyles.formSection}>
        <h2 className="text-xl font-semibold text-blue-300 mb-4">Meeting Details</h2>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Purchase ID</label>
          <input type="text" name="purchaseId" value={formData.purchaseId} readOnly style={{ ...commonStyles.input, ...commonStyles.readOnlyInput }} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Purchase Item Name</label>
          <input type="text" name="itemName" value={formData.itemName} onChange={handleChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Date of Meeting</label>
          <input type="date" name="dateOfMeeting" value={formData.dateOfMeeting} onChange={handleChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Service Engineer Name</label>
          <input type="text" name="serviceEngineer" value={formData.serviceEngineer} onChange={handleChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Vendor Name (Optional)</label>
          <input type="text" name="vendorName" value={formData.vendorName} onChange={handleChange} style={commonStyles.input} />
        </div>
        <div className="flex items-center mb-4">
          <input type="checkbox" name="buyBackScheme" checked={formData.buyBackScheme} onChange={handleChange} className="mr-2 h-4 w-4" />
          <label style={{ ...commonStyles.label, marginBottom: 0 }}>Recommend Buy-Back Scheme</label>
        </div>
        <h3 className="text-lg font-semibold text-blue-300 mt-8 mb-4">Committee Members</h3>
        <table style={commonStyles.table}>
          <thead>
            <tr>
              <th style={commonStyles.tableHeader}>Name</th>
              <th style={commonStyles.tableHeader}>Designation</th>
              <th style={commonStyles.tableHeader}>Department</th>
            </tr>
          </thead>
          <tbody>
            {formData.committeeMembers.map((member, index) => (
              <tr key={index}>
                <td style={commonStyles.tableCell}><input type="text" name="name" value={member.name} onChange={(e) => handleMemberChange(index, e)} style={{ ...commonStyles.input, border: 'none' }} /></td>
                <td style={commonStyles.tableCell}><input type="text" name="designation" value={member.designation} onChange={(e) => handleMemberChange(index, e)} style={{ ...commonStyles.input, border: 'none' }} /></td>
                <td style={commonStyles.tableCell}><input type="text" name="department" value={member.department} onChange={(e) => handleMemberChange(index, e)} style={{ ...commonStyles.input, border: 'none' }} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        <button onClick={addMember} style={{ ...commonStyles.secondaryButton, padding: '0.5rem 1rem' }}>Add Member</button>
        <h3 className="text-lg font-semibold text-blue-300 mt-8 mb-4">Items Not in Working Condition</h3>
        <table style={commonStyles.table}>
          <thead>
            <tr>
              <th style={commonStyles.tableHeader}>Sl. No.</th>
              <th style={commonStyles.tableHeader}>Item Description</th>
              <th style={commonStyles.tableHeader}>Location</th>
              <th style={commonStyles.tableHeader}>Quantity</th>
              <th style={commonStyles.tableHeader}>Stock Entry</th>
            </tr>
          </thead>
          <tbody>
            {formData.items.map((item, index) => (
              <tr key={index}>
                <td style={commonStyles.tableCell}><input type="number" name="slNo" value={item.slNo} onChange={(e) => handleItemChange(index, e)} style={{ ...commonStyles.input, border: 'none' }} /></td>
                <td style={commonStyles.tableCell}><input type="text" name="description" value={item.description} onChange={(e) => handleItemChange(index, e)} style={{ ...commonStyles.input, border: 'none' }} /></td>
                <td style={commonStyles.tableCell}><input type="text" name="location" value={item.location} onChange={(e) => handleItemChange(index, e)} style={{ ...commonStyles.input, border: 'none' }} /></td>
                <td style={commonStyles.tableCell}><input type="number" name="quantity" value={item.quantity} onChange={(e) => handleItemChange(index, e)} style={{ ...commonStyles.input, border: 'none' }} /></td>
                <td style={commonStyles.tableCell}><input type="text" name="stockEntry" value={item.stockEntry} onChange={(e) => handleItemChange(index, e)} style={{ ...commonStyles.input, border: 'none' }} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        <button onClick={addItem} style={{ ...commonStyles.secondaryButton, padding: '0.5rem 1rem', marginTop: '1rem' }}>Add Item</button>
      </div>
      <div style={commonStyles.buttonContainer}>
        <button onClick={() => generatePdf(`${formData.purchaseId}-minutes-meeting.pdf`)} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Generate PDF</button>
        <button onClick={() => handleSave(false)} disabled={isLoading} style={{ ...commonStyles.button, ...commonStyles.secondaryButton, ...(isLoading ? commonStyles.buttonDisabled : {}) }}>Save Draft</button>
        <button onClick={resetForm} disabled={isCompleted} style={{ ...commonStyles.button, ...commonStyles.secondaryButton, ...(isCompleted ? commonStyles.buttonDisabled : {}) }}>Reset</button>
        <button onClick={() => handleSave(true)} disabled={isLoading || isCompleted} style={{ ...commonStyles.button, ...(isCompleted ? commonStyles.successButton : commonStyles.secondaryButton), ...(isLoading || isCompleted ? commonStyles.buttonDisabled : {}) }}>
          {isCompleted ? 'Step 1 Completed' : 'Complete Step 1'}
        </button>
        <button onClick={onNextStep} disabled={!isCompleted} style={{ ...commonStyles.button, ...commonStyles.primaryButton, ...(!isCompleted ? commonStyles.buttonDisabled : {}) }}>Proceed to Next Step</button>
      </div>
      <h2 className="text-2xl font-bold mt-10 mb-4 text-center text-blue-400">PDF Preview</h2>
      <div style={commonStyles.previewSection}>
        <div id="pdf-preview-content">
          {generatePreviewContent()}
        </div>
      </div>
    </div>
  );
}

export default BfMinutesMeeting;