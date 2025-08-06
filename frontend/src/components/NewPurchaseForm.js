import React, { useState } from 'react';
// Removed unused imports: useParams, useNavigate

function NewPurchaseForm({ onNewPurchase, onBack }) {
  const [productName, setProductName] = useState('');
  const [isBuyBack, setIsBuyBack] = useState(false);
  const [estimatedCost, setEstimatedCost] = useState('');
  const [description, setDescription] = useState('');
  const [requestedBy, setRequestedBy] = useState('');
  // New state to manage error messages
  const [errorMessage, setErrorMessage] = useState('');

  // Function to generate a unique purchase ID
  const generatePurchaseId = (item) => {
    const now = new Date();
    const year = now.getFullYear().toString().slice(2);
    const month = (now.getMonth() + 1).toString().padStart(2, '0');
    const day = now.getDate().toString().padStart(2, '0');
    const hours = now.getHours().toString().padStart(2, '0');
    const minutes = now.getMinutes().toString().padStart(2, '0');
    const seconds = now.getSeconds().toString().padStart(2, '0');
    const dateTime = `${year}${month}${day}${hours}${minutes}${seconds}`;
    const formattedItemName = item.replace(/\s+/g, '-').toLowerCase();
    return `DCSE-${formattedItemName}-${dateTime}`;
  };

  // Handles the form submission logic
  const handleSubmit = (e) => {
    e.preventDefault();
    setErrorMessage(''); // Clear previous errors

    // Validation for required fields
    if (!productName || !estimatedCost || !requestedBy) {
      setErrorMessage('Please fill out all required fields.');
      return;
    }

    // New validation for estimated cost
    const cost = parseFloat(estimatedCost);
    if (isNaN(cost) || cost < 200000 || cost > 500000) {
      setErrorMessage('Please enter an estimated cost between ₹2,00,000 and ₹5,00,000.');
      return;
    }

    // Create the new purchase object
    const newPurchase = {
      purchaseId: generatePurchaseId(productName),
      itemName: productName,
      isBuyBack: isBuyBack,
      estimatedCost: estimatedCost,
      description: description,
      requestedBy: requestedBy,
      status: 'In Progress',
      currentStep: isBuyBack ? 2 : 1, // Start from Step 2 for buy-back, Step 1 for new purchase
      totalSteps: 11, // Example: total steps in the workflow
      workflowStage: isBuyBack ? 'Convener Committee Approval' : 'Minutes of Technical Committee Meeting',
    };

    onNewPurchase(newPurchase);

    // Reset form fields after successful submission
    setProductName('');
    setIsBuyBack(false);
    setEstimatedCost('');
    setDescription('');
    setRequestedBy('');
  };

  return (
    <div style={styles.formContainer}>
      <button onClick={onBack} style={styles.goBackButton}>
        &larr; Back to 2-5 Lakhs Options
      </button>
      <h2 style={styles.formHeader}>Add New 2-5 Lakhs Purchase</h2>

      {/* Display error message if it exists */}
      {errorMessage && (
        <div style={styles.errorMessage}>
          {errorMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} style={styles.form}>
        <div style={styles.inputGroup}>
          <label htmlFor="productName" style={styles.label}>Product Name:</label>
          <input
            id="productName"
            type="text"
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            style={styles.input}
            required
          />
        </div>
        <div style={{ ...styles.inputGroup, flexDirection: 'row', alignItems: 'center' }}>
          <input
            id="buyBack"
            type="checkbox"
            checked={isBuyBack}
            onChange={(e) => setIsBuyBack(e.target.checked)}
            style={styles.checkbox}
          />
          <label htmlFor="buyBack" style={{ ...styles.label, marginBottom: '0' }}>Is this a Buy Back?</label>
        </div>
        <div style={styles.inputGroup}>
          <label htmlFor="estimatedCost" style={styles.label}>Estimated Cost:</label>
          <input
            id="estimatedCost"
            type="text"
            value={estimatedCost}
            onChange={(e) => setEstimatedCost(e.target.value)}
            style={styles.input}
            required
          />
          <p style={styles.helperText}>(Please enter an estimated cost between ₹2,00,000 and ₹5,00,000)</p>
        </div>
        <div style={styles.inputGroup}>
          <label htmlFor="description" style={styles.label}>Description:</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            style={styles.textarea}
          />
        </div>
        <div style={styles.inputGroup}>
          <label htmlFor="requestedBy" style={styles.label}>Requested By:</label>
          <input
            id="requestedBy"
            type="text"
            value={requestedBy}
            onChange={(e) => setRequestedBy(e.target.value)}
            style={styles.input}
            required
          />
        </div>
        <button type="submit" style={styles.submitButton}>
          Start Purchase Workflow
        </button>
      </form>
    </div>
  );
}

const styles = {
  formContainer: {
    padding: '2rem 3rem',
    backgroundColor: '#162E4D',
    borderRadius: '1.2rem',
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.6)',
    color: 'white',
    maxWidth: '600px',
    margin: '40px auto',
    position: 'relative',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  },
  goBackButton: {
    position: 'absolute',
    top: '20px',
    left: '20px',
    padding: '8px 16px',
    fontSize: '0.9rem',
    backgroundColor: '#2c4a75',
    color: 'white',
    border: 'none',
    borderRadius: '6px',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease',
  },
  formHeader: {
    textAlign: 'center',
    fontSize: '2rem',
    fontWeight: '600',
    marginBottom: '2rem',
    marginTop: '1rem',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1.5rem',
  },
  inputGroup: {
    display: 'flex',
    flexDirection: 'column',
  },
  label: {
    marginBottom: '0.5rem',
    fontSize: '1rem',
    fontWeight: '500',
  },
  input: {
    padding: '12px',
    borderRadius: '8px',
    border: '1px solid #415A77',
    backgroundColor: '#0D1B2A',
    color: 'white',
    fontSize: '1rem',
  },
  checkbox: {
    marginRight: '10px',
    transform: 'scale(1.2)',
  },
  textarea: {
    padding: '12px',
    borderRadius: '8px',
    border: '1px solid #415A77',
    backgroundColor: '#0D1B2A',
    color: 'white',
    fontSize: '1rem',
    minHeight: '100px',
    resize: 'vertical',
  },
  helperText: {
    fontSize: '0.8rem',
    color: '#a1c2ff',
    marginTop: '5px',
    marginLeft: '5px',
  },
  submitButton: {
    padding: '15px 25px',
    fontSize: '1.2rem',
    fontWeight: '600',
    backgroundColor: '#28A745',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    marginTop: '1rem',
    transition: 'background-color 0.3s ease, transform 0.2s ease',
  },
  errorMessage: {
    backgroundColor: '#dc3545',
    color: 'white',
    padding: '1rem',
    borderRadius: '8px',
    marginBottom: '1.5rem',
    textAlign: 'center',
    fontWeight: 'bold',
  },
};

export default NewPurchaseForm;
