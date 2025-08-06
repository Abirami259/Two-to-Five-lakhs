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
  warning: { backgroundColor: '#ffc107', color: '#343a40' },
  table: { width: '100%', borderCollapse: 'collapse', marginTop: '1rem', marginBottom: '1rem' },
  th: { border: '1px solid #415A77', padding: '0.75rem', backgroundColor: '#162E4D', color: '#E0E1DD', textAlign: 'left' },
  td: { border: '1px solid #415A77', padding: '0.75rem' },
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
  orderNo: "",
  orderDate: getTodaysDate(),
  vendor: { name: "", address: "" },
  subject: "",
  reference: "",
  items: [],
  buybackItems: [],
  netTotal: 0,
  isBuyback: false,
  warranty: "24 Months Warranty",
  deliveryPeriod: "1 week from the date of receipt of Supply order",
  status: "draft",
});

function BfSupply({ purchaseId, onNextStep, onPreviousStep }) {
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
        // Fetch data from the minutes and enquiry endpoints
        const minutesRes = await fetch(`http://localhost:5000/api/bfminutes/${purchaseId}`);
        const enquiryRes = await fetch(`http://localhost:5000/api/bfenquiry/${purchaseId}`);
        const supplyRes = await fetch(`http://localhost:5000/api/bfsupplyorders/${purchaseId}`);

        const minutesData = minutesRes.ok ? await minutesRes.json() : {};
        const enquiryData = enquiryRes.ok ? await enquiryRes.json() : {};
        const supplyData = supplyRes.ok ? await supplyRes.json() : {};

        // Extract vendor details from the enquiry data based on the firm name
        const negotiatedQuotation = minutesData.negotiatedQuotation || {};
        const vendorDetails = {
          name: negotiatedQuotation.firmName || "",
          address: enquiryData.vendors?.find(v => v.name === negotiatedQuotation.firmName)?.address || ""
        };

        const subject = supplyData.subject || (minutesData.subject ? minutesData.subject.replace(' - Reg.', ' - Supply order Placed.') : "");
        const reference = supplyData.reference || (enquiryData.quotationRefNo ? `${enquiryData.quotationRefNo} & Negotiation letter No.... Dated ...` : "");
        const isBuyback = (negotiatedQuotation.buybackItems && negotiatedQuotation.buybackItems.length > 0) || false;
        
        // This is a simplified total calculation for the UI display
        const totalWithTax = negotiatedQuotation.items?.reduce((acc, item) => acc + (item.basicPrice * item.quantity), 0) + 
                            negotiatedQuotation.items?.reduce((acc, item) => acc + (item.tax * item.quantity), 0) || 0;
        const totalBuyback = negotiatedQuotation.buybackItems?.reduce((acc, item) => acc + item.totalBuybackCost, 0) || 0;
        const netTotal = totalWithTax - totalBuyback;

        setFormData({
          purchaseId,
          orderNo: supplyData.orderNo || `DCSE/${purchaseId}`, // Example
          orderDate: supplyData.orderDate || getTodaysDate(),
          vendor: supplyData.vendor || vendorDetails,
          subject: subject,
          reference: supplyData.reference || reference,
          items: negotiatedQuotation.items || [],
          buybackItems: negotiatedQuotation.buybackItems || [],
          netTotal: supplyData.netTotal || netTotal,
          isBuyback,
          warranty: supplyData.warranty || "24 Months Warranty",
          deliveryPeriod: supplyData.deliveryPeriod || "1 week from the date of receipt of Supply order",
          status: supplyData.status || "draft",
        });
        setIsCompleted(supplyData.status === "submitted");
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

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith("vendor.")) {
      const field = name.split('.')[1];
      setFormData(fd => ({
        ...fd,
        vendor: { ...fd.vendor, [field]: value }
      }));
    } else {
      setFormData(fd => ({ ...fd, [name]: value }));
    }
  };

  const handleSave = async (isFinal = false) => {
    setIsLoading(true);
    setStatus("");
    setMessageType("");
    try {
      if (!purchaseId) throw new Error("Missing purchaseId");
      const url = `http://localhost:5000/api/bfsupplyorders/${purchaseId}`;
      const itemsForSave = (formData.items || []).map(item => ({
      itemName: item.itemName,
      quantity: item.quantity,
      ratePerUnit: item.basicPrice,               // <-- must match schema
      amount: item.basicPrice * item.quantity,    // <-- must match schema
    }));


      const payload = {
        purchaseId: formData.purchaseId,
        orderNo: formData.orderNo,
        orderDate: formData.orderDate,
        vendor: formData.vendor,
        subject: formData.subject,
        reference: formData.reference,
        items: itemsForSave,
        buybackItems: formData.buybackItems,
        netTotal: formData.netTotal,
        warranty: formData.warranty,
        deliveryPeriod: formData.deliveryPeriod,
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
    doc.text('COLLEGE OF ENGINEERING, GUINDY CAMPUS', margin + 30, y + 20);
    doc.text('ANNA UNIVERSITY, CHENNAI - 600 025', margin + 30, y + 28);
    y += 40;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(12);
    doc.text('Dr. V. Mary Anita Rajam', margin, y);
    y += lineHeight;
    doc.text('Professor & Head', margin, y);
    y += lineHeight;

    doc.text(`Supply Order No. ${formData.orderNo}`, margin, y);
    doc.text(`Dated : ${formData.orderDate}`, pageWidth - margin, y, { align: 'right' });
    y += lineHeight * 2;

    // Vendor Address
    doc.text('To', margin, y);
    y += lineHeight;
    doc.text(formData.vendor.name, margin, y);
    y += lineHeight;
    const vendorAddressLines = doc.splitTextToSize(formData.vendor.address, pageWidth / 2);
    doc.text(vendorAddressLines, margin, y);
    y += (vendorAddressLines.length * lineHeight) + lineHeight;

    doc.text('Sir,', margin, y);
    y += lineHeight;

    // Subject & Reference
    doc.text(`Sub: ${formData.subject}`, margin, y);
    y += lineHeight;
    doc.text(`Ref: ${formData.reference}`, margin, y);
    y += lineHeight * 2;

    doc.text('Kindly supply the following items to the Department of Computer Science and Engineering and the bill may be sent to the HOD, Department of Computer Science and Engineering, Anna University, Chennai-25.', margin, y);
    y += lineHeight * 2;

    // Items Table
    const tableData = formData.items.map((item, idx) => [
      idx + 1,
      item.itemName,
      `${item.quantity} Nos.`,
      `${item.basicPrice}`,
      `${item.basicPrice * item.quantity}`,
    ]);
    const totalAmount = formData.items.reduce((acc, item) => acc + (item.basicPrice * item.quantity), 0);
    const gstTotal = formData.items.reduce((acc, item) => acc + (item.tax * item.quantity), 0);
    const totalWithGst = totalAmount + gstTotal;

    tableData.push(['', 'GST', '', '', `${gstTotal}`]);
    tableData.push(['', 'Total', '', '', `${totalWithGst}`]);
    
    y = doc.autoTable({
        startY: y,
        head: [['Sl. No', 'Item Description', 'Quantity', 'Rate Per Unit Rs.', 'Amount Rs.']],
        body: tableData,
        theme: 'grid',
        margin: { left: margin, right: margin }
    }).lastAutoTable.finalY + lineHeight;
    
    // Buyback section
    if (formData.isBuyback) {
      const buybackTotal = formData.buybackItems.reduce((acc, item) => acc + item.totalBuybackCost, 0);
      doc.text(`Less: Buy back value of ${formData.buybackItems[0].itemName}`, margin, y);
      doc.text(`${buybackTotal}`, pageWidth - margin, y, { align: 'right' });
      y += lineHeight;
    }
    
    doc.text(`Net Total:`, margin, y);
    doc.text(`${formData.netTotal}`, pageWidth - margin, y, { align: 'right' });
    y += lineHeight;

    doc.text('Note: Please submit manufacture certificate having month and year of manufacturing for the batteries.', margin, y);
    y += lineHeight * 2;
    
    doc.text('Yours faithfully,', margin, y);
    y += lineHeight * 3;
    doc.text('HEAD OF THE DEPARTMENT', pageWidth - margin, y, { align: 'right' });
    y += lineHeight;
    
    doc.text('Encl.: Terms & Conditions', margin, y);

    // Terms & Conditions (on a new page)
    doc.addPage();
    y = margin;
    doc.setFont('helvetica', 'bold');
    doc.text('TERMS & CONDITIONS', margin, y);
    y += lineHeight * 2;

    const termsAndConditions = [
      'The price mentioned in the order is firm and not subject to variation.',
      'The price mentioned is inclusive of all charges unless otherwise agreed to and FOR Destination.',
      'TNGST and CST whether applicable should be charged at concessional rate applicable to Educational and research institutions.',
      'The University is authorized to issue Educational form of certificate for concessional TNGST and CST.',
      'Delivery: Delivery should be made according to the conditions stipulated within 1 week from the date of receipt of Supply order.',
      'The order will stand cancelled if the supply is not affected by the due date.',
      'The University will not be liable for delivery made beyond the stipulated date without prior concurrence.',
      'Goods will be accepted by the Department where the local delivery is beyond 09.00 am and 12.00 noon and 1.30 pm and 4.30 pm.',
      'Liquidated damages clause: Failure to supply the Equipment within the stipulated period shall entitle Anna University for the imposition of penalty without assigning any reasons @ 0.5% (half percent) of the total order value of the equipment / item covered in order, as penalty per day subject to a maximum of 5% (five percent) unless extension is obtained in writing from the Registrar, Anna University on valid ground before expiry of delivery period.',
      'Advice of Despatch: A dispatch advice should be sent to the H.O.D., Department of Computer Science and Engineering, College of Engineering, Anna University showing the details of items dispatched, mode of dispatch, R.R. no and date etc. Packing details / D.C. bearing the Purchase Order No. and Date should accompany the goods.',
      'A copy of the Delivery Challan should be sent to the Asst. Registrar, Purchase and Printing, Anna University immediately after delivery of the goods to the Department.',
      'Insurance: The responsibility for insuring the goods will be that of the supplier.',
      'Acceptance of Goods: Goods will be subjected to the inspection on receipt and will be accepted only if they comply with the requirements of this University.',
      'The supplier will be responsible for replacement of the defective goods without any charge whatsoever.',
      'The goods, if not accepted, by this University on inspection should be taken back by the supplier at his own risk and expense within 15 days from the date of receipt of inspection report. Otherwise it will be returned to the supplier at his own risk and expense.',
      'Discrepancy: Shortage or external damages that are prima facie due to defective packing will be intimated to the supplier within 14 days of receipt of goods.',
      'Internal defects, damage or shortage of any integral part which cannot ordinarily be detected on the superficial visual examination will be intimated within 2 months from the date of receipt of goods. In either case the shortage or damages should be made good and defective materials replaced by the supplier free of cost.',
      'Test Certificate: A certificate from the manufacturer detailing the composition of materials and the nature of the tests conducted at the workshop should be furnished.',
      'Literature: One set of technical literature, catalogues, instruction books, spare parts lists etc. should be supplied free of cost.',
      'Risk and Expense: If the delivery is not made by the date specified in the Purchase Order or extended date this Purchase Order is liable for cancellation without any notice.',
      'Bills in triplicate: Original being pre-receipt on a revenue stamp should be sent to the Professor and Head of the Department concerned quoting the Purchase Order No. and Date and furnishing the dispatch particulars of the goods such as R.R.No., date etc. or accompanied by delivery acknowledgement in case of personal delivery. Bills should be supported by cash receipts of freight, insurance etc. Net amount of the bill may be rounded off to the nearest rupee.',
      'Terms of Payment: 100% of the value will be paid within a reasonable period after the receipt of the goods in good condition and in accordance with the specifications given in the order on receipt of certificate from the Head of the Department about the good performance of the equipment. Payment will be made by NEFT/RTGS and Bank A/c details should be furnished in the bill.',
      'Guarantee: An undertaking should be given to repair or replace free of charge any part found defective due to faulty design or bad workmanship during the period of TWO year from the date of delivery of goods to this University. Delivery of free replacements or repaired parts should be effected free of charge at the Department concerned within a reasonable period stipulated by the Professor & Head concerned.',
      'Demurrages: Demurrage charges on account of non-receipt/late receipt of RR/ Lorry way receipt or due to any other causes will be debited to the suppliers account.',
      'Declaration: The Supplier will be deemed to have declared his acceptance of the above conditions by acceptance of the order in the enclosed format.',
      'Dispute and Jurisdiction: Any legal dispute arising out of any break of contract pertaining to this order will be settled in the court of competent jurisdiction located within the city of Chennai in Tamil Nadu.',
      'Agreement: For the due fulfillment of the order you are requested to execute an agreement either in the form enclosed after affixing a special adhesive stamps to the value of Rs.20/- or on non-judicial stamp paper of the Govt. of Tamilnadu of Rs.20/- and forward the same to this office for acceptance.'
    ];

    doc.setFont('helvetica', 'normal');
    termsAndConditions.forEach((term, index) => {
      const textLines = doc.splitTextToSize(`${index + 1}. ${term}`, pageWidth - (2 * margin));
      doc.text(textLines, margin, y);
      y += (textLines.length * lineHeight) + 5;
      if (y > doc.internal.pageSize.height - margin) {
        doc.addPage();
        y = margin;
      }
    });
    // Add order acceptance section at the bottom
y += 25; // Space down, you might tune this value


// HEAD OF THE DEPARTMENT right aligned
doc.setFont('helvetica', 'bold');
doc.text('HEAD OF THE DEPARTMENT', pageWidth - margin, y, { align: 'right' });
y += lineHeight;

// Horizontal line
doc.setDrawColor(0);
doc.setLineWidth(0.5);
doc.line(margin, y, pageWidth - margin, y);
y += lineHeight;

// ORDER ACCEPTANCE - center the heading
doc.setFontSize(13);
doc.setFont('helvetica', 'bold');
doc.text('ORDER ACCEPTANCE', pageWidth / 2, y, { align: 'center' });
y += lineHeight * 1.7;
doc.setFont('helvetica', 'normal');
doc.setFontSize(12);

// References (fill with data if available, else ... as in template)
doc.text('Ref:  1. Our Quotation No........................     Dated................', margin, y);
y += lineHeight;
doc.text('      2. Our subsequent letter No.............. Dated................', margin, y);
y += lineHeight;
doc.text('      3. Your Purchase Order No...............  Dated................', margin, y);
y += lineHeight * 2;

// Main body text: split into lines if needed
const acceptance =
  'We are pleased to accept your order cited under the terms and conditions stipulated therein. We undertake to supply the goods as per your order within the stipulated delivery time.';
const acceptanceLines = doc.splitTextToSize(acceptance, pageWidth - 2 * margin);
doc.text(acceptanceLines, margin, y);

y += acceptanceLines.length * lineHeight;


    doc.save(`SupplyOrder_${formData.purchaseId}.pdf`);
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
      
      {/* HOD Info & Order Details */}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
        <div>
          <div>Dr. V. Mary Anita Rajam</div>
          <div>Professor & Head</div>
        </div>
        <div>
          <div>Supply Order No. {formData.orderNo}</div>
          <div>Dated: {formData.orderDate}</div>
        </div>
      </div>

      {/* Vendor Details */}
      <div style={{ marginBottom: 16 }}>
        <div>To</div>
        <div>{formData.vendor.name}</div>
        <div>{formData.vendor.address.split('\n').map((line, i) => <div key={i}>{line}</div>)}</div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <div>Sir,</div>
        <div style={{ paddingLeft: 20 }}>
          <h4 style={{ fontSize: 16, marginTop: 0, marginBottom: 8 }}>Sub: {formData.subject}</h4>
          <h4 style={{ fontSize: 16, marginTop: 0, marginBottom: 16 }}>Ref: {formData.reference}</h4>
        </div>
        <div style={{ lineHeight: 1.5, marginBottom: 16, textAlign: 'justify' }}>
          <span style={{ marginLeft: 40 }}>Kindly supply the following items to the Department of Computer Science and Engineering and the bill may be sent to the HOD, Department of Computer Science and Engineering, Anna University, Chennai-25.</span>
        </div>
      </div>

      {/* Items Table */}
      <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: 16, fontSize: 14 }}>
        <thead>
          <tr>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left' }}>Sl. No</th>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left' }}>Item Description</th>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left' }}>Quantity</th>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left' }}>Rate Per Unit Rs.</th>
            <th style={{ border: '1px solid black', padding: 8, textAlign: 'left' }}>Amount Rs.</th>
          </tr>
        </thead>
        <tbody>
          {formData.items?.map((item, idx) => (
            <tr key={idx}>
              <td style={{ border: '1px solid black', padding: 8 }}>{idx + 1}</td>
              <td style={{ border: '1px solid black', padding: 8 }}>{item.itemName}</td>
              <td style={{ border: '1px solid black', padding: 8 }}>{item.quantity} Nos</td>
              <td style={{ border: '1px solid black', padding: 8 }}>{item.basicPrice}</td>
              <td style={{ border: '1px solid black', padding: 8 }}>{item.basicPrice * item.quantity}</td>
            </tr>
          ))}
          {formData.items.length > 0 && (
            <>
              <tr>
                <td colSpan="4" style={{ border: '1px solid black', padding: 8, textAlign: 'right' }}>GST @ {formData.items[0].tax}%</td>
                <td style={{ border: '1px solid black', padding: 8 }}>{formData.items.reduce((acc, item) => acc + (item.tax / 100 * (item.basicPrice * item.quantity)), 0)}</td>
              </tr>
              <tr>
                <td colSpan="4" style={{ border: '1px solid black', padding: 8, textAlign: 'right' }}>Total</td>
                <td style={{ border: '1px solid black', padding: 8 }}>{formData.items.reduce((acc, item) => acc + item.totalCost, 0)}</td>
              </tr>
            </>
          )}
          {formData.isBuyback && formData.buybackItems?.map((item, idx) => (
            <tr key={`buyback-${idx}`}>
              <td colSpan="2" style={{ border: '1px solid black', padding: 8, textAlign: 'left' }}>Less: Buy back value of {item.itemName}</td>
              <td style={{ border: '1px solid black', padding: 8 }}>{item.quantity} Nos</td>
              <td style={{ border: '1px solid black', padding: 8 }}>{item.buybackPrice}</td>
              <td style={{ border: '1px solid black', padding: 8 }}>(-) {item.totalBuybackCost}</td>
            </tr>
          ))}
          <tr>
            <td colSpan="4" style={{ border: '1px solid black', padding: 8, textAlign: 'right', fontWeight: 'bold' }}>Net Total</td>
            <td style={{ border: '1px solid black', padding: 8, fontWeight: 'bold' }}>{formData.netTotal}</td>
          </tr>
        </tbody>
      </table>

      <div style={{ marginBottom: 24, textAlign: 'justify' }}>
        <span style={{ marginLeft: 40 }}>Note: Please submit manufacture certificate having month and year of manufacturing for the batteries.</span>
      </div>

      <div style={{ marginBottom: 60, display: 'flex', justifyContent: 'space-between' }}>
        <div>
          <div>Yours faithfully,</div>
          <div style={{ marginTop: 20 }}>Encl.: Terms & Conditions</div>
        </div>
        <div>
          <div style={{ fontWeight: 'bold' }}>HEAD OF THE DEPARTMENT</div>
        </div>
      </div>
    </div>
  );

  return (
    <div style={commonStyles.container}>
      <h1 style={commonStyles.header}>Supply Order (Step 7)</h1>
      {status && (
        <div style={{ ...commonStyles.statusMessageContainer, ...commonStyles[messageType] }}>{status}</div>
      )}

      <div style={commonStyles.formSection}>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Purchase ID</label>
          <input type="text" value={formData.purchaseId} readOnly style={{ ...commonStyles.input, ...commonStyles.readOnlyInput }} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Order No.</label>
          <input type="text" name="orderNo" value={formData.orderNo} onChange={handleInputChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Order Date</label>
          <input type="date" name="orderDate" value={formData.orderDate} onChange={handleInputChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Vendor Name</label>
          <input type="text" name="vendor.name" value={formData.vendor.name} onChange={handleInputChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Vendor Address</label>
          <textarea name="vendor.address" value={formData.vendor.address} onChange={handleInputChange} style={commonStyles.input} rows="4" />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Subject</label>
          <textarea name="subject" value={formData.subject} onChange={handleInputChange} style={commonStyles.input} rows="2" />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Reference</label>
          <input type="text" name="reference" value={formData.reference} onChange={handleInputChange} style={commonStyles.input} />
        </div>
        
        <h3 style={{color: '#E0E1DD', marginTop: '2rem'}}>Order Items</h3>
        <table style={commonStyles.table}>
          <thead>
            <tr>
              <th style={commonStyles.th}>Item Description</th>
              <th style={commonStyles.th}>Quantity</th>
              <th style={commonStyles.th}>Rate Per Unit</th>
              <th style={commonStyles.th}>Total Amount</th>
            </tr>
          </thead>
          <tbody>
            {formData.items.map((item, index) => (
              <tr key={index}>
                <td style={commonStyles.td}>{item.itemName}</td>
                <td style={commonStyles.td}>{item.quantity}</td>
                <td style={commonStyles.td}>{item.basicPrice}</td>
                <td style={commonStyles.td}>{item.totalCost}</td>
              </tr>
            ))}
          </tbody>
        </table>
        
        {formData.isBuyback && (
          <>
            <h3 style={{color: '#E0E1DD'}}>Buyback Items</h3>
            <table style={commonStyles.table}>
              <thead>
                <tr>
                  <th style={commonStyles.th}>Item Description</th>
                  <th style={commonStyles.th}>Quantity</th>
                  <th style={commonStyles.th}>Buyback Price</th>
                  <th style={commonStyles.th}>Total Buyback Cost</th>
                </tr>
              </thead>
              <tbody>
                {formData.buybackItems.map((item, index) => (
                  <tr key={index}>
                    <td style={commonStyles.td}>{item.itemName}</td>
                    <td style={commonStyles.td}>{item.quantity}</td>
                    <td style={commonStyles.td}>{item.buybackPrice}</td>
                    <td style={commonStyles.td}>{item.totalBuybackCost}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </>
        )}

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

export default BfSupply;
