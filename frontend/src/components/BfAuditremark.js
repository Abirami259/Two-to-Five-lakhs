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
  warning: { backgroundColor: '#ffc107', color: '#343a0' }
};

const getDefaultFormState = (purchaseId) => ({
  purchaseId: purchaseId || "",
  lrNo: "",
  lrDate: new Date().toISOString().split('T')[0],
  toRecipient: "The Assistant Director, Internal Audit - I, Anna University, Chennai - 25.",
  subject: "",
  purchaseDetails: "",
  amount: 0,
  amountInWords: "",
  vendorName: "",
  status: "draft",
});

function BfAuditremark({ purchaseId, onNextStep, onPreviousStep }) {
  const [formData, setFormData] = useState(getDefaultFormState(purchaseId));
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState("");
  const [messageType, setMessageType] = useState("");
  const [isCompleted, setIsCompleted] = useState(false);
  const [logoBase64, setLogoBase64] = useState("");
  const pdfRef = useRef(null);

  // Load logo as base64 string for PDF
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

  // Load data when purchaseId changes
  useEffect(() => {
    if (!purchaseId) return;

    const loadData = async () => {
      setIsLoading(true);
      try {
        // Fetch audit remark data
        const auditRemarkRes = await fetch(`http://localhost:5000/api/bfauditremark/${purchaseId}`);
        const auditRemarkData = auditRemarkRes.ok ? await auditRemarkRes.json() : {};

        // Fetch enquiry and sanction data for fallback/defaults
        const enquiryRes = await fetch(`http://localhost:5000/api/bfenquiry/${purchaseId}`);
        const sanctionRes = await fetch(`http://localhost:5000/api/bfsanction/${purchaseId}`);

        const enquiryData = enquiryRes.ok ? await enquiryRes.json() : {};
        const sanctionData = sanctionRes.ok ? await sanctionRes.json() : {};

        setFormData({
          purchaseId,
          lrNo: auditRemarkData.lrNo || enquiryData.lrNo || "",
          lrDate: auditRemarkData.lrDate || enquiryData.date || new Date().toISOString().split('T')[0],
          toRecipient: auditRemarkData.toRecipient || "The Assistant Director, Internal Audit - I, Anna University, Chennai - 25.",
          subject: auditRemarkData.subject || `DCSE - Purchase of ${sanctionData.subject?.replace(' - Sanction Accorded.', '')} - Release of Payment Audit Remarks Called for.`,
          purchaseDetails: auditRemarkData.purchaseDetails || `purchase of ${sanctionData.subject?.replace(' - Sanction Accorded.', '')}`,
          amount: auditRemarkData.amount || sanctionData.sanctionedAmount || 0,
          amountInWords: auditRemarkData.amountInWords || sanctionData.sanctionedAmountInWords || "",
          vendorName: auditRemarkData.vendorName || sanctionData.vendorName || "",
          status: auditRemarkData.status || "draft",
        });
        setIsCompleted(auditRemarkData.status === "submitted");
      } catch (e) {
        console.error("Error loading audit remark data:", e);
        setStatus("Failed to load data");
        setMessageType("error");
      } finally {
        setIsLoading(false);
      }
    };
    loadData();
  }, [purchaseId]);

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
      const auditRemarkUrl = `http://localhost:5000/api/bfauditremark/${purchaseId}`;

      const payload = {
        purchaseId: formData.purchaseId,
        lrNo: formData.lrNo,
        lrDate: formData.lrDate,
        toRecipient: formData.toRecipient,
        subject: formData.subject,
        purchaseDetails: formData.purchaseDetails,
        amount: parseFloat(formData.amount),
        amountInWords: formData.amountInWords,
        vendorName: formData.vendorName,
        status: isFinal ? "submitted" : "draft",
      };

      const res = await fetch(auditRemarkUrl, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.message || "Failed to save");
      }

      // If completing, update purchase to final status
      if (isFinal) {
        const purchaseUpdateUrl = `http://localhost:5000/api/purchases/${purchaseId}`;
        const purchaseUpdatePayload = {
          
          status: 'Completed',
          workflowStage: 'Purchase Completed'
        };

        const purchaseUpdateRes = await fetch(purchaseUpdateUrl, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(purchaseUpdatePayload)
        });

        if (!purchaseUpdateRes.ok) {
          const errorData = await purchaseUpdateRes.json();
          throw new Error(errorData.message || "Failed to finalize purchase");
        }
      }

      setIsCompleted(isFinal);
      setStatus(isFinal ? "Purchase completed successfully" : "Draft saved");
      setMessageType("success");

    } catch (e) {
      console.error("Error saving audit remark data:", e);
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

    doc.text(`Lr.No.${formData.lrNo}`, margin, y);
    doc.text(`Dated: ${formData.lrDate}`, pageWidth - margin, y, { align: 'right' });
    y += lineHeight * 2;

    doc.text('To', margin, y);
    y += lineHeight;
    const recipientLines = doc.splitTextToSize(formData.toRecipient, pageWidth - 2 * margin);
    doc.text(recipientLines, margin, y);
    y += lineHeight * recipientLines.length;

    y += lineHeight;
    doc.text('Sir / Madam,', margin, y);
    y += lineHeight * 2;
    doc.text(`Sub: ${formData.subject}`, margin, y);
    y += lineHeight * 2;

    const bodyText1 = `I request you to kindly send the audit remarks for releasing payment for ${formData.purchaseDetails} at the cost of Rs.${formData.amount}/- (Rupees ${formData.amountInWords} only) from M/s. ${formData.vendorName}.`;
    const bodyLines1 = doc.splitTextToSize(bodyText1, pageWidth - 2 * margin);
    doc.text(bodyLines1, margin, y);
    y += lineHeight * bodyLines1.length;
    y += lineHeight;

    const bodyText2 = `In this regard, I enclose herewith a purchase file and Non-Consumable Stock Register (Vol.V) for your kind reference.`;
    const bodyLines2 = doc.splitTextToSize(bodyText2, pageWidth - 2 * margin);
    doc.text(bodyLines2, margin, y);
    y += lineHeight * bodyLines2.length;
    y += lineHeight * 4;

    doc.text('Yours faithfully,', pageWidth - margin, y, { align: 'right' });
    y += lineHeight * 2;
    doc.text('HOD, CSE', pageWidth - margin, y, { align: 'right' });

    y += lineHeight * 2;
    doc.text('Encl.: Purchase File & Stock Register', margin, y);

    doc.save(`AuditRemark_${formData.purchaseId}.pdf`);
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
          <div>Lr.No.{formData.lrNo}</div>
          <div>Dated: {formData.lrDate}</div>
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <div>To</div>
        <div style={{ whiteSpace: 'pre-wrap' }}>{formData.toRecipient}</div>
      </div>
      <div style={{ marginBottom: 16 }}>
        <div>Sir / Madam,</div>
      </div>
      <div style={{ marginBottom: 16 }}>
        <div>Sub: {formData.subject}</div>
      </div>

      <div style={{ lineHeight: 1.5, marginBottom: 16, textAlign: 'justify' }}>
        <p>I request you to kindly send the audit remarks for releasing payment for {formData.purchaseDetails} at the cost of Rs. {formData.amount}/- (Rupees {formData.amountInWords} only) from M/s. {formData.vendorName}.</p>
        <p>In this regard, I enclose herewith a purchase file and Non-Consumable Stock Register (Vol.V) for your kind reference.</p>
      </div>

      <div style={{ marginTop: 60, display: 'flex', justifyContent: 'flex-end' }}>
        <div style={{ fontWeight: 'bold' }}>Yours faithfully,</div>
      </div>

      <div style={{ marginTop: 40, display: 'flex', justifyContent: 'flex-end' }}>
        <div style={{ fontWeight: 'bold' }}>HOD, CSE</div>
      </div>

      <div style={{ marginTop: 40 }}>
        <div>Encl.: Purchase File & Stock Register</div>
      </div>
    </div>
  );

  return (
    <div style={commonStyles.container}>
      <h1 style={commonStyles.header}>Audit Remark (Step 11)</h1>
      {status && <div style={{ ...commonStyles.statusMessageContainer, ...commonStyles[messageType] }}>{status}</div>}

      <div style={commonStyles.formSection}>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Purchase ID</label>
          <input type="text" value={formData.purchaseId} readOnly style={{ ...commonStyles.input, ...commonStyles.readOnlyInput }} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Lr. No.</label>
          <input type="text" name="lrNo" value={formData.lrNo} onChange={handleInputChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Lr. Date</label>
          <input type="date" name="lrDate" value={formData.lrDate} onChange={handleInputChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>To</label>
          <textarea name="toRecipient" value={formData.toRecipient} onChange={handleInputChange} style={commonStyles.input} rows="3" />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Subject</label>
          <textarea name="subject" value={formData.subject} onChange={handleInputChange} style={commonStyles.input} rows="2" />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Purchase Details</label>
          <textarea name="purchaseDetails" value={formData.purchaseDetails} onChange={handleInputChange} style={commonStyles.input} rows="2" />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Amount (Rs.)</label>
          <input type="number" name="amount" value={formData.amount} onChange={handleInputChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Amount in Words</label>
          <textarea name="amountInWords" value={formData.amountInWords} onChange={handleInputChange} style={commonStyles.input} rows="2" />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Vendor Name</label>
          <input type="text" name="vendorName" value={formData.vendorName} onChange={handleInputChange} style={commonStyles.input} />
        </div>

        <div style={commonStyles.buttonContainer}>
          <button onClick={onPreviousStep} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Previous</button>
          <button onClick={handleReset} style={{ ...commonStyles.button, backgroundColor: '#888', color: '#eee' }}>Reset</button>
          <button onClick={() => handleSave(false)} disabled={isLoading} style={{ ...commonStyles.button, ...commonStyles.secondaryButton, ...(isLoading ? commonStyles.buttonDisabled : {}) }}>Save Draft</button>
          <button onClick={() => handleSave(true)} disabled={isLoading || isCompleted} style={{ ...commonStyles.button, ...(isCompleted ? commonStyles.successButton : commonStyles.secondaryButton), ...(isLoading || isCompleted ? commonStyles.buttonDisabled : {}) }}>Complete</button>
          <button onClick={generatePDF} style={{ ...commonStyles.button, ...commonStyles.primaryButton }}>Generate PDF</button>
        </div>
      </div>

      <h2 style={{ ...commonStyles.header, marginTop: '2rem' }}>PDF Preview</h2>
      <div style={commonStyles.previewSection} ref={pdfRef}>{renderPdfContent()}</div>
    </div>
  );
}

export default BfAuditremark;
