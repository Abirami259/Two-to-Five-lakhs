import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function AdminRegisterPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false); // State to toggle password visibility
  const [isRegisterButtonHovered, setIsRegisterButtonHovered] = useState(false); // State for register button hover
  const [message, setMessage] = useState(null); // State for custom message box text
  const [messageType, setMessageType] = useState('info'); // State for message type ('info', 'success', 'error')
  const navigate = useNavigate();

  // Function to display custom messages to the user
  const showCustomMessage = (msg, type) => {
    setMessage(msg);
    setMessageType(type);
    // Hide the message after 3 seconds for transient feedback
    setTimeout(() => {
      setMessage(null);
    }, 3000);
  };

  // Handles the registration form submission logic
  const handleRegister = async (e) => {
    e.preventDefault(); // Prevent default form submission to handle it with fetch
    showCustomMessage('Registering...', 'info'); // Show an info message during the process

    try {
      // Send registration request to the backend API
      const response = await fetch('http://localhost:5000/api/admin-register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json(); // Parse the JSON response

      if (response.ok) { // If the server response indicates success (status 200-299)
        showCustomMessage(data.message, 'success'); // Display success message
        setUsername(''); // Clear input fields
        setPassword('');
        // After successful registration, navigate to the admin login page
        navigate('/admin-login');
      } else {
        showCustomMessage(data.message, 'error'); // Display error message from the server
      }
    } catch (error) {
      showCustomMessage('Error during registration. Please check your network connection.', 'error'); // Generic error for client-side issues
      console.error('Admin Registration error:', error); // Log the detailed error for debugging
    }
  };

  // Toggles the type of the password input field between 'password' and 'text'
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // Dynamic style for the Register button based on its hover state
  const registerButtonStyle = {
    width: '100%',
    padding: '12px',
    marginTop: '1.5rem', // Consistent margin
    backgroundColor: isRegisterButtonHovered ? '#2A7AED' : '#3A8DFF', // Primary accent color for register
    color: 'white',
    fontSize: '1.1rem',
    fontWeight: '600',
    borderRadius: '8px',
    border: 'none',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease, transform 0.2s ease', // Smooth transitions
    boxShadow: isRegisterButtonHovered ? '0 8px 20px rgba(0, 0, 0, 0.4)' : '0 5px 15px rgba(0, 0, 0, 0.3)', // Shadow change on hover
    transform: isRegisterButtonHovered ? 'translateY(-2px)' : 'translateY(0)', // Lift effect on hover
  };

  // Style for the custom message box
  const messageBoxStyle = {
    padding: '10px 20px',
    borderRadius: '8px',
    marginTop: '1rem',
    width: 'calc(100% - 40px)', // Adjust width to fit within form padding
    textAlign: 'center',
    color: 'white',
    backgroundColor:
      messageType === 'success'
        ? '#4CAF50' // Green for success
        : messageType === 'error'
        ? '#f44336' // Red for error
        : '#2196F3', // Blue for info
    boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
    opacity: message ? 1 : 0, // Control visibility with fade effect
    transition: 'opacity 0.3s ease-in-out', // Smooth fade transition
  };

  return (
    <div style={styles.page}>
      <form onSubmit={handleRegister} style={styles.form}>
        <h2 style={styles.title}>Admin Registration</h2>

        <input
          type="text"
          placeholder="Username"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          required
          style={styles.input}
        />

        <div style={styles.passwordContainer}>
          <input
            type={showPassword ? 'text' : 'password'}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            style={styles.passwordInput}
          />
          <span
            style={styles.passwordToggle}
            onClick={togglePasswordVisibility}
          >
            {/* Conditional rendering of eye icons based on showPassword state */}
            {showPassword ? (
              // Open eye icon (Lucide React's Eye icon SVG)
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={styles.eyeIcon}>
                <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"></path>
                <circle cx="12" cy="12" r="3"></circle>
              </svg>
            ) : (
              // Closed eye icon (Lucide React's EyeOff icon SVG)
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={styles.eyeIcon}>
                <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-10-7-10-7a18.06 18.06 0 0 1 4.75-5.91M18.73 6.27A9.09 9.09 0 0 1 22 12c0 1.9-1.28 4.79-3.23 7.07M1 1l22 22"></path>
                <path d="M9.9 4.24A4.09 4.09 0 0 1 12 5a4 4 0 0 1 4 4c0 1.06-.57 2.06-1.57 2.57"></path>
                <path d="M12 20s3-7 10-7s-3-7-10-7-10 7-10 7"></path>
              </svg>
            )}
          </span>
        </div>

        {/* Display custom message box if message is present */}
        {message && (
          <div style={messageBoxStyle}>
            {message}
          </div>
        )}

        <button
          type="submit"
          style={registerButtonStyle}
          onMouseEnter={() => setIsRegisterButtonHovered(true)}
          onMouseLeave={() => setIsRegisterButtonHovered(false)}
        >
          Register
        </button>
      </form>
    </div>
  );
}

