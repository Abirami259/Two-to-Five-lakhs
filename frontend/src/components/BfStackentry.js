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
  mhNo: "M.H.No. 9.54 – Department of Computer Science and Engineering consortium – (CAP001) – Purchase of Equipment / ICT Tools & Accessories (147) Batteries (UPS/Inverter)/ Stabilizer",
  procsNo: "",
  procsDate: new Date().toISOString().split('T')[0],
  subject: "",
  sanctionedAmount: 0,
  sanctionedAmountInWords: "",
  stockRegisterPageNo: "",
  stockRegisterVolNo: "",
  status: "draft",
});


function BfStackentry({ purchaseId, onNextStep, onPreviousStep }) {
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
        const stackRes = await fetch(`http://localhost:5000/api/bfstackentry/${purchaseId}`);
        const sanctionRes = await fetch(`http://localhost:5000/api/bfsanction/${purchaseId}`);
        const minutesRes = await fetch(`http://localhost:5000/api/bfminutes/${purchaseId}`);

        const stackData = stackRes.ok ? await stackRes.json() : {};
        const sanctionData = sanctionRes.ok ? await sanctionRes.json() : {};
        const minutesData = minutesRes.ok ? await minutesRes.json() : {};

        const negotiatedQuotation = minutesData.negotiatedQuotation || {};
        
        const mhNo = stackData.mhNo || sanctionData.mhNo || getDefaultFormState().mhNo;
        const procsNo = stackData.procsNo || sanctionData.procsNo || `DCSE/CAP001Consortium-3/${negotiatedQuotation.items?.[0]?.itemName || ''} ${negotiatedQuotation.items?.[0]?.quantity || ''} Nos/2024-2025`;
        const procsDate = stackData.procsDate || sanctionData.procsDate || new Date().toISOString().split('T')[0];
        const sanctionedAmount = stackData.sanctionedAmount || sanctionData.sanctionedAmount || 0;
        const sanctionedAmountInWords = stackData.sanctionedAmountInWords || sanctionData.sanctionedAmountInWords || convertNumberToWords(sanctionedAmount);
        const subject = sanctionData.subject || "";
        const stockRegisterPageNo = stackData.stockRegisterPageNo || "30 & 31";
        const stockRegisterVolNo = stackData.stockRegisterVolNo || "V";

        setFormData({
          purchaseId,
          mhNo: mhNo,
          procsNo: procsNo,
          procsDate: procsDate,
          subject: subject,
          sanctionedAmount: sanctionedAmount,
          sanctionedAmountInWords: sanctionedAmountInWords,
          stockRegisterPageNo: stockRegisterPageNo,
          stockRegisterVolNo: stockRegisterVolNo,
          status: stackData.status || "draft",
        });
        setIsCompleted(stackData.status === "submitted");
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
      const url = `http://localhost:5000/api/bfstackentry/${purchaseId}`;

      const payload = {
        purchaseId: formData.purchaseId,
        mhNo: formData.mhNo,
        procsNo: formData.procsNo,
        procsDate: formData.procsDate,
        sanctionedAmount: parseFloat(formData.sanctionedAmount),
        sanctionedAmountInWords: formData.sanctionedAmountInWords,
        stockRegisterPageNo: formData.stockRegisterPageNo,
        stockRegisterVolNo: formData.stockRegisterVolNo,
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

    // M.H.No. text without a box
    doc.setFontSize(10);
    const mhNoText = doc.splitTextToSize(formData.mhNo, pageWidth - 2 * margin);
    doc.text(mhNoText, margin, y);
    y += mhNoText.length * 6 + 5;
    
    // San.Procs.No. and Dated text
    doc.text(`San.Procs.No. ${formData.procsNo}`, margin, y);
    doc.text(`Dated: ${formData.procsDate}`, pageWidth - margin, y, { align: 'right' });
    y += lineHeight * 2;

    // Draw a box around the main content
    const boxX = margin;
    const boxY = y;
    const boxWidth = pageWidth - 2 * margin;
    const boxPadding = 5;
    const boxInnerX = boxX + boxPadding;
    let textY = boxY + boxPadding + 5;

    doc.setFontSize(10);
    doc.text(`Received the articles in good condition entered in Non-Consumable`, boxInnerX, textY);
    textY += lineHeight;
    doc.text(`Stock Register Page No. ${formData.stockRegisterPageNo} Vol.No. ${formData.stockRegisterVolNo}`, boxInnerX, textY);
    textY += lineHeight * 1.5;

    doc.text(`Certified that the expenditure incurred in connection with purchase`, boxInnerX, textY);
    textY += lineHeight;
    doc.text(`of ${formData.subject}`, boxInnerX, textY);
    textY += lineHeight * 1.5;

    doc.text(`The bill is in order and may be Passed for Rs. ${formData.sanctionedAmount}/- (Rupees`, boxInnerX, textY);
    textY += lineHeight;
    doc.text(`${formData.sanctionedAmountInWords} only).`, boxInnerX, textY);
    textY += lineHeight * 1.5;

    doc.text(`The bill amount has not been claimed previously.`, boxInnerX, textY);
    
    // Adjust box height
    const boxHeight = textY - boxY + boxPadding;
    doc.rect(boxX, boxY, boxWidth, boxHeight);
    y += boxHeight + lineHeight;


    // Draw the "Bill passed for Rs." box at the bottom
    const box2X = margin;
    const box2Y = y + lineHeight;
    const box2Width = pageWidth / 2 - margin - 5;
    const box2Height = lineHeight * 5;
    doc.rect(box2X, box2Y, box2Width, box2Height);

    doc.setFontSize(12);
    doc.text(`Bill passed for Rs. ${formData.sanctionedAmount}/-`, box2X + boxPadding, box2Y + lineHeight);
    doc.text(`(Rupees ${formData.sanctionedAmountInWords} only)`, box2X + boxPadding, box2Y + lineHeight * 2);

    // HOD signature below the second box
    const hodX = pageWidth - margin;
    const hodY = box2Y + box2Height + lineHeight;
    doc.text('HOD', hodX, hodY, { align: 'right' });
    doc.text('Dept. of CSE', hodX, hodY + lineHeight, { align: 'right' });
    doc.text('CEG, Anna University, Ch.-25', hodX, hodY + lineHeight * 2, { align: 'right' });

    doc.save(`StackEntry_${formData.purchaseId}.pdf`);
  };

  const renderPdfContent = () => (
    <div id="pdf-preview-content" style={{ padding: 20, fontFamily: 'Times New Roman, serif', color: 'black', maxWidth: 800, margin: 'auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}>
        {logoBase64 && <img src={logoBase64} alt="Logo" style={{ marginRight: 24, width: 60, height: 60 }} />}
        <div>
          <div style={{ fontWeight: 'bold', fontSize: 24, marginBottom: 12 }}>DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING</div>
          <div style={{ fontSize: 17, marginBottom: 8 }}>College of Engineering, Guindy Campus</div>
          <div style={{ fontSize: 17 }}>Anna University, Chennai - 600 025</div>
        </div>
      </div>

      {/* M.H. No. Text and Procs. No. and Date */}
      <div style={{ marginBottom: 20, fontSize: '14px' }}>
        <p style={{ margin: 0 }}>{formData.mhNo}</p>
        <p style={{ display: 'flex', justifyContent: 'space-between', margin: '10px 0 0 0' }}>
          <span>San.Procs.No. {formData.procsNo}</span>
          <span>Dated: {formData.procsDate}</span>
        </p>
      </div>

      {/* Main Content Box */}
      <div style={{ border: '1px solid black', padding: '10px', lineHeight: 1.5, fontSize: 12, marginBottom: '20px' }}>
        <p>Received the articles in good condition entered in Non-Consumable Stock Register Page No. {formData.stockRegisterPageNo} & Vol.No. {formData.stockRegisterVolNo}.</p>
        <p>Certified that the expenditure incurred in connection with purchase of {formData.subject}.</p>
        <p>The bill is in order and may be Passed for Rs. {formData.sanctionedAmount}/- (Rupees {formData.sanctionedAmountInWords} only).</p>
        <p>The bill amount has not been claimed previously.</p>
      </div>

      {/* Bill Passed Box */}
      <div style={{ border: '1px solid black', padding: '10px', width: '45%', lineHeight: 1.5, fontSize: 12, marginTop: '20px' }}>
        <p>Bill passed for Rs. {formData.sanctionedAmount}/-</p>
        <p>(Rupees {formData.sanctionedAmountInWords} only).</p>
      </div>

      <div style={{ marginTop: '30px', display: 'flex', justifyContent: 'flex-end' }}>
        <div style={{ textAlign: 'right' }}>
          <div>HOD</div>
          <div>Dept. of CSE</div>
          <div>CEG, Anna University, Ch.-25</div>
        </div>
      </div>
    </div>
  );

  return (
    <div style={commonStyles.container}>
      <h1 style={commonStyles.header}>Stock Entry and Passorder (Step 9)</h1>
      {status && <div style={{ ...commonStyles.statusMessageContainer, ...commonStyles[messageType] }}>{status}</div>}

      <div style={commonStyles.formSection}>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Purchase ID</label>
          <input type="text" value={formData.purchaseId} readOnly style={{ ...commonStyles.input, ...commonStyles.readOnlyInput }} />
        </div>
        
        {/* M.H. No. editable text area */}
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>M.H. No.</label>
          <textarea name="mhNo" value={formData.mhNo} onChange={handleInputChange} style={commonStyles.input} rows="3" />
        </div>

        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>San. Procs. No.</label>
          <input type="text" name="procsNo" value={formData.procsNo} onChange={handleInputChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Dated</label>
          <input type="date" name="procsDate" value={formData.procsDate} onChange={handleInputChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Subject (for certified expenditure)</label>
          <input type="text" name="subject" value={formData.subject} onChange={handleInputChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Bill Passed for (Rs.)</label>
          <input type="number" name="sanctionedAmount" value={formData.sanctionedAmount} onChange={handleInputChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Bill Passed in Words</label>
          <textarea name="sanctionedAmountInWords" value={formData.sanctionedAmountInWords} onChange={handleInputChange} style={commonStyles.input} rows="2" />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Stock Register Page No.</label>
          <input type="text" name="stockRegisterPageNo" value={formData.stockRegisterPageNo} onChange={handleInputChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Stock Register Vol. No.</label>
          <input type="text" name="stockRegisterVolNo" value={formData.stockRegisterVolNo} onChange={handleInputChange} style={commonStyles.input} />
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

export default BfStackentry;