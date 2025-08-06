import React, { useState, useEffect, useRef } from 'react';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';
import logoSrc from './AUlogo.jpg';

const commonStyles = {
  container: { backgroundColor: '#0D1B2A', color: '#E0E1DD', minHeight: '100vh', padding: '2rem', fontFamily: 'sans-serif' },
  header: { color: '#3A8DFF', textAlign: 'center', marginBottom: '2rem' },
  formSection: { backgroundColor: '#162E4D', padding: '2rem', borderRadius: '1.2rem', boxShadow: '0 5px 15px rgba(0,0,0,0.4)', marginBottom: '2rem' },
  formGroup: { marginBottom: '1.5rem' },
  label: { display: 'block', marginBottom: '0.5rem', fontWeight: 'bold', color: '#E0E1DD' },
  input: { width: '100%', padding: '0.75rem', borderRadius: '0.5rem', border: '1px solid #415A77', backgroundColor: '#0D1B2A', color: '#E0E1DD', fontSize: '1rem' },
  readOnlyInput: { backgroundColor: '#2A405A', cursor: 'not-allowed' },
  buttonContainer: { display: 'flex', justifyContent: 'center', gap: '1rem', marginTop: '2rem', flexWrap: 'wrap' },
  button: { padding: '0.75rem 1.5rem', borderRadius: '0.5rem', border: 'none', cursor: 'pointer', fontWeight: 'bold', transition: 'background-color 0.3s ease, transform 0.1s ease' },
  buttonDisabled: { backgroundColor: '#415A77', color: '#9E9E9E', cursor: 'not-allowed' },
  primaryButton: { backgroundColor: '#3A8DFF', color: '#FFFFFF' },
  secondaryButton: { backgroundColor: '#415A77', color: '#E0E1DD' },
  successButton: { backgroundColor: '#28a745', color: '#FFFFFF' },
  previewSection: { backgroundColor: '#FFFFFF', color: '#000000', padding: '20px', borderRadius: '1.2rem', marginTop: '2rem', minHeight: '800px' },
  statusMessageContainer: {
    position: 'fixed', top: '20px', right: '20px', padding: '1rem', borderRadius: '0.5rem',
    fontWeight: 'bold', zIndex: 1000, boxShadow: '0 4px 12px rgba(0,0,0,0.2)', transition: 'opacity 0.5s ease', maxWidth: '320px'
  },
  success: { backgroundColor: '#28a745', color: '#fff' },
  error: { backgroundColor: '#dc3545', color: '#fff' },
  warning: { backgroundColor: '#ffc107', color: '#343a40' }
};

const getDefaultFormState = (purchaseId) => ({
  purchaseId: purchaseId || "",
  procsNo: "",
  procsDate: new Date().toISOString().split('T')[0],
  subject: "",
  sanctionedAmount: 0,
  sanctionedAmountInWords: "",
  vendorName: "",
  headOfAccount: "",
  budgetAllotment: 0,
  amountIncurred: 0,
  balanceAmount: 0,
  sanctionRegisterSlNo: "",
  sanctionRegisterPageNo: "",
  status: "draft",
});

