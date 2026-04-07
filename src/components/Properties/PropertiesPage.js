import React, { useEffect, useState } from 'react';
import { fetchProperties } from '../../data/properties';

const initialSearch = {
  text: '',
  location: 'All',
  bedrooms: 'All',
  bathrooms: 'All',
  maxPrice: ''
};

const PropertyDetails = ({ property, onClose, onAddWishlist, onAddCart, reviews, onSaveReview }) => {
  const [activeImage, setActiveImage] = useState(property.images[0]);
  const [contact, setContact] = useState({ name: '', email: '', message: '' });
  const [contactErrors, setContactErrors] = useState({});
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });

  const submitContact = (event) => {
    event.preventDefault();
    const errors = {};

    if (!contact.name.trim()) errors.name = 'Name is required';
    if (!contact.email.includes('@')) errors.email = 'Valid email is required';
    if (contact.message.trim().length < 8) errors.message = 'Message should be at least 8 characters';

    setContactErrors(errors);
    if (Object.keys(errors).length > 0) return;

    alert('Viewing request submitted successfully.');
    setContact({ name: '', email: '', message: '' });
  };

  return (
    <div className="details-panel">
      <div className="details-header">
        <h3>{property.title}</h3>
        <button className="outline" onClick={onClose}>
          Close
        </button>
      </div>
      <p className="muted">
        {property.location} | Rs. {property.price}/month | {property.size}
      </p>

      <img className="hero-image" src={activeImage} alt={property.title} />
      <div className="thumb-row">
        {property.images.map((image) => (
          <img
            key={image}
            src={image}
            alt="Property"
            onClick={() => setActiveImage(image)}
            className={activeImage === image ? 'active' : ''}
          />
        ))}
      </div>

      <p>{property.description}</p>
      <p>
        <strong>Bedrooms:</strong> {property.bedrooms} | <strong>Bathrooms:</strong> {property.bathrooms}
      </p>
      <p>
        <strong>Amenities:</strong> {property.amenities.join(', ')}
      </p>
      <p>
        <strong>Availability:</strong> {property.availability}
      </p>

      <div className="button-row">
        <button onClick={() => onAddWishlist(property)}>Add to Wishlist</button>
        <button onClick={() => onAddCart(property)}>Add to Cart</button>
      </div>

      <div className="section-separator" />
      <h4>Contact / Schedule Viewing</h4>
      <form onSubmit={submitContact} className="form-grid">
        <label>
          Name
          <input
            value={contact.name}
            onChange={(event) => setContact((prev) => ({ ...prev, name: event.target.value }))}
          />
          {contactErrors.name && <small className="error">{contactErrors.name}</small>}
        </label>

        <label>
          Email
          <input
            type="email"
            value={contact.email}
            onChange={(event) => setContact((prev) => ({ ...prev, email: event.target.value }))}
          />
          {contactErrors.email && <small className="error">{contactErrors.email}</small>}
        </label>

        <label>
          Message
          <textarea
            rows="3"
            value={contact.message}
            onChange={(event) => setContact((prev) => ({ ...prev, message: event.target.value }))}
          />
          {contactErrors.message && <small className="error">{contactErrors.message}</small>}
        </label>

        <button type="submit">Submit Request</button>
      </form>

      <div className="section-separator" />
      <h4>Ratings & Reviews</h4>
      <form
        className="review-form"
        onSubmit={(event) => {
          event.preventDefault();
          if (!reviewForm.comment.trim()) return;
          onSaveReview(property.id, reviewForm);
          setReviewForm({ rating: 5, comment: '' });
        }}
      >
        <label>
          Rating
          <select
            value={reviewForm.rating}
            onChange={(event) =>
              setReviewForm((prev) => ({ ...prev, rating: Number(event.target.value) }))
            }
          >
            {[5, 4, 3, 2, 1].map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label>
          Review
          <textarea
            rows="2"
            value={reviewForm.comment}
            onChange={(event) => setReviewForm((prev) => ({ ...prev, comment: event.target.value }))}
          />
        </label>
        <button type="submit">Post Review</button>
      </form>

      <div className="review-list">
        {(reviews || []).map((item) => (
          <div key={item.id} className="review-card">
            <strong>
              {item.userName} ({item.rating}/5)
            </strong>
            <p>{item.comment}</p>
            <small>{new Date(item.createdAt).toLocaleDateString()}</small>
          </div>
        ))}
        {(!reviews || reviews.length === 0) && <p className="muted">No reviews yet.</p>}
      </div>
    </div>
  );
};

