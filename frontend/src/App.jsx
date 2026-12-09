
import { useState } from 'react';
import './App.css';
import ConfirmReturn from './ConfirmReturn';
import CreateListing from './CreateListing';
import ManageListings from './ManageListings';
import BorrowRequest from './BorrowRequest';
import ManageRequests from './ManageRequests';
function App() {
  const [isRegister, setIsRegister] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [listingRefreshKey, setListingRefreshKey] = useState(0);
  const [currentPage, setCurrentPage] = useState(2);

  const [currentUser, setCurrentUser] = useState(() => {
    const savedUser = localStorage.getItem('user');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    try {
      const endpoint = isRegister ? 'register' : 'login';

      const response = await fetch(
        `http://localhost:3000/api/auth/${endpoint}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(
            isRegister
              ? { name, email, password }
              : { email, password }
          )
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || 'Something went wrong');
        return;
      }

      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));

      setCurrentUser(data.user);
      setCurrentPage(2);
      setMessage(data.message);

      setName('');
      setEmail('');
      setPassword('');

    } catch (error) {
      setMessage('Cannot connect to the server');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');

    setCurrentUser(null);
    setCurrentPage(2);
    setMessage('');
    setIsRegister(false);
  };

  return (
    <div className="app">
      <h1 id="project-name">ShareShelf</h1>
      <p>Community Item Sharing Platform</p>

      {currentUser ? (
        <div className="home-container">
          <h2>Welcome, {currentUser.name}!</h2>
          <p>Welcome to your ShareShelf home page.</p>

          <nav className="page-nav" aria-label="Main navigation">
            <button
              type="button"
              className={`nav-btn ${currentPage === 2 ? 'active' : ''}`}
              onClick={() => setCurrentPage(2)}
            >
              Create Listing
            </button>

            <button
              type="button"
              className={`nav-btn ${currentPage === 3 ? 'active' : ''}`}
              onClick={() => setCurrentPage(3)}
            >
              Request to Borrow
            </button>
                        <button
              type="button"
              className={`nav-btn ${currentPage === 4 ? 'active' : ''}`}
              onClick={() => setCurrentPage(4)}
            >
              Manage Requests
            </button>

            <button
              type="button"
                        
              className={`nav-btn ${currentPage === 5 ? 'active' : ''}`}
              onClick={() => setCurrentPage(5)}
            >
              Manage My Listings
            </button>

            <button
              type="button"
              className={`nav-btn ${currentPage === 6 ? 'active' : ''}`}
              onClick={() => setCurrentPage(6)}
            >
              Confirm Item Return
            </button>
          </nav>

          {currentPage === 2 && (
            <>
              <CreateListing
                onCreated={() => setListingRefreshKey((k) => k + 1)}
              />

              <button onClick={() => setCurrentPage(3)}>
                Next: Request to Borrow
              </button>
            </>
          )}

          {currentPage === 3 && (
            <>
              <BorrowRequest />

              <button onClick={() => setCurrentPage(2)}>
                Back to Create Listing
              </button>
            </>
          )}

          {currentPage === 5 && (
            <ManageListings refreshTrigger={listingRefreshKey} />
          )}
                        {currentPage === 4 && (
            <ManageRequests />
          )}
          {currentPage === 6 && (
            <ConfirmReturn />
          )}

          <button onClick={handleLogout}>
            Logout
          </button>
        </div>
      ) : (
        <div className="auth-container">
          <h2>{isRegister ? 'Create Account' : 'Welcome Back'}</h2>

          <p className="auth-subtitle">
            {isRegister
              ? 'Join your community and start sharing.'
              : 'Log in to continue to ShareShelf.'}
          </p>

          <form onSubmit={handleSubmit}>
            {isRegister && (
              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            )}

            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <div className="password-wrapper">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              <button
                type="button"
                className="show-password"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>

            <button type="submit">
              {isRegister ? 'Register' : 'Login'}
            </button>
          </form>

          {message && <p>{message}</p>}

          <p>
            {isRegister
              ? 'Already have an account?'
              : "Don't have an account?"}

            <button
              className="switch-button"
              onClick={() => {
                setIsRegister(!isRegister);
                setMessage('');
              }}
            >
              {isRegister ? 'Login' : 'Register'}
            </button>
          </p>
        </div>
      )}
    </div>
  );
}

export default App;
