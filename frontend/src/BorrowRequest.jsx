
import { useEffect, useState } from 'react';

function BorrowRequest() {
  const [items, setItems] = useState([]);
  const [itemId, setItemId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // Fetch available items from the backend
  useEffect(() => {
    const fetchItems = async () => {
      try {
        const response = await fetch('http://localhost:3000/api/items');
        const data = await response.json();

        if (!response.ok) {
          setMessage(data.message || 'Could not load items');
          return;
        }

        setItems(data.items || []);
      } catch (error) {
        setMessage('Could not connect to the server');
      }
    };

    fetchItems();
  }, []);

  // Submit borrowing request
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    const token = localStorage.getItem('token');

    if (!token) {
      setMessage('Please log in first');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        'http://localhost:3000/api/borrow-requests',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({
            itemId,
            startDate,
            endDate
          })
        }
      );

      const data = await response.json();

      if (!response.ok) {
        setMessage(data.message || 'Request failed');
        return;
      }

      setMessage('Your borrowing request was submitted successfully! Status: Pending.');

      setItemId('');
      setStartDate('');
      setEndDate('');

    } catch (error) {
      setMessage('Could not connect to the server');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="borrow-container">
      <h2>Request to Borrow an Item</h2>

      {items.length === 0 ? (
        <p>No available items found.</p>
      ) : (
        <form onSubmit={handleSubmit}>
          <label>Select an item:</label>

          <select
            value={itemId}
            onChange={(e) => setItemId(e.target.value)}
            required
          >
            <option value="">Choose an item</option>

            {items.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name} - {item.category}
              </option>
            ))}
          </select>

          <label>Start date:</label>

          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            min={new Date().toISOString().split('T')[0]}
            required
          />

          <label>End date:</label>

          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            min={startDate || new Date().toISOString().split('T')[0]}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? 'Submitting...' : 'Submit Borrowing Request'}
          </button>
        </form>
      )}

      {message && <p>{message}</p>}
    </div>
  );
}

export default BorrowRequest;
 