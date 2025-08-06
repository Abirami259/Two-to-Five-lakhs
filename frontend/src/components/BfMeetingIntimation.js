import React, { useState, useEffect, useRef } from 'react';
import { jsPDF } from 'jspdf';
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
  statusMessageContainer: { position: 'fixed', top: '20px', right: '20px', padding: '1rem', borderRadius: '0.5rem', fontWeight: 'bold', zIndex: 1000, boxShadow: '0 4px 12px rgba(0,0,0,0.2)', transition: 'opacity 0.5s ease', maxWidth: '320px' },
  success: { backgroundColor: '#28a745', color: '#fff' },
  error: { backgroundColor: '#dc3545', color: '#fff' },
  warning: { backgroundColor: '#ffc107', color: '#343a40' }
};

const HODDetails = {
  name: "Dr.V. Mary Anita Rajam",
  title: "Professor & Head"
};

const getDefaultFormState = (purchaseId) => ({
  purchaseId: purchaseId || "",
  lrNo: "",
  date: new Date().toISOString().slice(0, 10),
  time: "",
  attendees: [{ name: "", details: "" }],
  subject: "",
  itemDetails: [],
  headOfAccount: "",
  status: "draft"
});

function BfMeetingIntimation({ purchaseId, onNextStep, onPreviousStep }) {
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
    async function loadData() {
      setIsLoading(true);
      try {
        const enquiryRes = await fetch(`http://localhost:5000/api/bfenquiry/${purchaseId}`);
        const enquiryData = enquiryRes.ok ? await enquiryRes.json() : {};
        const step2Res = await fetch(`http://localhost:5000/api/bfconvenerapproval/${purchaseId}`);
        const step2Data = step2Res.ok ? await step2Res.json() : {};
        const meetingRes = await fetch(`http://localhost:5000/api/bfmeetingintimation/${purchaseId}`);
        const meetingData = meetingRes.ok ? await meetingRes.json() : {};

        let items = enquiryData.items || [];
        if (step2Data.items && step2Data.items.length) {
          items = step2Data.items.map(item => ({
            itemDescription: item.itemDescription || "",
            location: item.location || "",
            quantity: item.quantity || ""
          }));
        }

        setFormData({
          purchaseId,
          lrNo: enquiryData.lrNo || "",
          date: meetingData.date || new Date().toISOString().slice(0, 10),
          time: meetingData.time || "",
          attendees: meetingData.attendees && meetingData.attendees.length ? meetingData.attendees : [{ name: "", details: "" }],
          subject: enquiryData.subject || "",
          itemDetails: items,
          headOfAccount: step2Data.headOfAccount || "",
          status: meetingData.status || "draft"
        });
        setIsCompleted(meetingData.status === "submitted");
      } catch (e) {
        setStatus("Failed to load data");
        setMessageType("error");
      }
      setIsLoading(false);
    }
    loadData();
  }, [purchaseId]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(fd => ({ ...fd, [name]: value }));
  };

  const handleAttendeeChange = (idx, e) => {
    const { name, value } = e.target;
    setFormData(fd => {
      const attendees = [...fd.attendees];
      attendees[idx] = { ...attendees[idx], [name]: value };
      return { ...fd, attendees };
    });
  };

  const addAttendee = () => setFormData(fd => ({ ...fd, attendees: [...fd.attendees, { name: "", details: "" }] }));

  const removeAttendee = (idx) => setFormData(fd => {
    const attendees = [...fd.attendees];
    attendees.splice(idx,1);
    return { ...fd, attendees: attendees.length > 0 ? attendees : [{ name: "", details: "" }] };
  });

  const handleSave = async (isFinal = false) => {
    setIsLoading(true);
    setStatus("");
    setMessageType("");
    try {
      if (!purchaseId) throw new Error("Missing purchaseId");
      const url = `http://localhost:5000/api/bfmeetingintimation/${purchaseId}`;
      const payload = { ...formData,
        toAttendees: formData.attendees, status: isFinal ? "submitted" : "draft" };
      const res = await fetch(url, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("Failed to save");
      setIsCompleted(isFinal);
      setStatus(isFinal ? "Completed successfully" : "Draft saved");
      setMessageType("success");
    } catch (e) {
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

  // PDF with margins on ALL sides
  const generatePDF = () => {
    const doc = new jsPDF();
    const margin = 20;
    const lineHeight = 10;
    let y = margin;
    const pageWidth = doc.internal.pageSize.width;

    // Logo and Department Header
    if (logoBase64) {
      doc.addImage(logoBase64, margin, y, 25, 25);
    }
    doc.setFontSize(15);
    doc.setFont('helvetica', 'bold');
    doc.text(
      'DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING',
      margin + 30, y + 10
    );
    doc.setFontSize(15);
    doc.text(
      'COLLEGE OF ENGINEERING GUINDY CAMPUS',
      margin + 30, y + 20
    );
    doc.text(
      'ANNA UNIVERSITY, CHENNAI 600 025.',
      margin + 30, y + 28
    );
    y += 40;

    // HOD details
    doc.setFontSize(14);
    doc.setFont('helvetica', 'normal');
    doc.text('Dr.V. Mary Anita Rajam', margin, y); y += lineHeight;
    doc.text('Professor & Head', margin, y); y += lineHeight * 2;

    // LR No and Purchase ID left, Date and Time right
    doc.setFontSize(12);
    doc.text(`LR No: ${formData.lrNo}`, margin, y);
    doc.text(`Purchase ID: ${formData.purchaseId}`, margin, y + lineHeight * 1.5);
    doc.text(
      `Date: ${formData.date}`,
      pageWidth - margin, y, {align: 'right'}
    );
    doc.text(
      `Time: ${formData.time}`,
      pageWidth - margin, y + lineHeight * 1.5, {align: 'right'}
    );
    y += lineHeight * 3;

    // Subject line
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text(
      'Sub:   DCSE – Department Purchase Committee Meeting – Intimation – Reg.',
      margin, y
    );
    y += lineHeight * 2;

    // Recipients
    doc.setFont('helvetica', 'bold'); doc.setFontSize(12);
    doc.text('To', margin, y);
    y += lineHeight * 1.5;
    doc.setFont('helvetica', 'normal'); doc.setFontSize(12);

    formData.attendees.forEach(({ name, details }, idx) => {
      const text = `${idx + 1}. ${name}${details ? ', ' + details : ''}`;
      const lines = doc.splitTextToSize(text, pageWidth - 2 * margin);
      doc.text(lines, margin, y);
      y += lines.length * lineHeight;
    });
    y += lineHeight;

    // Letter body with real paragraph style
    const linesSalute = doc.splitTextToSize('Sir/Madam,', pageWidth - 2 * margin);
    doc.text(linesSalute, margin, y);
    y += linesSalute.length * lineHeight + lineHeight / 2;

    const mainBody = `I request you to attend the Department Purchase Committee meeting on ${formData.date} at ${formData.time} in the Department of Computer Science and Engineering, Anna University, Chennai 25, in connection with purchase of:`;
    const bodyLines = doc.splitTextToSize(mainBody, pageWidth - 2 * margin);
    doc.text(bodyLines, margin, y);
    y += bodyLines.length * lineHeight + lineHeight / 2;

    // Item list
    formData.itemDetails.forEach(({ itemDescription, location, quantity }) => {
      const itemLine = `Item: ${itemDescription}, Location: ${location}, Quantity: ${quantity}`;
      const lines = doc.splitTextToSize(itemLine, pageWidth - 2 * margin - 10);
      doc.text(lines, margin + 10, y);
      y += lines.length * lineHeight;
    });

    y += lineHeight / 2;

    // Closing paragraph (again as a true paragraph)
    const closingText = `The purchase may be met from ${formData.headOfAccount}. I request you to kindly make it convenient to attend the meeting.`;
    const closingLines = doc.splitTextToSize(closingText, pageWidth - 2 * margin);
    doc.text(closingLines, margin, y);
    y += closingLines.length * lineHeight + lineHeight * 3;

    // Signature section, always well spaced
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.text(
      'HEAD OF THE DEPARTMENT',
      pageWidth - margin, y, { align: 'right' }
    );

    doc.save(`Meeting_Intimation_${formData.purchaseId}.pdf`);
  };


  // Preview render: larger font, matched layout, margin padding
  const renderPdfContent = () => (
  <div id="pdf-preview-content" style={{ padding: 20, fontFamily: 'Times New Roman, serif', color: 'black', maxWidth: 800, margin: 'auto' }}>
    {/* Header */}
    <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}>
      {logoBase64 && <img src={logoBase64} alt="Logo" style={{ marginRight: 24, width: 60, height: 60 }} />}
      <div>
        <div style={{ fontWeight: 'bold', fontSize: 24, marginBottom: 12 }}>Department of Computer Science and Engineering</div>
        <div style={{ fontSize: 17, marginBottom: 8 }}>College of Engineering Guindy Campus</div>
        <div style={{ fontSize: 17 }}>Anna University, Chennai 600 025</div>
      </div>
    </div>

    {/* HOD */}
    <div style={{ marginBottom: 16 }}>
      <div style={{ fontWeight: 'bold', fontSize: 16, marginBottom: 4 }}>Dr.V. Mary Anita Rajam</div>
      <div style={{ fontWeight: 'bold', fontSize: 16 }}>Professor & Head</div>
    </div>

    {/* Identifiers */}
    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 18 }}>
      <div style={{ fontWeight: 'bold', fontSize: 15 }}>
        <div style={{ marginBottom: 6 }}>LR No: {formData.lrNo}</div>
        <div>Purchase ID: {formData.purchaseId}</div>
      </div>
      <div style={{ textAlign: 'right', fontWeight: 'bold', fontSize: 15 }}>
        <div style={{ marginBottom: 6 }}>Date: {formData.date}</div>
        <div>Time: {formData.time}</div>
      </div>
    </div>

    {/* Subject */}
    <h4 style={{ marginTop: 0, fontWeight: 'bold', fontSize: 15, marginBottom: 16 }}>
      Sub:&nbsp;&nbsp;DCSE – Department Purchase Committee Meeting – Intimation – Reg.
    </h4>

    {/* Recipients */}
    <div style={{ marginBottom: 16 }}><b>To:</b></div>
    {(formData.attendees || []).map((attendee, idx) => (
      <div key={idx} style={{ marginBottom: 10 }}>{idx + 1}. {attendee.name}, {attendee.details}</div>
    ))}

    {/* Salutation */}
    <div style={{ marginBottom: 16, fontWeight: 'bold' }}>Sir/Madam,</div>

    {/* Body */}
    <div style={{ marginBottom: 16 }}>
      I request you to attend the Department Purchase Committee meeting on {formData.date} at {formData.time} in the Department of Computer Science and Engineering, Anna University, Chennai 25, in connection with purchase of:
    </div>
    {(formData.itemDetails || []).map(({ itemDescription, location, quantity }, idx) => (
      <div key={idx} style={{ marginBottom: 10 }}>Item: {itemDescription}, Location: {location}, Quantity: {quantity}</div>
    ))}

    {/* Closing */}
    <div style={{ marginBottom: 24 }}>
      The purchase may be met from {formData.headOfAccount}. I request you to kindly make it convenient to attend the meeting.
    </div>

    {/* Signature */}
    <div style={{ textAlign: 'right', fontWeight: 'bold', marginTop: '2.5rem' }}>
      HEAD OF THE DEPARTMENT
    </div>
  </div>
);


  return (
    <div style={commonStyles.container}>
      <h1 style={commonStyles.header}>Meeting Intimation (Step 5)</h1>
      {status && (
        <div style={{ ...commonStyles.statusMessageContainer, ...commonStyles[messageType] }}>{status}</div>
      )}

      <div style={commonStyles.formSection}>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Purchase ID</label>
          <input type="text" value={formData.purchaseId} readOnly style={{...commonStyles.input, ...commonStyles.readOnlyInput}} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>LR No</label>
          <input type="text" value={formData.lrNo} readOnly style={{...commonStyles.input, ...commonStyles.readOnlyInput}} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Date</label>
          <input type="date" name="date" value={formData.date} onChange={handleInputChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Time</label>
          <input type="time" name="time" value={formData.time} onChange={handleInputChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Head of Account</label>
          <input type="text" value={formData.headOfAccount} readOnly style={{...commonStyles.input, ...commonStyles.readOnlyInput}} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Attendees</label>
          {formData.attendees.map((attendee, idx) => (
            <div key={idx} style={{marginBottom:8}}>
              <input type="text" name="name" placeholder="Name" value={attendee.name} onChange={(e) => handleAttendeeChange(idx, e)} style={commonStyles.input} />
              <input type="text" name="details" placeholder="Details" value={attendee.details} onChange={(e) => handleAttendeeChange(idx, e)} style={commonStyles.input} />
              {formData.attendees.length > 1 && (
                <button onClick={() => removeAttendee(idx)} style={{...commonStyles.button, backgroundColor:'#dc3545', color:'#fff', marginTop:4}}>
                  Remove
                </button>
              )}
            </div>
          ))}
          <button onClick={addAttendee} style={{...commonStyles.button, ...commonStyles.secondaryButton}}>
            Add Attendee
          </button>
        </div>

        <div style={commonStyles.buttonContainer}>
          <button onClick={onPreviousStep} style={{...commonStyles.button, ...commonStyles.secondaryButton}}>Previous</button>
          <button onClick={handleReset} style={{...commonStyles.button, backgroundColor:'#888', color:'#eee'}}>Reset</button>
          <button onClick={() => handleSave(false)} disabled={isLoading} style={{...commonStyles.button, ...commonStyles.secondaryButton, ...(isLoading ? commonStyles.buttonDisabled : {})}}>Save Draft</button>
          <button onClick={() => handleSave(true)} disabled={isLoading || isCompleted} style={{...commonStyles.button, ...(isCompleted ? commonStyles.successButton : commonStyles.secondaryButton), ...(isLoading || isCompleted ? commonStyles.buttonDisabled : {})}}>Complete</button>
          <button onClick={handleProceed} disabled={!isCompleted} style={{...commonStyles.button, ...commonStyles.primaryButton, ...(!isCompleted ? commonStyles.buttonDisabled : {})}}>Proceed to Next Step</button>
          <button onClick={generatePDF} style={{...commonStyles.button, ...commonStyles.primaryButton}}>Generate PDF</button>
        </div>
      </div>

      <h2 style={{...commonStyles.header, marginTop: '2rem'}}>PDF Preview</h2>
      <div style={commonStyles.previewSection} ref={pdfRef}>
        {renderPdfContent()}
      </div>
    </div>
  );
}

export default BfMeetingIntimation;
