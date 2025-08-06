import React from 'react';
import { useNavigate } from 'react-router-dom';

function AdminDashboard() {
  const navigate = useNavigate();

  // Handles the logout functionality, navigating back to the homepage
  const handleLogout = () => {
    alert('Logged out successfully');
    navigate('/');
  };

  // New function to handle navigation to the purchase management page
  const handleNavigateToPurchase = () => {
    navigate('/2-to-5-lakhs-management');
  };

  // Base style for all dashboard cards to ensure consistency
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

  // Function to apply hover effects (lift, scale, shadow, border highlight)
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

  // Common style for icons within the cards, using the accent color
  const iconStyle = {
    width: '60px',
    height: '60px',
    marginBottom: '1rem',
    color: '#3A8DFF',
  };

  return (
    <div style={styles.page}>
      {/* Logout button positioned at the top-right */}
      <button onClick={handleLogout} style={styles.logoutButton}>
        Logout
      </button>

      {/* Main dashboard header */}
      <h1 style={styles.header}>Admin Dashboard</h1>

      {/* Container for the dashboard cards */}
      <div style={styles.cardsContainer}>
        {/* Card for Direct Purchase - Laptop Icon */}
        <div
          style={baseCardStyle}
          onMouseEnter={(e) => hoverEffect(e, true)}
          onMouseLeave={(e) => hoverEffect(e, false)}
        >
         

        {/* Card for 2 to 5 Lakhs purchases - Folder Icon */}
        <div
          style={baseCardStyle}
          onMouseEnter={(e) => hoverEffect(e, true)}
          onMouseLeave={(e) => hoverEffect(e, false)}
          onClick={handleNavigateToPurchase}
        >
          {/* Folder Icon SVG */}
          <svg xmlns="http://www.w3.org/2000/svg" style={iconStyle} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
          </svg>
          <h3 style={styles.cardTitle}>2 to 5 Lakhs</h3>
          <p style={styles.cardText}></p>
        </div>

       
        </div>
      </div>
    </div>
  );
}

// Inline styles object for the AdminDashboard component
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
  logoutButton: {
    position: 'absolute',
    top: '25px',
    right: '30px',
    padding: '10px 20px',
    fontSize: '1rem',
    backgroundColor: '#FF6B6B',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    cursor: 'pointer',
    boxShadow: '0 4px 15px rgba(0,0,0,0.3)',
    transition: 'background-color 0.3s ease, transform 0.2s ease',
    '&:hover': {
        backgroundColor: '#FF4757',
        transform: 'translateY(-2px)',
    }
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
  cardText: {
    color: '#B0C4DE',
    fontSize: '1rem',
    lineHeight: '1.4',
  },
};

Object.assign(styles.logoutButton, {
  ':hover': styles.logoutButton['&:hover']
});

export default AdminDashboard;