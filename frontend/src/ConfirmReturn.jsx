
import { useState } from 'react';

function ConfirmReturn() {
    const [requestId, setRequestId] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const handleConfirmReturn = async (e) => {
        e.preventDefault();
        setMessage('');

        const token = localStorage.getItem('token');

        if (!token) {
            setMessage('Please log in first.');
            return;
        }

        setLoading(true);

        try {
            const response = await fetch(
                `http://localhost:3000/api/borrow-requests/${requestId}/return`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || 'Could not confirm return.');
                return;
            }

            setMessage('Item return confirmed successfully!');
            setRequestId('');

        } catch (error) {
            setMessage('Cannot connect to the server.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="return-container">
            <h2>Confirm Item Return</h2>
            <p>Enter the borrowing request ID to confirm that the item has been returned.</p>

            <form onSubmit={handleConfirmReturn}>
                <input
                    type="text"
                    placeholder="Borrowing Request ID"
                    value={requestId}
                    onChange={(e) => setRequestId(e.target.value)}
                    required
                />

                <button type="submit" disabled={loading}>
                    {loading ? 'Confirming...' : 'Confirm Return'}
                </button>
            </form>

            {message && <p>{message}</p>}
        </div>
    );
}

export default ConfirmReturn;
