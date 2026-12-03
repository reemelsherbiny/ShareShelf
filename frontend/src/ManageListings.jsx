import { useState, useEffect, useCallback } from 'react';
import './ManageListings.css';

const CATEGORIES = [
  'Electronics',
  'Books',
  'Tools',
  'Sports Equipment',
  'Home & Kitchen',
  'Clothing',
  'Other'
];

function ManageListings({ refreshTrigger = 0 }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    name: '',
    description: '',
    category: '',
    imageUrl: '',
    isAvailable: true
  });
  const [savingId, setSavingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const loadListings = useCallback(async (showSpinner = true) => {
    const token = localStorage.getItem('token');
    if (!token) {
      setItems([]);
      return;
    }

    if (showSpinner) {
      setLoading(true);
    }

    try {
      const response = await fetch('http://localhost:3000/api/items/my', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to load your listings.');
      }

      setItems(data.items || []);
    } catch (error) {
      setMessage(error.message || 'Cannot connect to the server.');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const token = localStorage.getItem('token');
    if (!token) {
      return;
    }

    (async () => {
      try {
        const response = await fetch('http://localhost:3000/api/items/my', {
          headers: {
            Authorization: `Bearer ${token}`
          }
        });
        const data = await response.json();
        if (!active) return;
        if (!response.ok) {
          throw new Error(data.message || 'Failed to load your listings.');
        }
        setItems(data.items || []);
      } catch (error) {
        if (!active) return;
        setMessage(error.message || 'Cannot connect to the server.');
        setMessageType('error');
      }
    })();

    return () => {
      active = false;
    };
  }, [refreshTrigger]);

  const startEditing = (item) => {
    setMessage('');
    setMessageType('');
    setConfirmDeleteId(null);
    setEditingId(item._id);
    setEditForm({
      name: item.name || '',
      description: item.description || '',
      category: item.category || '',
      imageUrl: item.imageUrl || '',
      isAvailable: item.isAvailable ?? true
    });
  };

  const cancelEditing = () => {
    setEditingId(null);
  };

  const handleEditChange = (e) => {
    const { name, value, type, checked } = e.target;
    setEditForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleUpdate = async (e, itemId) => {
    e.preventDefault();
    setMessage('');
    setMessageType('');

    const token = localStorage.getItem('token');
    if (!token) {
      setMessage('Please log in first.');
      setMessageType('error');
      return;
    }

    setSavingId(itemId);
    try {
      const response = await fetch(`http://localhost:3000/api/items/${itemId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: editForm.name.trim(),
          description: editForm.description.trim(),
          category: editForm.category,
          imageUrl: editForm.imageUrl.trim(),
          isAvailable: editForm.isAvailable
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update listing.');
      }

      setItems((prev) =>
        prev.map((item) => (item._id === itemId ? data.item : item))
      );
      setEditingId(null);
      setMessage(data.message || 'Item updated successfully.');
      setMessageType('success');
    } catch (error) {
      setMessage(error.message || 'Cannot connect to the server.');
      setMessageType('error');
    } finally {
      setSavingId(null);
    }
  };

  const handleDelete = async (itemId) => {
    setMessage('');
    setMessageType('');

    const token = localStorage.getItem('token');
    if (!token) {
      setMessage('Please log in first.');
      setMessageType('error');
      return;
    }

    setDeletingId(itemId);
    try {
      const response = await fetch(`http://localhost:3000/api/items/${itemId}`, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to delete listing.');
      }

      setItems((prev) => prev.filter((item) => item._id !== itemId));
      setConfirmDeleteId(null);
      if (editingId === itemId) {
        setEditingId(null);
      }
      setMessage(data.message || 'Item removed successfully.');
      setMessageType('success');
    } catch (error) {
      setMessage(error.message || 'Cannot connect to the server.');
      setMessageType('error');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <section className="manage-listings">
      <div className="manage-header">
        <div>
          <h2>Manage My Listings</h2>
          <p>Edit details or remove items you no longer want to share.</p>
        </div>
        <button
          type="button"
          className="refresh-btn"
          onClick={() => loadListings(true)}
          disabled={loading}
        >
          {loading ? 'Loading...' : 'Refresh'}
        </button>
      </div>

      {message && (
        <p className={`manage-message ${messageType}`} role="status">
          {message}
        </p>
      )}

      {loading && items.length === 0 ? (
        <p className="manage-empty">Loading your listings...</p>
      ) : items.length === 0 ? (
        <p className="manage-empty">You have no item listings yet.</p>
      ) : (
        <ul className="manage-list">
          {items.map((item) => (
            <li key={item._id} className="manage-card">
              {editingId === item._id ? (
                <form
                  onSubmit={(e) => handleUpdate(e, item._id)}
                  className="manage-edit-form"
                >
                  <div className="manage-field">
                    <label htmlFor={`edit-name-${item._id}`}>Item Name *</label>
                    <input
                      id={`edit-name-${item._id}`}
                      type="text"
                      name="name"
                      value={editForm.name}
                      onChange={handleEditChange}
                      required
                    />
                  </div>

                  <div className="manage-field">
                    <label htmlFor={`edit-desc-${item._id}`}>Description *</label>
                    <textarea
                      id={`edit-desc-${item._id}`}
                      name="description"
                      rows="3"
                      value={editForm.description}
                      onChange={handleEditChange}
                      required
                    />
                  </div>

                  <div className="manage-field">
                    <label htmlFor={`edit-cat-${item._id}`}>Category *</label>
                    <select
                      id={`edit-cat-${item._id}`}
                      name="category"
                      value={editForm.category}
                      onChange={handleEditChange}
                      required
                    >
                      <option value="">Choose a category</option>
                      {CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="manage-field">
                    <label htmlFor={`edit-img-${item._id}`}>Image URL (Optional)</label>
                    <input
                      id={`edit-img-${item._id}`}
                      type="url"
                      name="imageUrl"
                      placeholder="https://example.com/image.jpg"
                      value={editForm.imageUrl}
                      onChange={handleEditChange}
                    />
                  </div>

                  <label className="manage-checkbox">
                    <input
                      type="checkbox"
                      name="isAvailable"
                      checked={editForm.isAvailable}
                      onChange={handleEditChange}
                    />
                    Available for borrowing
                  </label>

                  <div className="manage-actions">
                    <button
                      type="submit"
                      className="save-btn"
                      disabled={savingId === item._id}
                    >
                      {savingId === item._id ? 'Saving...' : 'Save Changes'}
                    </button>
                    <button
                      type="button"
                      className="cancel-btn"
                      onClick={cancelEditing}
                      disabled={savingId === item._id}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="manage-card-body">
                  <div className="manage-card-top">
                    <h3>{item.name}</h3>
                    <span
                      className={`status-badge ${
                        item.isAvailable ? 'available' : 'unavailable'
                      }`}
                    >
                      {item.isAvailable ? 'Available' : 'Unavailable'}
                    </span>
                  </div>
                  <p className="manage-category">{item.category}</p>
                  <p className="manage-description">{item.description}</p>
                  {item.imageUrl && (
                    <p className="manage-image-url">
                      Image: <a href={item.imageUrl} target="_blank" rel="noreferrer">{item.imageUrl}</a>
                    </p>
                  )}

                  {confirmDeleteId === item._id ? (
                    <div className="manage-confirm-delete">
                      <span>Remove this listing?</span>
                      <div className="manage-actions">
                        <button
                          type="button"
                          className="delete-confirm-btn"
                          onClick={() => handleDelete(item._id)}
                          disabled={deletingId === item._id}
                        >
                          {deletingId === item._id ? 'Removing...' : 'Confirm Delete'}
                        </button>
                        <button
                          type="button"
                          className="cancel-btn"
                          onClick={() => setConfirmDeleteId(null)}
                          disabled={deletingId === item._id}
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="manage-actions">
                      <button
                        type="button"
                        className="edit-btn"
                        onClick={() => startEditing(item)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="delete-btn"
                        onClick={() => setConfirmDeleteId(item._id)}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default ManageListings;
