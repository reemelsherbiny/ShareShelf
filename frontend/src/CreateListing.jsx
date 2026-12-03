
import { useState } from 'react';
import './CreateListing.css';

function CreateListing({ onCreated }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    category: '',
    imageUrl: ''
  });

  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');
  const [loading, setLoading] = useState(false);

  const categories = [
    'Electronics',
    'Books',
    'Tools',
    'Sports Equipment',
    'Home & Kitchen',
    'Clothing',
    'Other'
  ];

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage('');
    setMessageType('');

    const token = localStorage.getItem('token');

    if (!token) {
      setMessage('Please log in before creating a listing.');
      setMessageType('error');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://localhost:3000/api/items', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: formData.name.trim(),
          description: formData.description.trim(),
          category: formData.category,
          imageUrl: formData.imageUrl.trim()
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to create listing.');
      }

      setMessage('Your item has been listed successfully!');
      setMessageType('success');

      setFormData({
        name: '',
        description: '',
        category: '',
        imageUrl: ''
      });

      if (onCreated) {
        onCreated(data.item);
      }

    } catch (error) {
      setMessage(error.message || 'Cannot connect to the server.');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="create-listing">
      <div className="listing-heading">
        <h2>Create a Listing</h2>
        <p>Have something to share? List your item for others to borrow!</p>
      </div>

      <form onSubmit={handleSubmit} className="listing-form">

        <div className="listing-field">
          <label htmlFor="item-name">Item Name *</label>
          <input
            id="item-name"
            type="text"
            name="name"
            placeholder="e.g. Electric Drill"
            value={formData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="listing-field">
          <label htmlFor="item-description">Description *</label>
          <textarea
            id="item-description"
            name="description"
            placeholder="Describe your item and its condition..."
            value={formData.description}
            onChange={handleChange}
            rows="4"
            required
          />
        </div>

        <div className="listing-field">
          <label htmlFor="item-category">Category *</label>
          <select
            id="item-category"
            name="category"
            value={formData.category}
            onChange={handleChange}
            required
          >
            <option value="">Choose a category</option>

            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="listing-field">
          <label htmlFor="item-image">Image URL (Optional)</label>
          <input
            id="item-image"
            type="url"
            name="imageUrl"
            placeholder="https://example.com/image.jpg"
            value={formData.imageUrl}
            onChange={handleChange}
          />
          <small>Paste a link to an image of your item.</small>
        </div>

        {message && (
          <p className={`listing-message ${messageType}`} role="status">
            {message}
          </p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? 'Creating Listing...' : 'Create Listing'}
        </button>

        <small className="listing-required">* Required fields</small>
      </form>
    </section>
  );
}

export default CreateListing;
