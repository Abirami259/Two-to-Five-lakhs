import React, { useState, useEffect } from 'react';
import BfMinutesMeeting from './BfMinutesMeeting';
import BfConvenerApproval from './BfConvenerApproval';
import BfEnquiry from './BfEnquiry'; // Import the new component
import BfComparative from './BfComparative';
import BfMeetingIntimation from './BfMeetingIntimation';
import BfMinutes from './BfMinutes';
import BfSupply from './BfSupply';
import BfSanction from './BfSanction';
import BfStackentry from './BfStackentry';
import BfClaimbill from './BfClaimbill';
import BfAuditremark from './BfAuditremark';
const steps = [
  'Minutes of Technical Committee Meeting',
  'Convener Committee Approval',
  'Enquiry',
  'Comparative Statement',
  'Meeting Intimation',
  'Minutes (Purchase Committee)',
  'Supply Order',
  'Sanction',
  'Stock Entry & Pass Order',
  'Claim Bill',
  'Audit Remark'
];

function PurchaseDetails({ purchase, onBackToDashboard, onStepChange }) {
  // Initialize local currentStep state from purchase.currentStep
  const [currentStep, setCurrentStep] = useState(purchase?.currentStep || 1);

  // Sync local currentStep if purchase.currentStep changes externally
  useEffect(() => {
    setCurrentStep(purchase?.currentStep || 1);
  }, [purchase?.currentStep]);

  // Move to next step and notify parent / backend to persist new step
  const handleNextStep = () => {
    if (currentStep < steps.length) {
      const newStep = currentStep + 1;
      setCurrentStep(newStep);
      if (onStepChange) onStepChange(newStep, purchase.purchaseId);
    }
  };

  // Move to previous step and notify parent / backend
  const handlePreviousStep = () => {
    if (currentStep > 1) {
      const newStep = currentStep - 1;
      setCurrentStep(newStep);
      if (onStepChange) onStepChange(newStep, purchase.purchaseId);
    }
  };

  if (!purchase) {
    return (
      <div style={styles.detailsContainer}>
        <p style={styles.loadingText}>Loading purchase details...</p>
      </div>
    );
  }

  return (
    <div style={styles.detailsContainer}>
      <button onClick={onBackToDashboard} style={styles.backButton}>
        &larr; Back to Dashboard
      </button>
      <h2 style={styles.header}>Purchase Details: {purchase.itemName}</h2>

      <div style={styles.purchaseInfo}>
        <p><strong>Purchase ID:</strong> {purchase.purchaseId}</p>
        <p><strong>Status:</strong> {purchase.status}</p>
        <p><strong>Estimated Cost:</strong> ₹{purchase.estimatedCost.toLocaleString('en-IN')}</p>
        <p><strong>Requested By:</strong> {purchase.requestedBy}</p>
      </div>

      <div style={styles.workflowContainer}>
        {steps.map((stepName, index) => {
          const stepNumber = index + 1;
          const isActive = stepNumber === currentStep;
          const isCompleted = stepNumber < currentStep;

          return (
            <div
              key={index}
              style={{
                ...styles.stepCircle,
                backgroundColor: isCompleted ? '#00C853' : (isActive ? '#3A8DFF' : '#415A77'),
                cursor: 'default',
              }}
              title={stepName}
            >
              {stepNumber}
            </div>
          );
        })}
      </div>

      <h3 style={styles.currentStepText}>
        Current Step ({currentStep}): {steps[currentStep - 1]}
      </h3>

      {/* Render current step component */}
      {currentStep === 1 && (
        <div style={styles.generatorCard}>
          <h4 style={styles.generatorHeader}>Step 1: Minutes of Technical Committee Meeting</h4>
          <BfMinutesMeeting
            purchaseId={purchase.purchaseId}
            onNextStep={handleNextStep}
          />
        </div>
      )}

      {currentStep === 2 && (
        <div style={styles.generatorCard}>
          <h4 style={styles.generatorHeader}>Step 2: Convener Committee Approval</h4>
          <BfConvenerApproval
            purchaseId={purchase.purchaseId}
            onNextStep={handleNextStep}
            onPreviousStep={handlePreviousStep}
          />
        </div>
      )}

      {currentStep === 3 && (
        <div style={styles.generatorCard}>
          <h4 style={styles.generatorHeader}>Step 3: Enquiry</h4>
          <BfEnquiry
            purchaseId={purchase.purchaseId}
            onNextStep={handleNextStep}
            onPreviousStep={handlePreviousStep}
          />
        </div>
      )}

      {currentStep === 4 && (
        <div style={styles.generatorCard}>
          <h4 style={styles.generatorHeader}>Step 4: Comparative Statement</h4>
          <BfComparative
            purchaseId={purchase.purchaseId}
            onNextStep={handleNextStep}
            onPreviousStep={handlePreviousStep}
          />
        </div>
      )}

      {currentStep === 5 && (
        <div style={styles.generatorCard}>
          <h4 style={styles.generatorHeader}>Step 5: Meeting Intimation</h4>
          <BfMeetingIntimation
            purchaseId={purchase.purchaseId}
            onNextStep={handleNextStep}
            onPreviousStep={handlePreviousStep}
          />
        </div>
      )}
            {currentStep === 6 && (
        <div style={styles.generatorCard}>
          <h4 style={styles.generatorHeader}>Step 6: Minutes</h4>
          <BfMinutes
            purchaseId={purchase.purchaseId}
            onNextStep={handleNextStep}
            onPreviousStep={handlePreviousStep}
          />
        </div>
            )}

            {currentStep === 7 && (
        <div style={styles.generatorCard}>
          <h4 style={styles.generatorHeader}>Step 7: Supply Order</h4>
          <BfSupply
            purchaseId={purchase.purchaseId}
            onNextStep={handleNextStep}
            onPreviousStep={handlePreviousStep}
          />
        </div>
      )}
         {currentStep === 8 && (
        <div style={styles.generatorCard}>
          <h4 style={styles.generatorHeader}>Step 8: Sanction</h4>
          <BfSanction
            purchaseId={purchase.purchaseId}
            onNextStep={handleNextStep}
            onPreviousStep={handlePreviousStep}
          />
        </div>
      )}
      {currentStep === 9 && (
        <div style={styles.generatorCard}>
          <h4 style={styles.generatorHeader}>Step 9: Sanction</h4>
          <BfStackentry
            purchaseId={purchase.purchaseId}
            onNextStep={handleNextStep}
            onPreviousStep={handlePreviousStep}
          />
        </div>
      )}
      {currentStep === 10 && (
        <div style={styles.generatorCard}>
          <h4 style={styles.generatorHeader}>Step 10: ClaimBill</h4>
          <BfClaimbill
            purchaseId={purchase.purchaseId}
            onNextStep={handleNextStep}
            onPreviousStep={handlePreviousStep}
          />
        </div>
      )}
      {currentStep === 11 && (
        <div style={styles.generatorCard}>
          <h4 style={styles.generatorHeader}>Step 11: AuditRemark</h4>
          <BfAuditremark
            purchaseId={purchase.purchaseId}
            onNextStep={handleNextStep}
            
          />
        </div>
      )} 
      

    </div>
  );
}