const PropertiesPage = ({ userData, onAddWishlist, onAddCart, onSaveReview, onLogActivity }) => {
  const [loading, setLoading] = useState(true);
  const [properties, setProperties] = useState([]);
  const [search, setSearch] = useState(initialSearch);
  const [selectedProperty, setSelectedProperty] = useState(null);

  useEffect(() => {
    let mounted = true;

    const load = async () => {
      setLoading(true);
      const result = await fetchProperties();
      if (mounted) {
        setProperties(result);
        setLoading(false);
      }
    };

    load();
    return () => {
      mounted = false;
    };
  }, []);

  const locations = ['All', ...Array.from(new Set(properties.map((item) => item.location)))];

  const filteredProperties = properties.filter((item) => {
    const textMatch =
      search.text.trim() === '' ||
      `${item.title} ${item.description}`.toLowerCase().includes(search.text.toLowerCase());
    const locationMatch = search.location === 'All' || item.location === search.location;
    const bedroomMatch = search.bedrooms === 'All' || item.bedrooms === Number(search.bedrooms);
    const bathroomMatch = search.bathrooms === 'All' || item.bathrooms === Number(search.bathrooms);
    const priceMatch = search.maxPrice === '' || item.price <= Number(search.maxPrice);

    return textMatch && locationMatch && bedroomMatch && bathroomMatch && priceMatch;
  });

  const featured = properties.filter((item) => item.featured).slice(0, 3);

  const openDetails = (property) => {
    setSelectedProperty(property);
    onLogActivity('property_view', `Viewed property: ${property.title}`);
  };

  return (
    <div className="property-layout">
      <section className="card">
        <h2>Featured Properties</h2>
        <div className="card-grid">
          {featured.map((item) => (
            <article key={item.id} className="mini-card">
              <img src={item.images[0]} alt={item.title} />
              <div>
                <h4>{item.title}</h4>
                <p>{item.location}</p>
                <strong>Rs. {item.price}/month</strong>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="card">
        <h2>Search Properties</h2>
        <div className="search-grid">
          <input
            placeholder="Search by title or description"
            value={search.text}
            onChange={(event) => setSearch((prev) => ({ ...prev, text: event.target.value }))}
          />
          <select
            value={search.location}
            onChange={(event) => setSearch((prev) => ({ ...prev, location: event.target.value }))}
          >
            {locations.map((location) => (
              <option key={location}>{location}</option>
            ))}
          </select>
          <select
            value={search.bedrooms}
            onChange={(event) => setSearch((prev) => ({ ...prev, bedrooms: event.target.value }))}
          >
            <option>All</option>
            <option value="1">1 Bedroom</option>
            <option value="2">2 Bedrooms</option>
            <option value="3">3 Bedrooms</option>
          </select>
          <select
            value={search.bathrooms}
            onChange={(event) => setSearch((prev) => ({ ...prev, bathrooms: event.target.value }))}
          >
            <option>All</option>
            <option value="1">1 Bathroom</option>
            <option value="2">2 Bathrooms</option>
            <option value="3">3 Bathrooms</option>
          </select>
          <input
            type="number"
            placeholder="Max price"
            value={search.maxPrice}
            onChange={(event) => setSearch((prev) => ({ ...prev, maxPrice: event.target.value }))}
          />
        </div>
      </section>

      <section className="card">
        <h2>Property Listings</h2>
        {loading && <p>Loading properties...</p>}
        {!loading && filteredProperties.length === 0 && (
          <p className="muted">No properties match your filters.</p>
        )}

        <div className="card-grid">
          {filteredProperties.map((item) => (
            <article key={item.id} className="property-card">
              <img src={item.images[0]} alt={item.title} />
              <h4>{item.title}</h4>
              <p>
                {item.location} | {item.bedrooms}BHK | {item.bathrooms} Bath
              </p>
              <p>{item.description}</p>
              <strong>Rs. {item.price}/month</strong>
              <div className="button-row">
                <button onClick={() => openDetails(item)}>View Details</button>
                <button className="outline" onClick={() => onAddWishlist(item)}>
                  Wishlist
                </button>
                <button className="outline" onClick={() => onAddCart(item)}>
                  Add to Cart
                </button>
              </div>
            </article>
          ))}
        </div>
      </section>

      {selectedProperty && (
        <section className="card full-width">
          <PropertyDetails
            property={selectedProperty}
            onClose={() => setSelectedProperty(null)}
            onAddWishlist={onAddWishlist}
            onAddCart={onAddCart}
            reviews={userData.reviews[selectedProperty.id]}
            onSaveReview={onSaveReview}
          />
        </section>
      )}

      <section className="card">
        <h3>Wishlist</h3>
        <div className="mini-list">
          {userData.wishlist.map((item) => (
            <div key={item.id} className="mini-row">
              <span>{item.title}</span>
              <span>Rs. {item.price}</span>
            </div>
          ))}
          {userData.wishlist.length === 0 && <p className="muted">Wishlist is empty.</p>}
        </div>
      </section>
    </div>
  );
};

export default PropertiesPage;
