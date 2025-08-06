import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function HODLoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isButtonHovered, setIsButtonHovered] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch('http://localhost:5000/api/hod-login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json();

      if (response.ok) {
        alert(data.message);
        navigate('/hod-dashboard');
      } else {
        alert(data.message);
      }
    } catch (error) {
      alert('Error logging in');
      console.error('Login error:', error);
    }
  };

  const buttonStyle = {
    width: '100%',
    padding: '12px',
    marginTop: '1.5rem',
    backgroundColor: isButtonHovered ? '#2A7AED' : '#3A8DFF',
    color: 'white',
    fontSize: '1.1rem',
    fontWeight: '600',
    borderRadius: '8px',
    border: 'none',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease, transform 0.2s ease',
    boxShadow: isButtonHovered ? '0 8px 20px rgba(0, 0, 0, 0.4)' : '0 5px 15px rgba(0, 0, 0, 0.3)',
    transform: isButtonHovered ? 'translateY(-2px)' : 'translateY(0)',
  };

  return (
    <div style={styles.page}>
      <form onSubmit={handleLogin} style={styles.form}>
        <h2 style={styles.title}>HOD Login</h2>
        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          style={styles.input}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={styles.input}
        />
        <button
          type="submit"
          style={buttonStyle}
          onMouseEnter={() => setIsButtonHovered(true)}
          onMouseLeave={() => setIsButtonHovered(false)}
        >
          Login
        </button>
      </form>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    background: `
      linear-gradient(135deg, #0D1B2A 0%, #1B2A47 60%, #415A77 100%),
      radial-gradient(circle at center, rgba(0, 0, 0, 0.15), transparent 70%),
      url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="white" fill-opacity="0.03"><path d="M21 4H3c-1.1 0-2 .9-2 2v13c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zM3 19V6h18v13H3zM9 8h6v2H9V8zm0 3h6v2H9v-2zm0 3h6v2H9v-2z"/></svg>')
    `, // Updated SVG for a subtle open book icon
    backgroundBlendMode: 'overlay, overlay, normal',
    backgroundRepeat: 'repeat',
    color: 'white',
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  },
  form: {
    backgroundColor: 'rgba(22, 46, 77, 0.9)',
    padding: '40px',
    borderRadius: '1rem',
    boxShadow: '0 0 25px rgba(0,0,0,0.8)',
    textAlign: 'center',
    width: '100%',
    maxWidth: '400px',
    border: '1px solid rgba(65, 90, 119, 0.5)',
  },
  title: {
    fontSize: '2.5rem',
    marginBottom: '1.5rem',
    fontWeight: '700',
    color: '#E0EFFF',
  },
  input: {
    width: 'calc(100% - 24px)',
    padding: '12px',
    margin: '10px 0',
    borderRadius: '8px',
    border: '1px solid #415A77',
    backgroundColor: '#0D1B2A',
    color: 'white',
    fontSize: '1rem',
    outline: 'none',
  },
};

export default HODLoginPage;