function BfSanction({ purchaseId, onNextStep, onPreviousStep }) {
  const [formData, setFormData] = useState(getDefaultFormState(purchaseId));
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isCompleted, setIsCompleted] = useState(false);
  const [logoBase64, setLogoBase64] = useState("");
  const pdfRef = useRef(null);

  useEffect(() => {
    const toBase64 = (url) =>
      new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "Anonymous";
        img.onload = () => {
          const canvas = document.createElement("canvas");
          canvas.width = img.width; canvas.height = img.height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0);
          resolve(canvas.toDataURL("image/jpeg"));
        };
        img.onerror = () => reject(new Error("Failed to load image"));
        img.src = url;
      });
    toBase64(logoSrc)
      .then(setLogoBase64)
      .catch(() => setLogoBase64(""));
  }, []);

  useEffect(() => {
    if (!purchaseId) return;

    const loadData = async () => {
      setIsLoading(true);
      try {
        const sanctionRes = await fetch(`http://localhost:5000/api/bfsanction/${purchaseId}`);
        const supplyRes = await fetch(`http://localhost:5000/api/bfsupplyorders/${purchaseId}`);
        const minutesRes = await fetch(`http://localhost:5000/api/bfminutes/${purchaseId}`);
        const conApprovalRes = await fetch(`http://localhost:5000/api/bfconvenerapproval/${purchaseId}`);

        const sanctionData = sanctionRes.ok ? await sanctionRes.json() : {};
        const supplyData = supplyRes.ok ? await supplyRes.json() : {};
        const minutesData = minutesRes.ok ? await minutesRes.json() : {};
        const conApprovalData = conApprovalRes.ok ? await conApprovalRes.json() : {};

        const negotiatedQuotation = minutesData.negotiatedQuotation || {};

        const subject = sanctionData.subject || (supplyData.subject ? supplyData.subject.replace(' - Supply order Placed.', ' - Sanction Accorded.') : "");
        const vendorName = sanctionData.vendorName || supplyData.vendor?.name || "";
        const sanctionedAmount = sanctionData.sanctionedAmount || supplyData.netTotal || 0;

        const headOfAccount = conApprovalData.headOfAccount || sanctionData.headOfAccount || "";
        const budgetAllotment = conApprovalData.budgetAllotted || sanctionData.budgetAllotment || 0;
        const amountIncurred = conApprovalData.amountIncurred || sanctionData.amountIncurred || 0;
        const balanceAmount = conApprovalData.balance || sanctionData.balanceAmount || (budgetAllotment - amountIncurred);
        const sanctionedAmountInWords = sanctionData.sanctionedAmountInWords || convertNumberToWords(sanctionedAmount);

        setFormData({
          purchaseId,
          procsNo: sanctionData.procsNo || `DCSE/CAP001Consortium-3/${negotiatedQuotation.items?.[0]?.itemName || ''} ${negotiatedQuotation.items?.[0]?.quantity || ''} Nos/2024-2025`,
          procsDate: sanctionData.procsDate || new Date().toISOString().split('T')[0],
          subject: subject,
          sanctionedAmount: sanctionedAmount,
          sanctionedAmountInWords: sanctionedAmountInWords,
          vendorName: vendorName,
          headOfAccount: headOfAccount,
          budgetAllotment: budgetAllotment,
          amountIncurred: amountIncurred,
          balanceAmount: balanceAmount,
          sanctionRegisterSlNo: sanctionData.sanctionRegisterSlNo || "3",
          sanctionRegisterPageNo: sanctionData.sanctionRegisterPageNo || "12",
          status: sanctionData.status || "draft",
        });
        setIsCompleted(sanctionData.status === "submitted");
      } catch (e) {
        console.error("Error loading data:", e);
        setStatus("Failed to load data");
        setMessageType("error");
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [purchaseId]);

  const convertNumberToWords = (num) => {
    const units = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
    const teens = ['ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
    const tens = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];

    if (num === 0) return 'zero';

    let words = [];
    let numStr = num.toString();
    const len = numStr.length;

    if (len > 6) words.push(convertNumberToWords(Math.floor(num / 10000000)) + ' crore');
    if (len > 5) words.push(convertNumberToWords(Math.floor((num % 10000000) / 100000)) + ' lakh');
    if (len > 3) words.push(convertNumberToWords(Math.floor((num % 100000) / 1000)) + ' thousand');

    const lastThree = num % 1000;
    if (lastThree > 99) words.push(units[Math.floor(lastThree / 100)] + ' hundred');
    const lastTwo = lastThree % 100;
    if (lastTwo > 19) words.push(tens[Math.floor(lastTwo / 10)] + ' ' + units[lastTwo % 10]);
    else if (lastTwo > 9) words.push(teens[lastTwo - 10]);
    else if (lastTwo > 0) words.push(units[lastTwo]);

    return words.filter(Boolean).join(' ').trim();
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(fd => ({ ...fd, [name]: value }));
  };

  const handleSave = async (isFinal = false) => {
    setIsLoading(true);
    setStatus("");
    setMessageType("");
    try {
      if (!purchaseId) throw new Error("Missing purchaseId");
      const url = `http://localhost:5000/api/bfsanction/${purchaseId}`;

      const payload = {
        purchaseId: formData.purchaseId,
        procsNo: formData.procsNo,
        procsDate: formData.procsDate,
        subject: formData.subject,
        sanctionedAmount: parseFloat(formData.sanctionedAmount),
        sanctionedAmountInWords: formData.sanctionedAmountInWords,
        vendorName: formData.vendorName,
        headOfAccount: formData.headOfAccount,
        budgetAllotment: parseFloat(formData.budgetAllotment),
        amountIncurred: parseFloat(formData.amountIncurred),
        balanceAmount: parseFloat(formData.balanceAmount),
        sanctionRegisterSlNo: formData.sanctionRegisterSlNo,
        sanctionRegisterPageNo: formData.sanctionRegisterPageNo,
        status: isFinal ? "submitted" : "draft",
      };

      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errorData = await res.json();
        console.error("Server error response:", errorData);
        throw new Error(errorData.message || "Failed to save");
      }

      setIsCompleted(isFinal);
      setStatus(isFinal ? "Completed successfully" : "Draft saved");
      setMessageType("success");
    } catch (e) {
      console.error("Error saving data:", e);
      setStatus(e.message);
      setMessageType("error");
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setFormData(getDefaultFormState(purchaseId));
    setIsCompleted(false);
  };

  const handleProceed = () => {
    if (isCompleted) onNextStep();
  };

  // Helper to insert newline characters every n chars to wrap long text
  function insertLineBreaks(text, n = 30) {
    if (!text) return "";
    return text.match(new RegExp('.{1,' + n + '}', 'g')).join('\n');
  }

  const generatePDF = () => {
    const doc = new jsPDF();
    const margin = 20;
    const lineHeight = 10;
    let y = margin;
    const pageWidth = doc.internal.pageSize.width;

    if (logoBase64) {
      doc.addImage(logoBase64, 'JPEG', margin, y, 25, 25);
    }
    doc.setFontSize(15);
    doc.setFont('helvetica', 'bold');
    doc.text('DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING', margin + 30, y + 10);
    doc.text('COLLEGE OF ENGINEERING, GUINDY CAMPUS', margin + 30, y + 20);
    doc.text('ANNA UNIVERSITY, CHENNAI - 600 025', margin + 30, y + 28);
    y += 40;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.text('Dr. V. Mary Anita Rajam', margin, y);
    y += lineHeight;
    doc.text('Professor & Head', margin, y);
    y += lineHeight * 2;

    doc.text(`Procs.No.${formData.procsNo}`, margin, y);
    doc.text(`Dated: ${formData.procsDate}`, pageWidth - margin, y, { align: 'right' });
    y += lineHeight * 2;

    doc.text(`Sub: ${formData.subject}`, margin, y);
    y += lineHeight;
    doc.text(`Sanction Accorded.`, margin + 10, y);
    y += lineHeight * 2;

    doc.text(`Sanction is hereby accorded for a sum not exceeding Rs. ${formData.sanctionedAmount}/- (Rupees ${formData.sanctionedAmountInWords} only) towards payment for the purchase.`, margin, y);
    y += lineHeight * 2;
    doc.text(`The payment may be made to M/s. ${formData.vendorName} for Rs. ${formData.sanctionedAmount}/- (Rupees ${formData.sanctionedAmountInWords} only).`, margin, y);
    y += lineHeight * 2;

    doc.text(`The above expenditure is debitable under the Head of Account: ${formData.headOfAccount}`, margin, y);
    y += lineHeight;
    doc.text(`The sanctioned amount has been entered in the Sanction Register of the above head of account vide Sl.No ${formData.sanctionRegisterSlNo} Page No. ${formData.sanctionRegisterPageNo} for the year ${new Date().getFullYear()} - ${new Date().getFullYear() + 1}.`, margin, y);
    y += lineHeight * 2;

    // Wrap headOfAccount for proper table cell wrapping
    const wrappedHeadOfAccount = insertLineBreaks(formData.headOfAccount, 30);

    doc.autoTable({
      head: [[
        'Head of Account',
        'Budget Allotment in BE',
        'Amount incurred so far (including this proceeding)',
        'Balance amount'
      ]],
      body: [[
        wrappedHeadOfAccount,
        `Rs. ${formData.budgetAllotment}/-`,
        `Rs. ${formData.amountIncurred}/-`,
        `Rs. ${formData.balanceAmount}/-`
      ]],
      startY: y,
      theme: 'grid',
      styles: {
        overflow: 'linebreak',
        fontSize: 10,
        cellPadding: 3,
        valign: 'top'
      },
      columnStyles: {
        0: { cellWidth: 90 },
        1: { cellWidth: 40, halign: 'right' },
        2: { cellWidth: 55, halign: 'right' },
        3: { cellWidth: 30, halign: 'right' }
      }
    });

    // Safely get y position after table
    if (doc.autoTable.previous && doc.autoTable.previous.finalY) {
      y = doc.autoTable.previous.finalY + lineHeight * 2;
    } else {
      y += lineHeight * 15; // fallback spacing if table finalY unavailable
    }

    doc.text('HEAD, DCSE', pageWidth - margin, y, { align: 'right' });
    y += lineHeight * 2;

    doc.text('To', margin, y);
    y += lineHeight;
    doc.text('The Professor and Head,', margin, y);
    y += lineHeight;
    doc.text('Department of CSE, Anna University', margin, y);
    y += lineHeight * 2;

    doc.text('Copy to: Bill', margin, y);

    doc.save(`SanctionOrder_${formData.purchaseId}.pdf`);
  };

  const renderPdfContent = () => (
    <div id="pdf-preview-content" style={{ padding: 20, fontFamily: 'Times New Roman, serif', color: 'black', maxWidth: 800, margin: 'auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}>
        {logoBase64 && <img src={logoBase64} alt="Logo" style={{ marginRight: 24, width: 60, height: 60 }} />}
        <div>
          <div style={{ fontWeight: 'bold', fontSize: 24, marginBottom: 12 }}>Department of Computer Science and Engineering</div>
          <div style={{ fontSize: 17, marginBottom: 8 }}>College of Engineering, Guindy Campus</div>
          <div style={{ fontSize: 17 }}>Anna University, Chennai - 600 025</div>
        </div>
      </div>

      {/* HOD Info & Procs details */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <div>Dr. V. Mary Anita Rajam</div>
          <div>Professor & Head</div>
        </div>
        <div>
          <div>Procs.No.{formData.procsNo}</div>
          <div>Dated: {formData.procsDate}</div>
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <div>Sub: {formData.subject}</div>
        <div style={{ paddingLeft: 20 }}>Sanction Accorded.</div>
      </div>

      <div style={{ lineHeight: 1.5, marginBottom: 16, textAlign: 'justify' }}>
        <p>Sanction is hereby accorded for a sum not exceeding Rs. {formData.sanctionedAmount}/- (Rupees {formData.sanctionedAmountInWords} only) towards payment for the purchase.</p>
        <p>The payment may be made to M/s. {formData.vendorName} for Rs. {formData.sanctionedAmount}/- (Rupees {formData.sanctionedAmountInWords} only).</p>
        <p>The above expenditure is debitable under the Head of Account: {formData.headOfAccount}.</p>
        <p>The sanctioned amount has been entered in the Sanction Register of the above head of account vide Sl.No {formData.sanctionRegisterSlNo} Page No. {formData.sanctionRegisterPageNo} for the year {new Date().getFullYear()} - {new Date().getFullYear() + 1}.</p>
      </div>

      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 16, fontSize: 14 }}>
        <thead>
          <tr>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left' }}>Head of Account</th>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left' }}>Budget Allotment in BE</th>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left' }}>Amount incurred so far (including this proceeding)</th>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left' }}>Balance amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td style={{ border: '1px solid black', padding: 8 }}>{formData.headOfAccount}</td>
            <td style={{ border: '1px solid black', padding: 8 }}>Rs. {formData.budgetAllotment}/-</td>
            <td style={{ border: '1px solid black', padding: 8 }}>Rs. {formData.amountIncurred}/-</td>
            <td style={{ border: '1px solid black', padding: 8 }}>Rs. {formData.balanceAmount}/-</td>
          </tr>
        </tbody>
      </table>

      <div style={{ marginTop: 60, display: 'flex', justifyContent: 'flex-end' }}>
        <div style={{ fontWeight: 'bold' }}>HEAD, DCSE</div>
      </div>

      <div style={{ marginTop: 40 }}>
        <div>To</div>
        <div>The Professor and Head,</div>
        <div>Department of CSE, Anna University</div>
        <div style={{ marginTop: 20 }}>Copy to: Bill</div>
      </div>
    </div>
  );

  return (
    <div style={commonStyles.container}>
      <h1 style={commonStyles.header}>Sanction (Step 8)</h1>
      {status && <div style={{ ...commonStyles.statusMessageContainer, ...commonStyles[messageType] }}>{status}</div>}

      <div style={commonStyles.formSection}>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Purchase ID</label>
          <input type="text" value={formData.purchaseId} readOnly style={{ ...commonStyles.input, ...commonStyles.readOnlyInput }} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Procs. No.</label>
          <input type="text" name="procsNo" value={formData.procsNo} onChange={handleInputChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Procs. Date</label>
          <input type="date" name="procsDate" value={formData.procsDate} onChange={handleInputChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Subject</label>
          <textarea name="subject" value={formData.subject} onChange={handleInputChange} style={commonStyles.input} rows="2" />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Sanctioned Amount (Rs.)</label>
          <input type="number" name="sanctionedAmount" value={formData.sanctionedAmount} onChange={handleInputChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Sanctioned Amount in Words</label>
          <textarea name="sanctionedAmountInWords" value={formData.sanctionedAmountInWords} onChange={handleInputChange} style={commonStyles.input} rows="2" />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Vendor Name</label>
          <input type="text" name="vendorName" value={formData.vendorName} onChange={handleInputChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Head of Account</label>
          <textarea name="headOfAccount" value={formData.headOfAccount} style={{ ...commonStyles.input, ...commonStyles.readOnlyInput }} rows="3" readOnly />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Budget Allotment in BE (Rs.)</label>
          <input type="number" name="budgetAllotment" value={formData.budgetAllotment} style={{ ...commonStyles.input, ...commonStyles.readOnlyInput }} readOnly />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Amount Incurred so far (Rs.)</label>
          <input type="number" name="amountIncurred" value={formData.amountIncurred} style={{ ...commonStyles.input, ...commonStyles.readOnlyInput }} readOnly />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Balance Amount (Rs.)</label>
          <input type="number" name="balanceAmount" value={formData.balanceAmount} readOnly style={{ ...commonStyles.input, ...commonStyles.readOnlyInput }} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Sanction Register Sl. No.</label>
          <input type="text" name="sanctionRegisterSlNo" value={formData.sanctionRegisterSlNo} onChange={handleInputChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Sanction Register Page No.</label>
          <input type="text" name="sanctionRegisterPageNo" value={formData.sanctionRegisterPageNo} onChange={handleInputChange} style={commonStyles.input} />
        </div>

        <div style={commonStyles.buttonContainer}>
          <button onClick={onPreviousStep} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Previous</button>
          <button onClick={handleReset} style={{ ...commonStyles.button, backgroundColor: '#888', color: '#eee' }}>Reset</button>
          <button onClick={() => handleSave(false)} disabled={isLoading} style={{ ...commonStyles.button, ...commonStyles.secondaryButton, ...(isLoading ? commonStyles.buttonDisabled : {}) }}>Save Draft</button>
          <button onClick={() => handleSave(true)} disabled={isLoading || isCompleted} style={{ ...commonStyles.button, ...(isCompleted ? commonStyles.successButton : commonStyles.secondaryButton), ...(isLoading || isCompleted ? commonStyles.buttonDisabled : {}) }}>Complete</button>
          <button onClick={handleProceed} disabled={!isCompleted} style={{ ...commonStyles.button, ...commonStyles.primaryButton, ...(!isCompleted ? commonStyles.buttonDisabled : {}) }}>Proceed to Next Step</button>
          <button onClick={generatePDF} style={{ ...commonStyles.button, ...commonStyles.primaryButton }}>Generate PDF</button>
        </div>
      </div>

      <h2 style={{ ...commonStyles.header, marginTop: '2rem' }}>PDF Preview</h2>
      <div style={commonStyles.previewSection} ref={pdfRef}>{renderPdfContent()}</div>
    </div>
  );
}

export default BfSanction;
