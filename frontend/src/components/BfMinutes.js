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
  statusMessageContainer: { position: 'fixed', top: '20px', right: '20px', padding: '1rem', borderRadius: '0.5rem', fontWeight: 'bold', zIndex: 1000, boxShadow: '0 4px 12px rgba(0,0,0,0.2)', transition: 'opacity 0.5s ease', maxWidth: '320px' },
  success: { backgroundColor: '#28a745', color: '#fff' },
  error: { backgroundColor: '#dc3545', color: '#fff' },
  warning: { backgroundColor: '#ffc107', color: '#343a40' }
};

// Helper function to get today's date in YYYY-MM-DD format
const getTodaysDate = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const getDefaultFormState = (purchaseId) => ({
  purchaseId: purchaseId || "",
  date: getTodaysDate(),
  time: "",
  attendees: [],
  subject: "",
  reference: "",
  quotationsReceived: 0,
  firmsQuoted: 0,
  lowestQuotation: { firmName: "", totalCost: 0 }, // Corrected to match backend schema
  negotiatedQuotation: {
    firmName: "",
    totalCost: 0,
    items: [],
    buybackItems: [],
  },
  recommendationText: `The purchase committee has scrutinized all the thirteen quotations & found to be in order. Further, the Committee has instructed the L1 firm M/s. Unison Power System, #2/11, First Cross Street, Minor Trustpuram, Kodampakkam, Chennai 600 094 to offer discount on 12V-150AH SMF Batteries under buyback scheme.  In response to this, the above Firm has accepted to increase the under buy back price as Rs. 4,300/- for the 12V 150AH Exide SMF Battery and further the firm had asked for 100% advance payment before the installation. As it is not feasible, the firm has now agreed for 100% payment after supply and installation. The price after negotiation is as mentioned below:`,
  headOfAccount: "",
  isBuyback: false,
  status: "draft",
  itemDescription: "",
  quantity: ""
});

