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

const getDefaultFormState = (purchaseId) => {
  const currentDate = new Date().toISOString().split('T')[0];
  const defaultProcsNo = `DCSE/CAP001Consortium-3/desktable 4 Nos/2024-2025 Dated ${currentDate}`;
  const defaultDetailsOfClaim = `Purchase of desktable 4 Nos.`;

  return {
    purchaseId: purchaseId || "",
    month: "AUGUST 2025",
    auBillNo: "",
    headOfAccount: "M.H.9.54 - Department of Computer Science and Engineering Consortium- (CAP001) Purchase of Equipment / ICT Tools & Accessories (147) Batteries(UPS/Inverter) / Stabilizer.",
    hodsSanctionProcNo: defaultProcsNo,
    supplyOrderNoAndDate: defaultProcsNo,
    invoiceNoAndDate: "SAL/24-25/861, dated: 24.03.2025",
    detailsOfClaim: defaultDetailsOfClaim,
    nameOfTheFirm: "M/s. Unison Power System, Chennai 600 094",
    amount: 289560,
    amountInWords: "two lakhs eighty nine thousand five hundred and sixty only",
    nameOfThePayee: "UNISON POWER SYSTEMS, CHENNAI 600 094",
    appropriation: 10550000,
    amountSpendSoFar: 1143814,
    balanceAmount: 9406186,
    status: "draft",
  };
};

