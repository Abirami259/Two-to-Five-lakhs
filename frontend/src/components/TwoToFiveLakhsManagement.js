import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import NewPurchaseForm from './NewPurchaseForm';
import PurchaseDetails from './PurchaseDetails';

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

function TwoToFiveLakhsManagement() {
  const navigate = useNavigate();
  const [activeView, setActiveView] = useState('menu'); // 'menu', 'startPurchase', 'underProcessing', 'alreadyPurchased', 'viewDetails'
  const [underProcessingList, setUnderProcessingList] = useState([]);
  const [alreadyPurchasedList, setAlreadyPurchasedList] = useState([]);
  const [selectedPurchase, setSelectedPurchase] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPurchases = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/purchases');
        if (!response.ok) throw new Error('Failed to fetch purchases.');
        const data = await response.json();

        setUnderProcessingList(data.filter(p => p.status !== 'Completed'));
        setAlreadyPurchasedList(data.filter(p => p.status === 'Completed'));
        setIsLoading(false);
      } catch (err) {
        setError(err.message);
        setIsLoading(false);
      }
    };
    fetchPurchases();
  }, []);

  const baseCardStyle = {
    width: '300px',
    height: '250px',
    backgroundColor: '#162E4D',
    borderRadius: '1.2rem',
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.6)',
    border: '2px solid transparent',
    color: 'white',
    padding: '2rem',
    textAlign: 'center',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
  };

  const iconStyle = {
    width: '60px',
    height: '60px',
    marginBottom: '1rem',
    color: '#3A8DFF',
  };

  const hoverEffect = (e, enter) => {
    const target = e.currentTarget;
    if (enter) {
      target.style.transform = 'translateY(-10px) scale(1.03)';
      target.style.boxShadow = '0 25px 50px rgba(58, 141, 255, 0.5)';
      target.style.borderColor = '#3A8DFF';
    } else {
      target.style.transform = 'translateY(0) scale(1)';
      target.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.6)';
      target.style.borderColor = 'transparent';
    }
  };

  const handleNewPurchase = async (purchaseData) => {
    try {
      const response = await fetch('http://localhost:5000/api/purchases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(purchaseData),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create new purchase.');
      }
      const newPurchase = await response.json();
      setUnderProcessingList(prev => [...prev, newPurchase]);
      setActiveView('underProcessing');
    } catch (err) {
      alert(err.message);
    }
  };

  const handleViewPurchase = (purchase) => {
    setSelectedPurchase(purchase);
    setActiveView('viewDetails');
  };

  const handleResumePurchase = async (purchaseId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/purchases/resume/${purchaseId}`, { method: 'PUT' });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to resume purchase.');
      }
      const updatedPurchase = await response.json();
      setUnderProcessingList(prev => prev.map(p => (p._id === updatedPurchase._id ? updatedPurchase : p)));
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeletePurchase = async (purchaseId) => {
    if (window.confirm("Are you sure you want to delete this purchase? This action cannot be undone.")) {
      try {
        const response = await fetch(`http://localhost:5000/api/purchases/${purchaseId}`, { method: 'DELETE' });
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || 'Failed to delete purchase.');
        }
        setUnderProcessingList(prev => prev.filter(p => p._id !== purchaseId));
        alert("Purchase deleted successfully.");
      } catch (err) {
        alert(err.message);
      }
    }
  };

  const handleStepChange = async (newStep, purchaseId) => {
    try {
      const response = await fetch(`http://localhost:5000/api/purchases/${purchaseId}/step`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentStep: newStep }),
      });
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to update step.');
      }
      const updatedPurchase = await response.json();

      if (updatedPurchase.status === 'Completed') {
        setUnderProcessingList(prev => prev.filter(p => p._id !== updatedPurchase._id));
        setAlreadyPurchasedList(prev => [...prev, updatedPurchase]);
        setActiveView('alreadyPurchased');
      } else {
        setUnderProcessingList(prev => prev.map(p => (p._id === updatedPurchase._id ? updatedPurchase : p)));
      }
      setSelectedPurchase(updatedPurchase);
    } catch (err) {
      alert(err.message);
    }
  };

  const renderAlreadyPurchased = () => {
    if (isLoading) return <p style={{ textAlign: 'center', marginTop: '2rem' }}>Loading purchases...</p>;
    if (error) return <p style={{ textAlign: 'center', marginTop: '2rem', color: 'red' }}>Error: {error}</p>;
    if (alreadyPurchasedList.length === 0) return <p style={{ textAlign: 'center', marginTop: '2rem' }}>No purchases have been completed yet.</p>;
    return (
      <div style={styles.underProcessingContainer}>
        <button onClick={() => setActiveView('menu')} style={styles.backButton}>&larr; Back to 2-5 Lakhs Options</button>
        <h2 style={styles.underProcessHeader}>Already Purchased</h2>
        <div style={styles.underProcessingCardsContainer}>
          {alreadyPurchasedList.map(p => (
            <div key={p._id} style={styles.underProcessingCard}>
              <div style={styles.cardHeader}><h3 style={styles.cardTitle}>{p.itemName} ({p.isBuyBack ? 'Buy Back' : 'New'})</h3></div>
              <div style={styles.cardBody}>
                <p><strong>Purchase ID:</strong> {p.purchaseId} | <strong> Estimated Cost:</strong> ₹{p.estimatedCost} | <strong> Requested By:</strong> {p.requestedBy}</p>
                <p><strong>Status:</strong> {p.status}</p>
              </div>
              <div style={styles.cardFooter}>
                <button style={styles.viewButton} onClick={() => handleViewPurchase(p)}>View</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const renderContent = () => {
    if (activeView === 'startPurchase') {
      return <NewPurchaseForm onNewPurchase={handleNewPurchase} onBack={() => setActiveView('menu')} />;
    }
    if (activeView === 'underProcessing') {
      if (isLoading) return <p style={{ textAlign: 'center', marginTop: '2rem' }}>Loading purchases...</p>;
      if (error) return <p style={{ textAlign: 'center', marginTop: '2rem', color: 'red' }}>Error: {error}</p>;
      return (
        <div style={styles.underProcessingContainer}>
          <button onClick={() => setActiveView('menu')} style={styles.backButton}>&larr; Back to 2-5 Lakhs Options</button>
          <h2 style={styles.underProcessHeader}>Under Process (2-5 Lakhs)</h2>
          {underProcessingList.length > 0 ? (
            <div style={styles.underProcessingCardsContainer}>
              {underProcessingList.map(p => (
                <div key={p._id} style={styles.underProcessingCard}>
                  <div style={styles.cardHeader}><h3 style={styles.cardTitle}>{p.itemName} ({p.isBuyBack ? 'Buy Back' : 'New'})</h3></div>
                  <div style={styles.cardBody}>
                    <p><strong>Purchase ID:</strong> {p.purchaseId} | <strong> Estimated Cost:</strong> ₹{p.estimatedCost} | <strong> Requested By:</strong> {p.requestedBy}</p>
                    <p><strong>Current Step:</strong> {p.currentStep} / {p.totalSteps} - {p.workflowStage}</p>
                    <p><strong>Status:</strong> {p.status}</p>
                  </div>
                  <div style={styles.cardFooter}>
                    <button style={styles.viewButton} onClick={() => handleViewPurchase(p)}>View</button>
                    <button style={styles.resumeButton} onClick={() => handleResumePurchase(p._id)}>Resume</button>
                    <button style={styles.deleteButton} onClick={() => handleDeletePurchase(p._id)}>Delete</button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p style={{ textAlign: 'center', marginTop: '2rem' }}>No purchases are currently under processing.</p>
          )}
        </div>
      );
    }
    if (activeView === 'alreadyPurchased') {
      return renderAlreadyPurchased();
    }
    if (activeView === 'viewDetails' && selectedPurchase) {
      return <PurchaseDetails purchase={selectedPurchase} onBackToDashboard={() => navigate('/admin-dashboard')} onStepChange={handleStepChange} />;
    }
    return (
      <div style={styles.cardsContainer}>
        <div
          style={baseCardStyle}
          onMouseEnter={(e) => hoverEffect(e, true)}
          onMouseLeave={(e) => hoverEffect(e, false)}
          onClick={() => setActiveView('startPurchase')}
        >
          <svg xmlns="http://www.w3.org/2000/svg" style={iconStyle} fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <path d="M14 2v6h6" />
            <path d="M12 17v-6" />
            <path d="M9 14h6" />
          </svg>
          <h3 style={styles.cardTitle}>Start New Purchase</h3>
        </div>
        <div
          style={baseCardStyle}
          onMouseEnter={(e) => hoverEffect(e, true)}
          onMouseLeave={(e) => hoverEffect(e, false)}
          onClick={() => setActiveView('underProcessing')}
        >
          <svg xmlns="http://www.w3.org/2000/svg" style={iconStyle} fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <path d="M14 2v6h6" />
            <line x1="16" y1="13" x2="8" y2="13" />
            <line x1="16" y1="17" x2="8" y2="17" />
            <line x1="10" y1="9" x2="8" y2="9" />
          </svg>
          <h3 style={styles.cardTitle}>Under Processing</h3>
        </div>
        <div
          style={baseCardStyle}
          onMouseEnter={(e) => hoverEffect(e, true)}
          onMouseLeave={(e) => hoverEffect(e, false)}
          onClick={() => setActiveView('alreadyPurchased')}
        >
          <svg xmlns="http://www.w3.org/2000/svg" style={iconStyle} fill="none" stroke="currentColor" strokeWidth="1.5" viewBox="0 0 24 24" strokeLinecap="round" strokeLinejoin="round">
            <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
            <path d="M14 2v6h6" />
            <polyline points="9 11 12 14 15 11" />
            <path d="M12 14v6" />
          </svg>
          <h3 style={styles.cardTitle}>Already Purchased</h3>
        </div>
      </div>
    );
  };

  return (
    <div style={styles.page}>
      <button onClick={() => navigate('/admin-dashboard')} style={styles.goBackButton}>&lt; Go Back</button>
      <h1 style={styles.header}>2 to 5 Lakhs Purchase Management</h1>
      {renderContent()}
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    paddingTop: '4rem',
    color: 'white',
    position: 'relative',
    background: `
      linear-gradient(135deg, #0D1B2A 0%, #1B2A47 60%, #415A77 100%),
      radial-gradient(circle at center, rgba(0, 0, 0, 0.15), transparent 70%),
      url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="white" fill-opacity="0.03"><path d="M21 4H3c-1.1 0-2 .9-2 2v13c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zM3 19V6h18v13H3zM9 8h6v2H9V8zm0 3h6v2H9v-2zm0 3h6v2H9v-2z"/></svg>')
    `,
    backgroundBlendMode: 'overlay, overlay, normal',
    backgroundRepeat: 'repeat',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  },
  goBackButton: {
    position: 'absolute',
    top: '25px',
    left: '30px',
    padding: '10px 20px',
    fontSize: '1rem',
    backgroundColor: '#3A8DFF',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
    transition: 'background-color 0.3s ease, transform 0.2s ease',
  },
  header: {
    fontSize: '3.5rem',
    fontWeight: '800',
    marginBottom: '3.5rem',
    color: '#E0EFFF',
    textShadow: '0 0 15px rgba(0,0,0,0.8)',
  },
  cardsContainer: {
    display: 'flex',
    gap: '3rem',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: '1.8rem',
    fontWeight: '700',
    marginBottom: '1rem',
  },
  underProcessingContainer: {
    padding: '2rem 3rem',
    backgroundColor: '#162E4D',
    borderRadius: '1.2rem',
    color: 'white',
    maxWidth: '800px',
    margin: '40px auto',
    position: 'relative',
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.6)',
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
  underProcessHeader: {
    textAlign: 'center',
    fontSize: '2rem',
    fontWeight: '600',
    marginBottom: '2rem',
    marginTop: '1rem',
  },
  underProcessingCardsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  underProcessingCard: {
    padding: '20px',
    backgroundColor: '#162E4D',
    borderRadius: '1.2rem',
    border: '2px solid #3A8DFF',
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.6)',
  },
  cardHeader: {
    borderBottom: '1px solid #415A77',
    paddingBottom: '10px',
    marginBottom: '10px',
  },
  cardBody: {
    fontSize: '0.9rem',
    lineHeight: '1.5rem',
  },
  cardFooter: {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '10px',
    marginTop: '20px',
  },
  viewButton: {
    padding: '8px 16px',
    borderRadius: '6px',
    border: 'none',
    color: 'white',
    backgroundColor: '#3A8DFF',
    cursor: 'pointer',
  },
  resumeButton: {
    padding: '8px 16px',
    borderRadius: '6px',
    border: 'none',
    color: 'black',
    backgroundColor: '#FFC107',
    cursor: 'pointer',
  },
  deleteButton: {
    padding: '8px 16px',
    borderRadius: '6px',
    border: 'none',
    color: 'white',
    backgroundColor: '#DC3545',
    cursor: 'pointer',
  }
};

export default TwoToFiveLakhsManagement;