function BfMinutes({ purchaseId, onNextStep, onPreviousStep }) {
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
        // Fetch data from various steps
        const minutesRes = await fetch(`http://localhost:5000/api/bfminutes/${purchaseId}`);
        const comparativeRes = await fetch(`http://localhost:5000/api/bfcomparative/${purchaseId}`); // Step 4
        const meetingRes = await fetch(`http://localhost:5000/api/bfmeetingintimation/${purchaseId}`); // Step 5
        const convenerRes = await fetch(`http://localhost:5000/api/bfconvenerapproval/${purchaseId}`); // Step 2

        const minutesData = minutesRes.ok ? await minutesRes.json() : {};
        const comparativeData = comparativeRes.ok ? await comparativeRes.json() : {};
        const meetingData = meetingRes.ok ? await meetingRes.json() : {};
        const convenerData = convenerRes.ok ? await convenerRes.json() : {};

        let lowestQuotationFromComparative = {};
        let negotiatedQuotationFromComparative = {};
        let isBuyback = false;
        let firmsQuoted = 0;
        let quotationsReceived = 0;
        let itemDescription = "";
        let quantity = "";

        // Process data from Step 4 (Comparative)
        if (comparativeData && comparativeData.vendors && comparativeData.vendors.length > 0) {
            firmsQuoted = comparativeData.vendors.length;
            quotationsReceived = comparativeData.vendors.length;

            const sortedVendors = [...comparativeData.vendors].sort((a, b) => a.netValue - b.netValue);
            const lowestVendor = sortedVendors[0];

            lowestQuotationFromComparative = {
                firmName: lowestVendor.vendorName,
                totalCost: lowestVendor.netValue,
            };
            
            // This structure matches the backend's negotiatedQuotation schema
            negotiatedQuotationFromComparative = {
                firmName: lowestVendor.vendorName,
                totalCost: lowestVendor.netValue,
                items: [{
                    itemName: comparativeData.itemDescription,
                    quantity: comparativeData.quantity,
                    basicPrice: lowestVendor.ratePerUnit,
                    tax: lowestVendor.gstPercentage, // Assuming tax is gstPercentage
                    totalCost: lowestVendor.total
                }],
                buybackItems: lowestVendor.buyBackValue ? [{
                    itemName: comparativeData.itemDescription, // Assuming same item for buyback
                    quantity: comparativeData.quantity,
                    buybackPrice: lowestVendor.buyBackValue,
                    totalBuybackCost: lowestVendor.buyBackTotal
                }] : []
            };
            isBuyback = lowestVendor.buyBackValue > 0;
        }

        // Process data from Step 2 (Convener Approval) for item details
        if (convenerData && convenerData.items && convenerData.items.length > 0) {
            itemDescription = convenerData.items[0].itemDescription;
            quantity = convenerData.items[0].quantity;
        } else if (comparativeData) {
            // Fallback to comparative if convener data is missing
            itemDescription = comparativeData.itemDescription;
            quantity = comparativeData.quantity;
        }
        
        // Construct the subject line
        const subject = minutesData.subject || (itemDescription && quantity ? `Purchase of ${itemDescription} ${quantity} Nos` + (isBuyback ? ', under buyback - Reg.' : ' - Reg.') : "");

        setFormData({
          purchaseId,
          date: minutesData.date || getTodaysDate(),
          time: meetingData.time || minutesData.time || "",
          // Map attendees to match backend schema (name, designation)
          attendees: (meetingData.toAttendees || minutesData.attendees || []).map(attendee => ({
            name: attendee.name,
            designation: attendee.designation || attendee.details || ""
          })),
          subject: subject,
          reference: minutesData.reference || `Comparative statement approval dated ${comparativeData.statementDate || getTodaysDate()}`,
          quotationsReceived: comparativeData.vendors?.length || 0,
          firmsQuoted: comparativeData.vendors?.length || 0,
          lowestQuotation: minutesData.lowestQuotation || lowestQuotationFromComparative,
          negotiatedQuotation: minutesData.negotiatedQuotation || negotiatedQuotationFromComparative,
          recommendationText: minutesData.recommendationText || getDefaultFormState().recommendationText,
          headOfAccount: convenerData.headOfAccount || minutesData.headOfAccount || "",
          isBuyback: minutesData.isBuyback || isBuyback,
          status: minutesData.status || "draft",
          itemDescription,
          quantity
        });
        setIsCompleted(minutesData.status === "submitted");
      } catch (e) {
        console.error("Error loading data:", e);
        setStatus("Failed to load data");
        setMessageType("error");
      } finally {
        setIsLoading(false);
      }
    }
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
      const url = `http://localhost:5000/api/bfminutes/${purchaseId}`;

      // Construct a payload that strictly matches the Mongoose schema
      const payload = { 
        purchaseId: formData.purchaseId,
        date: formData.date,
        time: formData.time,
        attendees: formData.attendees,
        subject: `Purchase of ${formData.itemDescription} ${formData.quantity} Nos` + (formData.isBuyback ? ', under buyback - Reg.' : ' - Reg.'),
        reference: formData.reference,
        quotationsReceived: formData.quotationsReceived,
        firmsQuoted: formData.firmsQuoted,
        lowestQuotation: { // Manually construct to match schema
          firmName: formData.lowestQuotation.firmName,
          totalCost: formData.lowestQuotation.totalCost,
        },
        negotiatedQuotation: formData.negotiatedQuotation, // This object already matches
        headOfAccount: formData.headOfAccount,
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

    // Header
    if (logoBase64) {
      doc.addImage(logoBase64, 'JPEG', margin, y, 25, 25);
    }
    doc.setFontSize(15);
    doc.setFont('helvetica', 'bold');
    doc.text('DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING', margin + 30, y + 10);
    doc.text('COLLEGE OF ENGINEERING GUINDY', margin + 30, y + 20);
    doc.text('ANNA UNIVERSITY, CHENNAI - 600 025', margin + 30, y + 28);
    y += 40;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.text(`Date: ${formData.date}`, pageWidth - margin, y, { align: 'right' });
    y += lineHeight * 2;
    doc.text(`MINUTES OF THE PURCHASE COMMITTEE MEETING HELD ON ${formData.date} AT ${formData.time} AT THE DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING`, margin, y);
    y += lineHeight;

    doc.text(`Sub: ${formData.subject}`, margin, y);
    y += lineHeight;

    doc.text(`Ref: ${formData.reference}`, margin, y);
    y += lineHeight * 2;

    doc.setFont('helvetica', 'bold');
    doc.text('Introduction:', margin, y);
    y += lineHeight;
    doc.setFont('helvetica', 'normal');
    doc.text(`The Department of Computer Science and Engineering intends to purchase ${formData.itemDescription} ${formData.quantity} Nos`, margin, y);
    y += lineHeight;
    doc.text(`The University purchase committee met on ${formData.date} at ${formData.time} in connection with the purchase of the above items.`, margin, y);
    y += lineHeight;
    doc.text(`Purchase Enquiries were sent to ${formData.firmsQuoted} firms and quotations were received from ${formData.quotationsReceived} firms. Among the remaining ${formData.quotationsReceived} firms, ${formData.lowestQuotation?.firmName || ''}, has quoted the lowest total cost as mentioned below:`, margin, y);
    y += lineHeight;

    // First table (lowest quotation)
    if (formData.negotiatedQuotation?.items) {
      y = doc.autoTable({
        startY: y,
        head: [['Sl.No', 'Item Description', 'Quantity', 'Basic Price ₹', 'Amount ₹', 'GST Amount ₹', 'Total Cost ₹']],
        body: formData.negotiatedQuotation.items.map((item, idx) => [
          idx + 1,
          item.itemName,
          item.quantity,
          `${item.basicPrice}/-`,
          `${item.basicPrice * item.quantity}/-`,
          `${item.tax}/-`,
          `${item.totalCost}/-`
        ]),
        theme: 'grid',
        margin: { left: margin, right: margin }
      }).lastAutoTable.finalY + lineHeight;
    }

    doc.text(`Grand Total: ${formData.lowestQuotation?.totalCost || 0}/-`, pageWidth - margin, y, { align: 'right' });
    y += lineHeight * 2;

    doc.setFont('helvetica', 'bold');
    doc.text('Recommendation of the Purchase Committee:', margin, y);
    y += lineHeight;
    doc.setFont('helvetica', 'normal');

    const recommendationLines = doc.splitTextToSize(formData.recommendationText, pageWidth - (2 * margin));
    doc.text(recommendationLines, margin, y);
    y += (recommendationLines.length * lineHeight);
    
    doc.text('The price after negotiation is as mentioned below:', margin, y);
    y += lineHeight;

    // Second table (negotiated quotation)
    if (formData.negotiatedQuotation?.items) {
      y = doc.autoTable({
        startY: y,
        head: [['Sl.No', 'Item Description', 'Quantity', 'Basic Price ₹', 'Amount ₹', 'GST Amount ₹', 'Total Cost ₹']],
        body: formData.negotiatedQuotation.items.map((item, idx) => [
          idx + 1,
          item.itemName,
          item.quantity,
          `${item.basicPrice}/-`,
          `${item.basicPrice * item.quantity}/-`,
          `${item.tax}/-`,
          `${item.totalCost}/-`
        ]),
        theme: 'grid',
        margin: { left: margin, right: margin }
      }).lastAutoTable.finalY + lineHeight;
    }

    doc.text(`Grand Total: ${formData.negotiatedQuotation?.totalCost || 0}/-`, pageWidth - margin, y, { align: 'right' });
    y += lineHeight * 2;

    doc.text(`The purchase committee recommends to place order with ${formData.negotiatedQuotation.firmName} for the purchase of the above items.`, margin, y);
    y += lineHeight;
    doc.text(`The expenditure involved in this purchase is Rs. ${formData.negotiatedQuotation.totalCost} inclusive of GST, delivery and all other charges.`, margin, y);
    y += lineHeight;
    doc.text(`The expenditure relating to the above would be booked under the Head of Account "${formData.headOfAccount}".`, margin, y);
    y += lineHeight * 4;

    // Attendees and Signatures
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('Attendees / Signatures:', margin, y);
    y += lineHeight * 2;

    const attendeesPerPage = 4;
    const attendeeColumns = 2;
    const attendeesPerColumn = attendeesPerPage / attendeeColumns;
    const columnWidth = (pageWidth - 2 * margin) / attendeeColumns;
    const attendeeLineHeight = 15;

    formData.attendees.forEach((attendee, index) => {
      if (y + attendeeLineHeight > doc.internal.pageSize.height - margin) {
        doc.addPage();
        y = margin;
      }
      const columnIndex = index % attendeeColumns;
      const rowIndex = Math.floor(index / attendeeColumns);
      const xOffset = margin + columnIndex * columnWidth;

      doc.setFont('helvetica', 'normal');
      doc.text(attendee.name.trim(), xOffset, y + (rowIndex * attendeeLineHeight) + 5);
      doc.text(attendee.designation, xOffset, y + (rowIndex * attendeeLineHeight) + 10);
      
    });

    doc.save(`Minutes_${formData.purchaseId}.pdf`);
  };

  const renderPdfContent = () => (
    <div id="pdf-preview-content" style={{ padding: 20, fontFamily: 'Times New Roman, serif', color: 'black', maxWidth: 800, margin: 'auto' }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: 24 }}>
        {logoBase64 && <img src={logoBase64} alt="Logo" style={{ marginRight: 24, width: 60, height: 60 }} />}
        <div>
          <div style={{ fontWeight: 'bold', fontSize: 24, marginBottom: 12 }}>Department of Computer Science and Engineering</div>
          <div style={{ fontSize: 17, marginBottom: 8 }}>College of Engineering Guindy</div>
          <div style={{ fontSize: 17 }}>Anna University, Chennai - 600 025</div>
        </div>
      </div>
      
      {/* Title & Date */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
        <div style={{ fontWeight: 'bold', fontSize: 15 }}>Date: {formData.date}</div>
      </div>
      <h2 style={{ fontSize: 18, textAlign: 'center', marginBottom: 16 }}>MINUTES OF THE PURCHASE COMMITTEE MEETING HELD ON {formData.date} AT {formData.time} </h2>
      
      <div style={{ paddingLeft: 20 }}>
        <h4 style={{ fontSize: 16, marginTop: 0, marginBottom: 8 }}>Sub: {formData.subject}</h4>
        <h4 style={{ fontSize: 16, marginTop: 0, marginBottom: 16 }}>Ref: {formData.reference}</h4>
      </div>

      <div style={{ lineHeight: 1.5, marginBottom: 16, textAlign: 'justify' }}>
        <span style={{ marginLeft: 40 }}>The Department of Computer Science and Engineering intends to purchase {formData.itemDescription} {formData.quantity} Nos.</span>
        <br />
        <span style={{ marginLeft: 40 }}>The University purchase committee met on {formData.date} at {formData.time} p.m. in connection with the purchase of the above items.</span>
        <br />
        <span style={{ marginLeft: 40 }}>Purchase Enquiries were sent to {formData.firmsQuoted} firms and quotations were received from {formData.quotationsReceived} firms. Among the remaining {formData.quotationsReceived} firms, {formData.lowestQuotation?.firmName || ''}, has quoted the lowest total cost as mentioned below:</span>
      </div>

      {/* Table for lowest quotation */}
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 16, fontSize: 14 }}>
        <thead>
          <tr>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left' }}>Sl.No</th>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left' }}>Item Description</th>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left' }}>Quantity</th>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left' }}>Basic Price ₹</th>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left' }}>Amount ₹</th>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left' }}>GST Amount ₹</th>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left' }}>Total Cost ₹</th>
          </tr>
        </thead>
        <tbody>
          {formData.negotiatedQuotation?.items?.map((item, idx) => (
            <tr key={idx}>
              <td style={{ border: '1px solid black', padding: 8 }}>{idx + 1}</td>
              <td style={{ border: '1px solid black', padding: 8 }}>{item.itemName}</td>
              <td style={{ border: '1px solid black', padding: 8 }}>{item.quantity} Nos</td>
              <td style={{ border: '1px solid black', padding: 8 }}>{item.basicPrice}/-</td>
              <td style={{ border: '1px solid black', padding: 8 }}>{item.basicPrice * item.quantity}/-</td>
              <td style={{ border: '1px solid black', padding: 8 }}>{item.tax}/-</td>
              <td style={{ border: '1px solid black', padding: 8 }}>{item.totalCost}/-</td>
            </tr>
          ))}
          <tr>
            <td colSpan="6" style={{ border: '1px solid black', padding: 8, textAlign: 'right', fontWeight: 'bold' }}>Total</td>
            <td style={{ border: '1px solid black', padding: 8, fontWeight: 'bold' }}>{formData.lowestQuotation?.totalCost || 0}/-</td>
          </tr>
        </tbody>
      </table>

      {/* Recommendation */}
      <h4 style={{ fontWeight: 'bold', fontSize: 16, marginTop: 24, marginBottom: 8 }}>Recommendation of the Purchase Committee:</h4>
      <div style={{ lineHeight: 1.5, marginBottom: 16, textAlign: 'justify' }}>
        <span style={{ marginLeft: 40 }}>{formData.recommendationText}</span>
        <br />
        <span style={{ marginLeft: 40 }}>The price after negotiation is as mentioned below:</span>
      </div>

      {/* Negotiated table */}
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 16, fontSize: 14 }}>
        <thead>
          <tr>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left' }}>Sl.No</th>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left' }}>Item Description</th>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left' }}>Quantity</th>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left' }}>Basic Price ₹</th>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left' }}>Amount ₹</th>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left' }}>GST Amount ₹</th>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left' }}>Total Cost ₹</th>
          </tr>
        </thead>
        <tbody>
          {formData.negotiatedQuotation?.items?.map((item, idx) => (
            <tr key={idx}>
              <td style={{ border: '1px solid black', padding: 8 }}>{idx + 1}</td>
              <td style={{ border: '1px solid black', padding: 8 }}>{item.itemName}</td>
              <td style={{ border: '1px solid black', padding: 8 }}>{item.quantity} Nos</td>
              <td style={{ border: '1px solid black', padding: 8 }}>{item.basicPrice}/-</td>
              <td style={{ border: '1px solid black', padding: 8 }}>{item.basicPrice * item.quantity}/-</td>
              <td style={{ border: '1px solid black', padding: 8 }}>{item.tax}/-</td>
              <td style={{ border: '1px solid black', padding: 8 }}>{item.totalCost}/-</td>
            </tr>
          ))}
          <tr>
            <td colSpan="6" style={{ border: '1px solid black', padding: 8, textAlign: 'right', fontWeight: 'bold' }}>Total</td>
            <td style={{ border: '1px solid black', padding: 8, fontWeight: 'bold' }}>{formData.negotiatedQuotation.totalCost}/-</td>
          </tr>
        </tbody>
      </table>

      <div style={{ lineHeight: 1.5, marginBottom: 16 }}>
        <div style={{ marginLeft: 40 }}>(Rupees two lakhs eighty nine thousand five hundred and sixty only)</div>
      </div>

      <div style={{ lineHeight: 1.5, marginBottom: 24, textAlign: 'justify' }}>
        <span style={{ marginLeft: 40 }}>The purchase committee recommends to place order with {formData.negotiatedQuotation.firmName} for the purchase of the above items.</span>
        <br />
        <span style={{ marginLeft: 40 }}>The expenditure involved in this purchase is Rs. {formData.negotiatedQuotation.totalCost} inclusive of GST, delivery and all other charges.</span>
        <br />
        <span style={{ marginLeft: 40 }}>The expenditure relating to the above would be booked under the Head of Account "{formData.headOfAccount}".</span>
      </div>

      {/* Attendees Section */}
      <div style={{ marginTop: 60, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '20px' }}>
        {formData.attendees.map((attendee, index) => (
          <div key={index} style={{ textAlign: 'center' }}>
            <div style={{ borderBottom: '1px solid black', paddingBottom: '5px', marginBottom: '5px', height: '30px' }}></div>
            <div style={{ fontWeight: 'bold' }}>{attendee.name.trim()}</div>
            <div>{attendee.designation}</div>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div style={commonStyles.container}>
      <h1 style={commonStyles.header}>Minutes of Meeting (Step 6)</h1>
      {status && (
        <div style={{ ...commonStyles.statusMessageContainer, ...commonStyles[messageType] }}>{status}</div>
      )}

      <div style={commonStyles.formSection}>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Purchase ID</label>
          <input type="text" value={formData.purchaseId} readOnly style={{ ...commonStyles.input, ...commonStyles.readOnlyInput }} />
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
          <label style={commonStyles.label}>Subject</label>
          <textarea name="subject" value={formData.subject} onChange={handleInputChange} style={commonStyles.input} rows="2" />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Reference</label>
          <input type="text" name="reference" value={formData.reference} onChange={handleInputChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Recommendation of the Purchase Committee</label>
          <textarea name="recommendationText" value={formData.recommendationText} onChange={handleInputChange} style={commonStyles.input} rows="6" />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Head of Account</label>
          <textarea name="headOfAccount" value={formData.headOfAccount} onChange={handleInputChange} style={commonStyles.input} rows="3" />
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
      <div style={commonStyles.previewSection} ref={pdfRef}>
        {renderPdfContent()}
      </div>
    </div>
  );
}

export default BfMinutes;
