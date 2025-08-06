import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

function AdminLoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false); // State to toggle password visibility
  const [isLoginButtonHovered, setIsLoginButtonHovered] = useState(false); // State for login button hover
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

  // Handles the login form submission logic
  const handleLogin = async (e) => {
    e.preventDefault(); // Prevent default form submission to handle it with fetch
    showCustomMessage('Logging in...', 'info'); // Show an info message during the process

    // Basic client-side validation to ensure both fields are filled
    if (!username || !password) {
      showCustomMessage('Please enter both username and password.', 'error');
      return;
    }

    try {
      // Send login request to the backend API
      const response = await fetch('http://localhost:5000/api/admin-login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ username, password })
      });

      const data = await response.json(); // Parse the JSON response

      if (response.ok) { // If the server response indicates success (status 200-299)
        showCustomMessage(data.message, 'success'); // Display success message
        setUsername(''); // Clear input fields for security/next login
        setPassword('');
        navigate('/admin-dashboard'); // Navigate to the admin dashboard on successful login
      } else {
        showCustomMessage(data.message, 'error'); // Display error message from the server (e.g., Invalid credentials)
      }
    } catch (error) {
      showCustomMessage('Error logging in. Please check your network connection.', 'error'); // Generic error for network issues or server unavailability
      console.error('Admin Login error:', error); // Log the detailed error for debugging
    }
  };

  // Handles navigation to the registration page for new users
  const goToRegister = () => {
    navigate('/admin-register');
  };

  // Toggles the type of the password input field between 'password' and 'text'
  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  // Dynamic style for the Login button based on its hover state
  const loginButtonStyle = {
    width: '100%',
    padding: '12px',
    marginTop: '1.5rem',
    backgroundColor: isLoginButtonHovered ? '#2A7AED' : '#3A8DFF', // Color change on hover
    color: 'white',
    fontSize: '1.1rem',
    fontWeight: '600',
    borderRadius: '8px',
    border: 'none',
    cursor: 'pointer',
    transition: 'background-color 0.3s ease, transform 0.2s ease', // Smooth transitions
    boxShadow: isLoginButtonHovered ? '0 8px 20px rgba(0, 0, 0, 0.4)' : '0 5px 15px rgba(0, 0, 0, 0.3)', // Shadow change on hover
    transform: isLoginButtonHovered ? 'translateY(-2px)' : 'translateY(0)', // Lift effect on hover
  };

  // Dynamic style for the Register button based on its hover state
  const registerButtonStyle = {
    width: '100%',
    padding: '12px',
    marginTop: '1rem', // Slightly less margin for visual grouping
    backgroundColor: isRegisterButtonHovered ? '#6c757d' : '#8D9FB6', // Distinct but harmonious color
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
      <form onSubmit={handleLogin} style={styles.form}> {/* Form submission handled by handleLogin */}
        {/* Login Icon */}
        <svg xmlns="http://www.w3.org/2000/svg" style={styles.loginIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
            <polyline points="10 17 15 12 10 7"></polyline>
            <line x1="15" y1="12" x2="3" y2="12"></line>
        </svg>

        <h2 style={styles.title}>Admin Login</h2> {/* Specific title for login */}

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
            style={styles.passwordInput} // Specific style for password input (includes padding for icon)
          />
          <span
            style={styles.passwordToggle}
            onClick={togglePasswordVisibility}
          >
            
          </span>
        </div>

        {/* Display custom message box if message is present */}
        {message && (
          <div style={messageBoxStyle}>
            {message}
          </div>
        )}

        {/* Login button */}
        <button
          type="submit" // Type submit will trigger onSubmit on form
          style={loginButtonStyle}
          onMouseEnter={() => setIsLoginButtonHovered(true)}
          onMouseLeave={() => setIsLoginButtonHovered(false)}
        >
          Login
        </button>

        {/* Register button */}
        <button
          type="button" // Important: Prevents default form submission
          onClick={goToRegister} // Navigates to the register page
          style={registerButtonStyle}
          onMouseEnter={() => setIsRegisterButtonHovered(true)}
          onMouseLeave={() => setIsRegisterButtonHovered(false)}
        >
          New User? Register
        </button>
      </form>
    </div>
  );
}

// Global styles for the AdminLoginPage component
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
  loginIcon: {
    width: '70px',  // Larger size for the main login icon
    height: '70px',
    color: '#3A8DFF', // Accent color for the icon
    marginBottom: '1.5rem', // Space between icon and title
    display: 'block', // Ensures it takes up full width for centering
    margin: '0 auto 1.5rem auto', // Center the icon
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
    color: '#B0C4DE', // Color for the eye icon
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

export default AdminLoginPage;