// Global styles for the AdminRegisterPage component
const styles = {
  page: {
    minHeight: '100vh', // Ensures the page takes full viewport height
    display: 'flex',
    justifyContent: 'center', // Center content horizontally
    alignItems: 'center', // Center content vertically
    // Consistent professional background with the college book SVG pattern
    background: `
      linear-gradient(135deg, #0D1B2A 0%, #1B2A47 60%, #415A77 100%), /* Deep blue gradient */
      radial-gradient(circle at center, rgba(0, 0, 0, 0.15), transparent 70%), /* Subtle radial glow */
      url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="white" fill-opacity="0.03"><path d="M21 4H3c-1.1 0-2 .9-2 2v13c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zM3 19V6h18v13H3zM9 8h6v2H9V8zm0 3h6v2H9v-2zm0 3h6v2H9v-2z"/></svg>')
    `,
    backgroundBlendMode: 'overlay, overlay, normal', // Blends the background layers for depth
    backgroundRepeat: 'repeat', // Repeats the SVG pattern across the background
    color: 'white', // Default text color for the page
    fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif", // Professional font for consistency
  },
  form: {
    backgroundColor: 'rgba(22, 46, 77, 0.9)', // Slightly transparent dark blue for the form background
    padding: '40px',
    borderRadius: '1rem', // Rounded corners for a modern look
    boxShadow: '0 0 25px rgba(0,0,0,0.8)', // Stronger shadow for a lifted effect
    textAlign: 'center',
    width: '100%',
    maxWidth: '400px', // Limits form width for better responsiveness
    border: '1px solid rgba(65, 90, 119, 0.5)', // Subtle border for definition
  },
  title: {
    fontSize: '2.5rem', // Larger, more prominent title
    marginBottom: '1.5rem',
    fontWeight: '700', // Bold font weight
    color: '#E0EFFF', // Light blue title color for contrast
  },
  input: {
    width: 'calc(100% - 24px)', // Adjusts width to account for padding
    padding: '12px',
    margin: '10px 0',
    borderRadius: '8px', // Rounded input fields
    border: '1px solid #415A77', // Subtle input border
    backgroundColor: '#0D1B2A', // Dark input background
    color: 'white', // Input text color
    fontSize: '1rem',
    outline: 'none', // Removes default browser focus outline
  },
  passwordContainer: {
    position: 'relative', // Enables absolute positioning of the toggle icon
    width: '100%',
    margin: '10px 0',
    display: 'flex', // Aligns input and icon horizontally
    alignItems: 'center', // Centers them vertically
  },
  passwordInput: {
    width: 'calc(100% - 50px)', // Adjusts width for the eye icon
    padding: '12px',
    paddingRight: '40px', // Extra padding on the right for the icon
    borderRadius: '8px',
    border: '1px solid #415A77',
    backgroundColor: '#0D1B2A',
    color: 'white',
    fontSize: '1rem',
    outline: 'none',
  },
  passwordToggle: {
    position: 'absolute',
    right: '12px', // Positions the icon from the right edge
    cursor: 'pointer', // Indicates interactivity
    color: '#B0C4DE', // Icon color
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '5px', // Padding around the icon for easier clicking
    borderRadius: '50%', // Makes the clickable area circular
    transition: 'background-color 0.2s ease', // Smooth hover effect for background
  },
  eyeIcon: {
    width: '20px',
    height: '20px',
  },
};

// Applying hover styles for the password toggle using Object.assign
// This is a common pattern for inline styles as ':hover' pseudo-class
// is not directly supported within React's style objects.
Object.assign(styles.passwordToggle, {
  ':hover': {
    backgroundColor: 'rgba(255,255,255,0.1)', // Subtle background change on hover
  }
});

export default AdminRegisterPage;