function BfClaimbill({ purchaseId, onNextStep, onPreviousStep }) {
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
        const claimRes = await fetch(`http://localhost:5000/api/bfclaimbill/${purchaseId}`);
        const claimData = claimRes.ok ? await claimRes.json() : {};

        const sanctionRes = await fetch(`http://localhost:5000/api/bfsanction/${purchaseId}`);
        const sanctionData = sanctionRes.ok ? await sanctionRes.json() : {};

        const supplyRes = await fetch(`http://localhost:5000/api/bfsupplyorders/${purchaseId}`);
        const supplyData = supplyRes.ok ? await supplyRes.json() : {};

        const minutesRes = await fetch(`http://localhost:5000/api/bfminutes/${purchaseId}`);
        const minutesData = minutesRes.ok ? await minutesRes.json() : {};

        const negotiatedQuotation = minutesData.negotiatedQuotation || {};

        const currentDate = new Date().toISOString().split('T')[0];
        const procsNoFromSanction = sanctionData.procsNo || `DCSE/CAP001Consortium-3/${negotiatedQuotation.items?.[0]?.itemName || 'desktable'} ${negotiatedQuotation.items?.[0]?.quantity || '4'} Nos/2024- 2025`;

        const headOfAccount = claimData.headOfAccount || sanctionData.headOfAccount || getDefaultFormState().headOfAccount;
        const hodsSanctionProcNo = claimData.hodsSanctionProcNo || `${procsNoFromSanction} Dated ${sanctionData.procsDate || currentDate}`;
        const supplyOrderNoAndDate = claimData.supplyOrderNoAndDate || `${supplyData.orderNo || procsNoFromSanction} Dated ${supplyData.orderDate || currentDate}`;
        const detailsOfClaim = claimData.detailsOfClaim || supplyData.subject || getDefaultFormState().detailsOfClaim;
        const nameOfTheFirm = claimData.nameOfTheFirm || supplyData.vendor?.name || getDefaultFormState().nameOfTheFirm;
        const amount = claimData.amount || supplyData.netTotal || getDefaultFormState().amount;
        const amountInWords = claimData.amountInWords || supplyData.netTotalInWords || convertNumberToWords(amount);
        const nameOfThePayee = claimData.nameOfThePayee || supplyData.vendor?.name?.toUpperCase() || getDefaultFormState().nameOfThePayee;
        const appropriation = claimData.appropriation || sanctionData.budgetAllotment || getDefaultFormState().appropriation;
        const amountSpendSoFar = claimData.amountSpendSoFar || sanctionData.amountIncurred || getDefaultFormState().amountSpendSoFar;
        const balanceAmount = claimData.balanceAmount || sanctionData.balanceAmount || getDefaultFormState().balanceAmount;

        setFormData({
          purchaseId,
          month: claimData.month || getDefaultFormState().month,
          auBillNo: claimData.auBillNo || getDefaultFormState().auBillNo,
          headOfAccount: headOfAccount,
          hodsSanctionProcNo: hodsSanctionProcNo,
          supplyOrderNoAndDate: supplyOrderNoAndDate,
          invoiceNoAndDate: claimData.invoiceNoAndDate || getDefaultFormState().invoiceNoAndDate,
          detailsOfClaim: detailsOfClaim,
          nameOfTheFirm: nameOfTheFirm,
          amount: amount,
          amountInWords: amountInWords,
          nameOfThePayee: nameOfThePayee,
          appropriation: appropriation,
          amountSpendSoFar: amountSpendSoFar,
          balanceAmount: balanceAmount,
          status: claimData.status || "draft",
        });
        setIsCompleted(claimData.status === "submitted");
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
    const thousands = ['', 'thousand', 'lakh', 'crore'];

    if (num === 0) return 'zero';

    let words = [];
    let i = 0;

    const convertChunk = (n) => {
      if (n === 0) return '';
      let chunkWords = [];
      const lastThree = n % 1000;
      const lastTwo = lastThree % 100;

      if (lastThree > 99) {
        chunkWords.push(units[Math.floor(lastThree / 100)] + ' hundred');
      }
      if (lastTwo > 19) {
        chunkWords.push(tens[Math.floor(lastTwo / 10)] + ' ' + units[lastTwo % 10]);
      } else if (lastTwo > 9) {
        chunkWords.push(teens[lastTwo - 10]);
      } else if (lastTwo > 0) {
        chunkWords.push(units[lastTwo]);
      }
      return chunkWords.filter(Boolean).join(' ').trim();
    };

    while (num > 0) {
      const chunk = num % 1000;
      if (chunk > 0) {
        let chunkWords = convertChunk(chunk);
        if (i > 0) {
          words.unshift(thousands[i] + (chunkWords ? ' ' + chunkWords : ''));
        } else {
          words.unshift(chunkWords);
        }
      }
      num = Math.floor(num / 1000);
      i++;
    }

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
      const url = `http://localhost:5000/api/bfclaimbill/${purchaseId}`;

      const payload = {
        ...formData,
        amount: parseFloat(formData.amount),
        appropriation: parseFloat(formData.appropriation),
        amountSpendSoFar: parseFloat(formData.amountSpendSoFar),
        balanceAmount: parseFloat(formData.balanceAmount),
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

  const handleProceedToNextStep = async () => {
    if (!purchaseId) {
      setStatus("Missing purchaseId, can't proceed.");
      setMessageType("error");
      return;
    }

    setIsLoading(true);
    setStatus("");
    setMessageType("");

    try {
      if (!isCompleted) {
        throw new Error("Please complete the claim bill before proceeding.");
      }

      const stepUrl = `http://localhost:5000/api/purchases/${purchaseId}/step`;
      const stepPayload = { currentStep: 11 };

      const stepRes = await fetch(stepUrl, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(stepPayload)
      });

      if (!stepRes.ok) {
        const errorData = await stepRes.json();
        throw new Error(errorData.message || "Failed to update workflow step");
      }

      setStatus("Claim bill completed, moved to Audit Remark step.");
      setMessageType("success");

      if (onNextStep) onNextStep();
    } catch (error) {
      console.error("Error proceeding to next step:", error);
      setStatus(error.message);
      setMessageType("error");
    } finally {
      setIsLoading(false);
    }
  };

  const generatePDF = () => {
    const doc = new jsPDF();
    const margin = 20;
    const lineHeight = 7;
    let y = margin;
    const pageWidth = doc.internal.pageSize.width;

    doc.setFontSize(15);
    doc.setFont('helvetica', 'bold');
    doc.text('CLAIM BILL', pageWidth / 2, y, { align: 'center' });
    y += lineHeight * 2;

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING', pageWidth / 2, y, { align: 'center' });
    y += lineHeight;
    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text('PAYABLE AT ANNA UNIVERSITY, CHENNAI 600 025', pageWidth / 2, y, { align: 'center' });
    y += lineHeight * 2;

    doc.text(`MONTH: ${formData.month}`, margin, y);
    doc.text(`A.U. Bill No. ${formData.auBillNo}`, pageWidth - margin, y, { align: 'right' });
    y += lineHeight * 2;

    doc.text(`Head of Account: ${formData.headOfAccount}`, margin, y);
    y += lineHeight * 2;

    doc.text(`HODs Sanction Proc.No.: ${formData.hodsSanctionProcNo}`, margin, y);
    y += lineHeight;
    doc.text(`Supply order No. & Date: ${formData.supplyOrderNoAndDate}`, margin, y);
    y += lineHeight;
    doc.text(`Invoice No. & Date: ${formData.invoiceNoAndDate}`, margin, y);
    y += lineHeight;
    doc.text(`Details of claim: ${formData.detailsOfClaim}`, margin, y);
    y += lineHeight;
    doc.text(`Name of the Firm: ${formData.nameOfTheFirm}`, margin, y);
    y += lineHeight * 2;

    doc.setFontSize(12);
    doc.text(`Amount (Figures & in words): Rs. ${formData.amount}/- (Rupees ${formData.amountInWords} only)`, margin, y);
    y += lineHeight * 2;

    doc.text(`NAME OF THE PAYEE: ${formData.nameOfThePayee}`, margin, y);
    y += lineHeight * 2;

    doc.text(`Appropriation (BE / RE) ${new Date().getFullYear() - 1}-${new Date().getFullYear()}: Rs. ${formData.appropriation}/-`, margin, y);
    y += lineHeight;
    doc.text(`Amount spend so far including this bill: Rs. ${formData.amountSpendSoFar}/-`, margin, y);
    y += lineHeight;
    doc.text(`Balance amount available: Rs. ${formData.balanceAmount}/-`, margin, y);
    y += lineHeight * 2;

    doc.setFontSize(10);
    doc.text(`CERTIFIED THAT :`, margin, y);
    y += lineHeight;
    doc.text(`1.  THE AMOUNT CLAIMED IN THIS BILL HAS NOT BEEN DRAWN PREVIOUSLY.`, margin, y);
    y += lineHeight;
    doc.text(`2.  THE CONTINGENT BILL IS PRE-RECEIPTED`, margin, y);
    y += lineHeight;
    doc.text(`3.  NO ADVANCE IS PENDING SETTLEMENT.`, margin, y);
    y += lineHeight * 3;

    doc.setFontSize(12);
    doc.text('HOD, DCSE', pageWidth - margin, y, { align: 'right' });
    y += lineHeight * 2;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.text('FOR UNIVERSITY OFFICE USE ONLY', margin, y);
    y += lineHeight;

    doc.text('VOUCHER No.', pageWidth - margin, y, { align: 'right' });
    y += lineHeight * 2;

    doc.text('Entered in Appropriation Register', margin, y);
    doc.text(`Paid  Rs. ${formData.amount}/-`, pageWidth / 2, y);
    y += lineHeight;
    doc.text('Folio No.   Year 20  20', margin, y);
    doc.text(`Cheque No._____________________________`, pageWidth / 2, y);
    y += lineHeight;
    doc.text(`Passed for and pay Rs.`, margin, y);
    doc.text(`Date_______________ for Rs____________`, pageWidth / 2, y);
    y += lineHeight;
    doc.text(`Rupees`, margin, y);
    y += lineHeight * 2;

    doc.text(`Asst. Supdt.       AR/DR        FO          R   Asst.        Supdt. AR/DR        FO          R`, margin, y);
    y += lineHeight * 2;

    doc.text(`IN CASE OF ADVANCE`, margin, y);
    y += lineHeight;
    doc.text(`Entered in Advance Register at Page No._____Sl.No.____`, margin, y);
    y += lineHeight;
    doc.text(`Asst. Supdt           A.R./D.R.`, margin, y);

    doc.save(`ClaimBill_${formData.purchaseId}.pdf`);
  };

  const renderPdfContent = () => (
    <div id="pdf-preview-content" style={{ padding: 20, fontFamily: 'Times New Roman, serif', color: 'black', maxWidth: 800, margin: 'auto' }}>
      <h3 style={{ textAlign: 'center', margin: '0 0 20px 0' }}>CLAIM BILL</h3>
      <h4 style={{ textAlign: 'center', margin: '0 0 5px 0' }}>DEPARTMENT OF COMPUTER SCIENCE AND ENGINEERING</h4>
      <p style={{ textAlign: 'center', fontSize: '12px', margin: '0 0 20px 0' }}>PAYABLE AT ANNA UNIVERSITY, CHENNAI 600 025</p>

      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px', fontSize: '12px' }}>
        <span>MONTH: {formData.month}</span>
        <span>A.U. Bill No. {formData.auBillNo}</span>
      </div>

      <div style={{ lineHeight: 1.5, fontSize: '12px', marginBottom: '15px' }}>
        <p>Head of Account: {formData.headOfAccount}</p>
        <p>HODs Sanction Proc.No.: {formData.hodsSanctionProcNo}</p>
        <p>Supply order No. & Date: {formData.supplyOrderNoAndDate}</p>
        <p>Invoice No. & Date: {formData.invoiceNoAndDate}</p>
        <p>Details of claim: {formData.detailsOfClaim}</p>
        <p>Name of the Firm: {formData.nameOfTheFirm}</p>
      </div>

      <p style={{ fontSize: '14px', fontWeight: 'bold', marginBottom: '15px' }}>Amount (Figures & in words): Rs. {formData.amount}/- (Rupees {formData.amountInWords} only)</p>

      <p style={{ fontSize: '12px', marginBottom: '15px' }}>NAME OF THE PAYEE: {formData.nameOfThePayee}</p>

      <div style={{ lineHeight: 1.5, fontSize: '12px', marginBottom: '15px' }}>
        <p>Appropriation (BE / RE) {new Date().getFullYear() - 1}-{new Date().getFullYear()}: Rs. {formData.appropriation}/-</p>
        <p>Amount spend so far including this bill: Rs. {formData.amountSpendSoFar}/-</p>
        <p>Balance amount available: Rs. {formData.balanceAmount}/-</p>
      </div>

      <div style={{ lineHeight: 1.5, fontSize: '12px', marginBottom: '15px' }}>
        <p>CERTIFIED THAT :</p>
        <p>1. THE AMOUNT CLAIMED IN THIS BILL HAS NOT BEEN DRAWN PREVIOUSLY.</p>
        <p>2. THE CONTINGENT BILL IS PRE-RECEIPTED</p>
        <p>3. NO ADVANCE IS PENDING SETTLEMENT.</p>
      </div>

      <div style={{ textAlign: 'right', marginTop: '30px', fontSize: '14px', fontWeight: 'bold' }}>HOD, DCSE</div>

      <div style={{ marginTop: '30px', fontSize: '10px' }}>
        <p style={{ fontWeight: 'bold' }}>FOR UNIVERSITY OFFICE USE ONLY</p>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <p>Entered in Appropriation Register</p>
          <p>VOUCHER No._____________________________</p>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <p>Folio No.    Year 20  20</p>
          <p>Paid  Rs. {formData.amount}/-</p>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <p>Passed for and pay Rs.</p>
          <p>Cheque No._____________________________</p>
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <p>Rupees</p>
          <p>Date_______________ for Rs____________</p>
        </div>
        <p style={{ marginTop: '10px' }}>Asst. Supdt.       AR/DR        FO          R   Asst.        Supdt. AR/DR        FO          R</p>
      </div>

      <div style={{ marginTop: '20px', fontSize: '10px' }}>
        <p style={{ fontWeight: 'bold' }}>IN CASE OF ADVANCE</p>
        <p>Entered in Advance Register at Page No._____Sl.No.____</p>
        <p>Asst. Supdt           A.R./D.R.</p>
      </div>
    </div>
  );

  return (
    <div style={commonStyles.container}>
      <h1 style={commonStyles.header}>Claim Bill (Step 10)</h1>
      {status && <div style={{ ...commonStyles.statusMessageContainer, ...commonStyles[messageType] }}>{status}</div>}

      <div style={commonStyles.formSection}>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Purchase ID</label>
          <input type="text" value={formData.purchaseId} readOnly style={{ ...commonStyles.input, ...commonStyles.readOnlyInput }} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Month</label>
          <input type="text" name="month" value={formData.month} onChange={handleInputChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>A.U. Bill No.</label>
          <input type="text" name="auBillNo" value={formData.auBillNo} onChange={handleInputChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Head of Account</label>
          <textarea name="headOfAccount" value={formData.headOfAccount} onChange={handleInputChange} style={commonStyles.input} rows="3" />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>HODs Sanction Proc.No.</label>
          <textarea name="hodsSanctionProcNo" value={formData.hodsSanctionProcNo} onChange={handleInputChange} style={commonStyles.input} rows="2" />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Supply order No. & Date</label>
          <textarea name="supplyOrderNoAndDate" value={formData.supplyOrderNoAndDate} onChange={handleInputChange} style={commonStyles.input} rows="2" />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Invoice No. & Date</label>
          <input type="text" name="invoiceNoAndDate" value={formData.invoiceNoAndDate} onChange={handleInputChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Details of claim</label>
          <textarea name="detailsOfClaim" value={formData.detailsOfClaim} onChange={handleInputChange} style={commonStyles.input} rows="2" />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Name of the Firm</label>
          <input type="text" name="nameOfTheFirm" value={formData.nameOfTheFirm} onChange={handleInputChange} style={commonStyles.input} />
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
          <label style={commonStyles.label}>Name of the Payee</label>
          <input type="text" name="nameOfThePayee" value={formData.nameOfThePayee} onChange={handleInputChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Appropriation (BE / RE) {new Date().getFullYear() - 1}-{new Date().getFullYear()} (Rs.)</label>
          <input type="number" name="appropriation" value={formData.appropriation} onChange={handleInputChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Amount spend so far (Rs.)</label>
          <input type="number" name="amountSpendSoFar" value={formData.amountSpendSoFar} onChange={handleInputChange} style={commonStyles.input} />
        </div>
        <div style={commonStyles.formGroup}>
          <label style={commonStyles.label}>Balance amount available (Rs.)</label>
          <input type="number" name="balanceAmount" value={formData.balanceAmount} onChange={handleInputChange} style={commonStyles.input} />
        </div>

        <div style={commonStyles.buttonContainer}>
          <button onClick={onPreviousStep} style={{ ...commonStyles.button, ...commonStyles.secondaryButton }}>Previous</button>
          <button onClick={handleReset} style={{ ...commonStyles.button, backgroundColor: '#888', color: '#eee' }}>Reset</button>
          <button onClick={() => handleSave(false)} disabled={isLoading} style={{ ...commonStyles.button, ...commonStyles.secondaryButton, ...(isLoading ? commonStyles.buttonDisabled : {}) }}>Save Draft</button>
          <button onClick={() => handleSave(true)} disabled={isLoading || isCompleted} style={{ ...commonStyles.button, ...(isCompleted ? commonStyles.successButton : commonStyles.secondaryButton), ...(isLoading || isCompleted ? commonStyles.buttonDisabled : {}) }}>Complete</button>
          <button
            onClick={handleProceedToNextStep}
            disabled={isLoading || !isCompleted}
            style={{
              ...commonStyles.button,
              ...commonStyles.primaryButton,
              ...(isLoading || !isCompleted ? commonStyles.buttonDisabled : {})
            }}
          >
            Proceed to Next Step
          </button>
          <button onClick={generatePDF} style={{ ...commonStyles.button, ...commonStyles.primaryButton }}>Generate PDF</button>
        </div>
      </div>

      <h2 style={{ ...commonStyles.header, marginTop: '2rem' }}>PDF Preview</h2>
      <div style={commonStyles.previewSection} ref={pdfRef}>{renderPdfContent()}</div>
    </div>
  );
}

export default BfClaimbill;
