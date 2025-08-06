import React from 'react';
import { useNavigate } from 'react-router-dom';
import Step2ApprovalRequests from './HODStep2Approval';

function HODDashboard() {
  const navigate = useNavigate();
  const handle2To5LakhsClick = () => {
    navigate('/hod/step2-approval', { state: { amountRange: '2-5 lakhs' } });
  

  return (
    <div onClick={handle2To5LakhsClick} style={{ /* styles */ }}>
      <h3>2 to 5 Lakhs Requests</h3>
    </div>
  );
};

  // Handles the logout functionality, navigating back to the homepage
  const handleLogout = () => {
    alert('Logged out successfully'); // In a real app, replace with a custom modal/notification
    navigate('/'); // Navigate to the root (homepage) upon logout
  };

  // Base style for all dashboard cards to ensure consistency
  const baseCardStyle = {
    width: '220px',
    height: '220px',
    backgroundColor: '#162E4D', // Dark blue from your palette
    borderRadius: '1rem',
    boxShadow: '0 10px 25px rgba(0, 0, 0, 0.6)',
    border: '2px solid transparent', // For the border highlight on hover
    color: 'white',
    padding: '1.5rem',
    textAlign: 'center',
    display: 'flex', // Use flex for internal content alignment
    flexDirection: 'column',
    justifyContent: 'center', // Center content vertically
    alignItems: 'center', // Center content horizontally
    cursor: 'pointer',
    transition: 'all 0.3s ease', // Smooth transition for all properties
  };

  // Enhanced hover effect for cards
  const hoverEffect = (e, enter) => {
    const target = e.currentTarget;
    if (enter) {
      target.style.transform = 'translateY(-8px) scale(1.02)'; // Lift and slightly scale
      target.style.boxShadow = '0 20px 40px rgba(58, 141, 255, 0.5)'; // Brighter, larger shadow with color tint
      target.style.borderColor = '#3A8DFF'; // Highlight border with accent color
    } else {
      target.style.transform = 'translateY(0) scale(1)';
      target.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.6)';
      target.style.borderColor = 'transparent';
    }
  };

  // Common style for icons within the cards
  const iconStyle = {
    width: '70px',  // Larger size for icons
    height: '70px', // Larger size for icons
    marginBottom: '1rem', // Space below the icon to separate from title
    // Specific colors will be applied directly within the SVG paths for multi-color effects
  };

  return (
    <div style={styles.page}>
      {/* Logout button positioned at the top-right */}
      <button onClick={handleLogout} style={styles.logoutButton}>
        Logout
      </button>

      {/* Main dashboard header */}
      <h1 style={styles.header}>HOD Dashboard</h1>

      {/* Container for the dashboard cards */}
      <div style={styles.cardsContainer}>
       

        {/* Card for 2 to 5 Lakhs - Stack of Coins Icon (representing mid-range transactions) */}
        <div
          style={baseCardStyle}
          onClick={handle2To5LakhsClick}
          onMouseEnter={(e) => hoverEffect(e, true)}
          onMouseLeave={(e) => hoverEffect(e, false)}
        >
          <svg style={iconStyle} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2C6.48 2 2 6.48 2 12C2 17.52 6.48 22 12 22C17.52 22 22 17.52 22 12C22 6.48 17.52 2 12 2Z" fill="#FFA500" stroke="#FFA500" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M12 16.5C14.4853 16.5 16.5 14.4853 16.5 12C16.5 9.51472 14.4853 7.5 12 7.5C9.51472 7.5 7.5 9.51472 7.5 12C7.5 14.4853 9.51472 16.5 12 16.5Z" fill="#FFD700" stroke="#FFD700" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M12 22C17.5228 22 22 17.5228 22 12M12 22C6.47715 22 2 17.5228 2 12M12 2C17.5228 2 22 6.47715 22 12M12 2C6.47715 2 2 6.47715 2 12" stroke="#FFFFFF" strokeOpacity="0.3" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M12 12V10" stroke="#3A8DFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M12 14V12" stroke="#3A8DFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          <h3 style={styles.cardTitle}>2 to 5 Lakhs</h3>
          <p style={styles.cardText}></p>
        </div>

        
        
      </div>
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

// Apply hover styles for the logout button using Object.assign
Object.assign(styles.logoutButton, {
  ':hover': styles.logoutButton['&:hover']
});

export default HODDashboard;