const styles = {
  detailsContainer: {
    padding: '2rem',
    backgroundColor: '#162E4D',
    borderRadius: '1.2rem',
    color: 'white',
    maxWidth: '900px',
    margin: '40px auto',
    position: 'relative',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.6)',
  },
  loadingText: {
    textAlign: 'center',
    fontSize: '1.5rem',
  },
  backButton: {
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
  header: {
    textAlign: 'center',
    fontSize: '2rem',
    fontWeight: '600',
    marginBottom: '1rem',
  },
  purchaseInfo: {
    textAlign: 'center',
    marginBottom: '2rem',
    lineHeight: '1.5rem',
  },
  workflowContainer: {
    display: 'flex',
    justifyContent: 'center',
    gap: '10px',
    marginBottom: '1rem',
  },
  stepCircle: {
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    fontSize: '0.9rem',
    fontWeight: 'bold',
    color: 'white',
    transition: 'background-color 0.3s ease',
  },
  currentStepText: {
    textAlign: 'center',
    fontSize: '1.2rem',
    fontWeight: 'normal',
    marginBottom: '2rem',
  },
  generatorCard: {
    backgroundColor: '#0D1B2A',
    borderRadius: '1.2rem',
    padding: '2rem',
    marginTop: '2rem',
  },
  generatorHeader: {
    textAlign: 'center',
    fontSize: '1.5rem',
    fontWeight: '600',
    marginBottom: '1.5rem',
  },
};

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
    transition: 'border-color 0.3s',
  },
  readOnlyInput: {
    backgroundColor: '#415A77',
    cursor: 'not-allowed',
  },
  buttonContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: '2rem',
  },
  button: {
    padding: '0.75rem 1.5rem',
    borderRadius: '0.5rem',
    border: 'none',
    cursor: 'pointer',
    fontWeight: 'bold',
    transition: 'background-color 0.3s, transform 0.2s',
  },
  primaryButton: {
    backgroundColor: '#3A8DFF',
    color: '#0D1B2A',
  },
  secondaryButton: {
    backgroundColor: '#415A77',
    color: '#E0E1DD',
  },
  successButton: {
    backgroundColor: '#00C853',
    color: '#0D1B2A',
  },
  buttonDisabled: {
    backgroundColor: '#6c757d',
    cursor: 'not-allowed',
  },
  statusMessageContainer: {
    padding: '1rem',
    borderRadius: '0.5rem',
    marginBottom: '1rem',
    textAlign: 'center',
    fontWeight: 'bold',
  },
  success: {
    backgroundColor: '#d4edda',
    color: '#155724',
  },
  error: {
    backgroundColor: '#f8d7da',
    color: '#721c24',
  },
  previewTable: {
    width: '100%',
    borderCollapse: 'collapse',
    marginTop: '1rem',
  },
  previewTableTh: {
    backgroundColor: '#415A77',
    color: '#E0E1DD',
    padding: '0.75rem',
    border: '1px solid #6c757d',
    textAlign: 'left',
  },
  previewTableTd: {
    padding: '0.75rem',
    border: '1px solid #6c757d',
    color: '#E0E1DD',
  },
};
export default PurchaseDetails;