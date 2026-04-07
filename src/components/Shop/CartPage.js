import React, { useMemo, useState } from 'react';

const CartPage = ({ cart, onRemoveItem, onCheckout, orders }) => {
  const [form, setForm] = useState({
    fullName: '',
    address: '',
    city: '',
    postalCode: '',
    cardNumber: '',
    upi: ''
  });
  const [confirmedOrder, setConfirmedOrder] = useState(null);

  const total = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const submitCheckout = (event) => {
    event.preventDefault();
    if (!form.fullName || !form.address || !form.city || !form.postalCode) {
      alert('Please fill all shipping fields.');
      return;
    }
    if (!form.cardNumber && !form.upi) {
      alert('Add either card number or UPI ID for mock payment.');
      return;
    }

    const order = {
      id: Date.now(),
      items: cart,
      total,
      shipping: {
        fullName: form.fullName,
        address: form.address,
        city: form.city,
        postalCode: form.postalCode
      },
      paymentMode: form.cardNumber ? 'Card' : 'UPI',
      createdAt: new Date().toISOString()
    };

    onCheckout(order);
    setConfirmedOrder(order);
    setForm({
      fullName: '',
      address: '',
      city: '',
      postalCode: '',
      cardNumber: '',
      upi: ''
    });
  };

  return (
    <div className="cart-layout">
      <section className="card">
        <h2>Shopping Cart</h2>
        {cart.length === 0 && <p className="muted">Cart is empty.</p>}
        {cart.map((item) => (
          <div key={item.id} className="cart-item">
            <img src={item.image} alt={item.title} />
            <div>
              <h4>{item.title}</h4>
              <p>
                Rs. {item.price} x {item.quantity}
              </p>
              <strong>Subtotal: Rs. {item.price * item.quantity}</strong>
            </div>
            <button className="outline" onClick={() => onRemoveItem(item.id)}>
              Remove
            </button>
          </div>
        ))}
        <p className="cart-total">Total: Rs. {total}</p>
      </section>

      <section className="card">
        <h2>Checkout</h2>
        <form className="form-grid" onSubmit={submitCheckout}>
          <label>
            Full Name
            <input
              value={form.fullName}
              onChange={(event) => setForm((prev) => ({ ...prev, fullName: event.target.value }))}
            />
          </label>
          <label>
            Address
            <input
              value={form.address}
              onChange={(event) => setForm((prev) => ({ ...prev, address: event.target.value }))}
            />
          </label>
          <label>
            City
            <input
              value={form.city}
              onChange={(event) => setForm((prev) => ({ ...prev, city: event.target.value }))}
            />
          </label>
          <label>
            Postal Code
            <input
              value={form.postalCode}
              onChange={(event) => setForm((prev) => ({ ...prev, postalCode: event.target.value }))}
            />
          </label>

          <label>
            Card Number (mock)
            <input
              value={form.cardNumber}
              onChange={(event) => setForm((prev) => ({ ...prev, cardNumber: event.target.value }))}
              placeholder="Optional"
            />
          </label>
          <label>
            UPI ID (mock)
            <input
              value={form.upi}
              onChange={(event) => setForm((prev) => ({ ...prev, upi: event.target.value }))}
              placeholder="Optional"
            />
          </label>

          <button type="submit" disabled={cart.length === 0}>
            Place Order
          </button>
        </form>

        {confirmedOrder && (
          <div className="confirmation-box">
            <h4>Order Confirmation</h4>
            <p>Order ID: {confirmedOrder.id}</p>
            <p>Total Paid: Rs. {confirmedOrder.total}</p>
            <p>Payment: {confirmedOrder.paymentMode}</p>
          </div>
        )}
      </section>

      <section className="card full-width">
        <h2>Order History</h2>
        {orders.length === 0 && <p className="muted">No orders yet.</p>}
        {orders.map((order) => (
          <div key={order.id} className="mini-row">
            <span>
              {new Date(order.createdAt).toLocaleDateString()} | {order.items.length} item(s)
            </span>
            <strong>Rs. {order.total}</strong>
          </div>
        ))}
      </section>
    </div>
  );
};

export default CartPage;
