import { useEffect, useState } from 'react';
import './ManageRequests.css';

function ManageRequests() {
  const [requests, setRequests] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');

  // Load the requests made for the logged-in owner's items
  useEffect(() => {
    const fetchRequests = async () => {
      const token = localStorage.getItem('token');

      if (!token) {
        setMessage('Please log in first');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          'http://localhost:3000/api/borrow-requests/incoming',
          {
            headers: { Authorization: `Bearer ${token}` }
          }
        );

        const data = await response.json();

        if (!response.ok) {
          setMessage(data.message || 'Could not load requests');
          return;
        }

        setRequests(data.requests || []);
      } catch (error) {
        setMessage('Could not connect to the server');
      } finally {
        setLoading(false);
      }
    };

    fetchRequests();
  }, []);

  // Approve or reject one request
  const handleDecision = async (id, status) => {
    setMessage('');
    setBusyId(id);

    const token = localStorage.getItem('token');

    try {
      const response = await fetch(
        `http://localhost:3000/api/borrow-requests/${id}/status`,
        {
          method: 'PUT',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || 'Could not update the request');
        return;
      }

      // Show the new status straight away
      setRequests((current) =>
        current.map((r) => (r._id === id ? { ...r, status } : r))
      );

      setMessage(data.message || `Request ${status} successfully`);
    } catch (error) {
      setMessage('Could not connect to the server');
    } finally {
      setBusyId('');
    }
  };

  const formatDate = (value) => new Date(value).toLocaleDateString();

  if (loading) {
    return <p>Loading requests...</p>;
  }

  return (
    <div className="requests-container">
      <h2>Manage Borrowing Requests</h2>

      {message && <p className="requests-message">{message}</p>}

      {requests.length === 0 ? (
        <p>No one has requested your items yet.</p>
      ) : (
        <ul className="requests-list">
          {requests.map((r) => (
            <li key={r._id} className="request-card">
              <div className="request-details">
                <strong>{r.item ? r.item.name : 'Item removed'}</strong>
                <span>
                  Borrower: {r.borrower ? r.borrower.name : 'Unknown user'}
                </span>
                <span>
                  {formatDate(r.startDate)} to {formatDate(r.endDate)}
                </span>
              </div>

              <span className={`request-status status-${r.status}`}>
                {r.status}
              </span>

              {r.status === 'pending' && (
                <div className="request-actions">
                  <button
                    type="button"
                    disabled={busyId === r._id}
                    onClick={() => handleDecision(r._id, 'approved')}
                  >
                    Accept
                  </button>

                  <button
                    type="button"
                    disabled={busyId === r._id}
                    onClick={() => handleDecision(r._id, 'rejected')}
                  >
                    Reject
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default ManageRequests;
