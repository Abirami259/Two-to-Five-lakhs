import React from 'react';
import { Link } from 'react-router-dom';

function HomePage() {
  const pageStyle = {
    minHeight: '100vh',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center', // center vertically
    alignItems: 'center', // center horizontally
    background: `
      linear-gradient(135deg, #0D1B2A 0%, #1B2A47 60%, #415A77 100%), 
      radial-gradient(circle at center, rgba(0, 0, 0, 0.15), transparent 70%),
      url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" fill-opacity="0.03"><rect width="100" height="100" fill="black"/></svg>')
    `,
    backgroundBlendMode: 'overlay, overlay, normal',
    backgroundRepeat: 'repeat',
    color: 'white',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  };

  const headerStyle = {
    textAlign: 'center',
    fontSize: '3.5rem',
    fontWeight: '800',
    color: 'white',
    textShadow: '0 0 10px rgba(0,0,0,0.6)',
    marginBottom: '3rem',
    userSelect: 'none',
  };

  const buttonsContainerStyle = {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '3rem',
    flexWrap: 'nowrap',
  };

  return (
    <div style={pageStyle}>
      <header style={headerStyle}>
        Department Purchase Portal
      </header>
      <div style={buttonsContainerStyle}>
        <LoginCard
          title="Admin Login"
          description=" "
          to="/admin-login"
          icon="🛠️"
          iconBgColor="#3A8DFF"
        />
        <LoginCard
          title="HOD Login"
          description="."
          to="/hod-login"
          icon="🎓"
          iconBgColor="#0B3D91"
        />
      </div>
    </div>
  );
}

function LoginCard({ title, description, to, icon, iconBgColor }) {
  return (
    <Link
      to={to}
      style={{
        width: '280px',
        height: '280px',
        backgroundColor: '#162E4D',
        borderRadius: '1rem', // Rounded square
        boxShadow: '0 10px 25px rgba(0, 0, 0, 0.6)',
        border: '2px solid transparent',
        color: 'white',
        textDecoration: 'none',
        textAlign: 'center',
        transition: 'all 0.3s ease',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
      }}
      onMouseEnter={e => {
        e.currentTarget.style.borderColor = iconBgColor;
        e.currentTarget.style.transform = 'translateY(-6px)';
        e.currentTarget.style.boxShadow = `0 15px 30px ${iconBgColor}80`;
      }}
      onMouseLeave={e => {
        e.currentTarget.style.borderColor = 'transparent';
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '0 10px 25px rgba(0, 0, 0, 0.6)';
      }}
    >
      <div
        style={{
          width: '80px',
          height: '80px',
          backgroundColor: iconBgColor,
          borderRadius: '50%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '2.5rem',
          marginBottom: '1.5rem',
          boxShadow: `0 0 15px ${iconBgColor}80`,
        }}
      >
        {icon}
      </div>
      <h3 style={{ fontSize: '1.5rem', fontWeight: '700', marginBottom: '0.5rem' }}>{title}</h3>
      <p style={{ color: '#AFC9FF', fontSize: '1rem' }}>{description}</p>
    </Link>
  );
}

export default HomePage;
