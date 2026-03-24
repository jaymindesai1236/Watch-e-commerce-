import { useState } from "react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../api/api";
import { resolveMediaUrl } from "../utils/media";
import BR1 from "../assets/BR1.png";

export default function CartPage() {
  const { cartItems, updateQty, removeFromCart, totals, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState('cart'); // cart, address, payment, success
  const [address, setAddress] = useState({
    street: "",
    city: "",
    state: "",
    zip: "",
    country: "India"
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const activeRole = String(user?.roleKey || user?.role || "").toLowerCase();
  const isCustomer = activeRole === "customer";

  const getCartImage = (item) =>
    resolveMediaUrl(item?.images?.[0] || item?.imageUrl || item?.image || "") || BR1;

  const validateAddress = () => {
    const requiredFields = ["street", "city", "state", "zip"];
    const missingField = requiredFields.find((field) => !String(address[field] || "").trim());
    return missingField ? `Please enter shipping ${missingField}.` : "";
  };

  const handleCheckout = () => {
    if (!user) {
      navigate("/login?redirect=/cart");
      return;
    }
    if (!isCustomer) {
      setError("Only customer accounts can place orders.");
      return;
    }
    setError("");
    setStep('address');
  };

  const submitOrder = async () => {
    const addressError = validateAddress();
    if (addressError) {
      setError(addressError);
      return;
    }

    if (!isCustomer) {
      setError("Only customer accounts can place orders.");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const orderData = {
        orderItems: cartItems.map(item => ({
          product: item._id,
          name: item.name,
          image: getCartImage(item),
          quantity: item.qty,
          price: item.price
        })),
        shippingAddress: address,
        paymentMethod: 'Credit Card'
      };

      await api.post('/orders', orderData);
      clearCart();
      setStep('success');
    } catch (err) {
      setError(err.response?.data?.message || "Order placement failed");
    } finally {
      setLoading(false);
    }
  };

  if (step === 'success') {
    return (
      <div className="page" style={{ textAlign: 'center', padding: '100px 0' }}>
        <div style={{ fontSize: '5rem', color: '#10b981', marginBottom: '20px' }}>✓</div>
        <h2 className="serif" style={{ fontSize: '2.5rem' }}>Order Placed Successfully!</h2>
        <p style={{ color: '#666', marginBottom: '30px' }}>Thank you for choosing ChronoElite. Your luxury timepiece is being prepared.</p>
        <button className="btn" onClick={() => navigate('/orders')}>Track Your Order</button>
      </div>
    );
  }

  return (
    <div className="page" style={{ paddingTop: '50px' }}>
      <div style={{ margin: "10px 0 22px" }}>
        <button
          type="button"
          className="btn alt"
          onClick={() => {
            if (window.history.length > 1) {
              navigate(-1);
            } else {
              navigate("/watches");
            }
          }}
          style={{ padding: "10px 18px" }}
        >
          ← Back
        </button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
        <h2 className="serif" style={{ fontSize: '2.5rem' }}>
          {step === 'cart' ? 'Your Shopping Bag' : step === 'address' ? 'Shipping Details' : 'Payment'}
        </h2>
        <div style={{ display: 'flex', gap: '10px' }}>
          <div style={{ width: '40px', height: '4px', background: step === 'cart' || step === 'address' || step === 'payment' ? '#1a1a1a' : '#ddd', borderRadius: '2px' }}></div>
          <div style={{ width: '40px', height: '4px', background: step === 'address' || step === 'payment' ? '#1a1a1a' : '#ddd', borderRadius: '2px' }}></div>
          <div style={{ width: '40px', height: '4px', background: step === 'payment' ? '#1a1a1a' : '#ddd', borderRadius: '2px' }}></div>
        </div>
      </div>

      {!cartItems.length && step === 'cart' ? (
        <div style={{ textAlign: 'center', padding: '60px', background: '#fff', borderRadius: '24px' }}>
          <p style={{ color: '#888', marginBottom: '20px' }}>Your bag is empty.</p>
          <button className="btn" onClick={() => navigate('/watches')}>Explore Collections</button>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '50px', alignItems: 'start' }}>
          <div>
            {step === 'cart' && (
              <div className="cart-list">
                {cartItems.map((item) => (
                  <div className="cart-item" key={item._id} style={{ background: '#fff', padding: '24px', borderRadius: '18px', marginBottom: '15px' }}>
                    <img
                      src={getCartImage(item)}
                      alt={item.name}
                      style={{ width: '80px', height: '80px', objectFit: 'contain' }}
                      onError={(event) => {
                        if (event.currentTarget.src !== BR1) {
                          event.currentTarget.src = BR1;
                        }
                      }}
                    />
                    <div style={{ flex: 1 }}>
                      <h4 style={{ margin: '0 0 5px' }}>{item.name}</h4>
                      <p style={{ color: '#888', fontSize: '0.9rem' }}>₹{item.price.toLocaleString()}</p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '15px' }}>
                      <input
                        type="number"
                        min="1"
                        value={item.qty}
                        onChange={(e) => updateQty(item._id, Math.max(1, Number(e.target.value) || 1))}
                        style={{ width: '60px', padding: '8px', border: '1px solid #eee', borderRadius: '8px', textAlign: 'center' }}
                      />
                      <button
                        type="button"
                        style={{ background: 'none', border: 'none', color: '#ff4d4f', cursor: 'pointer', fontSize: '1.2rem' }}
                        onClick={() => removeFromCart(item._id)}
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {step === 'address' && (
              <div style={{ background: '#fff', padding: '40px', borderRadius: '24px' }}>
                <div style={{ display: 'grid', gap: '20px' }}>
                  <div className="form-group">
                    <label className="form-label">Street Address</label>
                    <input type="text" value={address.street} onChange={(e) => setAddress({...address, street: e.target.value})} placeholder="123 Luxury Lane" />
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                    <div className="form-group">
                      <label className="form-label">City</label>
                      <input type="text" value={address.city} onChange={(e) => setAddress({...address, city: e.target.value})} placeholder="Mumbai" />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Postal Code</label>
                      <input type="text" value={address.zip} onChange={(e) => setAddress({...address, zip: e.target.value})} placeholder="400001" />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">State</label>
                    <input type="text" value={address.state} onChange={(e) => setAddress({...address, state: e.target.value})} placeholder="Maharashtra" />
                  </div>
                </div>
                <button
                  className="btn"
                  style={{ marginTop: '30px', width: '100%' }}
                  onClick={() => {
                    const addressError = validateAddress();
                    if (addressError) {
                      setError(addressError);
                      return;
                    }
                    setError("");
                    setStep('payment');
                  }}
                >
                  Proceed to Payment
                </button>
                {error && <p className="error" style={{ marginTop: '12px' }}>{error}</p>}
                <button className="btn alt" style={{ marginTop: '10px', width: '100%' }} onClick={() => setStep('cart')}>Back to Bag</button>
              </div>
            )}

            {step === 'payment' && (
              <div style={{ background: '#fff', padding: '40px', borderRadius: '24px' }}>
                <div style={{ padding: '20px', border: '2px solid #1a1a1a', borderRadius: '15px', marginBottom: '30px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div>
                    <strong style={{ display: 'block' }}>Credit / Debit Card</strong>
                    <span style={{ fontSize: '0.85rem', color: '#666' }}>Secure Payment via ChronoPay</span>
                  </div>
                  <div style={{ fontSize: '1.5rem' }}>💳</div>
                </div>
                <div style={{ display: 'grid', gap: '15px' }}>
                  <input type="text" placeholder="Card Number" style={{ padding: '15px' }} />
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
                    <input type="text" placeholder="MM / YY" style={{ padding: '15px' }} />
                    <input type="text" placeholder="CVC" style={{ padding: '15px' }} />
                  </div>
                </div>
                {error && <p className="error" style={{ marginTop: '15px' }}>{error}</p>}
                <button className="btn" style={{ marginTop: '30px', width: '100%' }} onClick={submitOrder} disabled={loading}>
                  {loading ? 'Processing...' : `Pay ₹${totals.amount.toLocaleString()}`}
                </button>
                <button className="btn alt" style={{ marginTop: '10px', width: '100%' }} onClick={() => setStep('address')}>Back to Address</button>
              </div>
            )}
          </div>

          <div style={{ background: '#f9f9f9', padding: '30px', borderRadius: '24px', position: 'sticky', top: '100px' }}>
            <h4 className="serif" style={{ fontSize: '1.4rem', marginBottom: '20px' }}>Order Summary</h4>
            <div style={{ display: 'grid', gap: '12px', fontSize: '0.95rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#666' }}>Subtotal ({totals.items} items)</span>
                <span>₹{totals.amount.toLocaleString()}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ color: '#666' }}>Shipping</span>
                <span style={{ color: '#10b981' }}>Free</span>
              </div>
              <div style={{ borderTop: '1px solid #eee', marginTop: '10px', paddingTop: '15px', display: 'flex', justifyContent: 'space-between', fontWeight: '700', fontSize: '1.2rem' }}>
                <span>Total</span>
                <span>₹{totals.amount.toLocaleString()}</span>
              </div>
            </div>
            
            {step === 'cart' && (
              <>
                <button className="btn" style={{ width: '100%', marginTop: '30px', padding: '16px' }} onClick={handleCheckout}>
                  Check out
                </button>
                {error && <p className="error" style={{ marginTop: '12px' }}>{error}</p>}
              </>
            )}

            <div style={{ marginTop: '20px', padding: '15px', background: '#fff', borderRadius: '12px', fontSize: '0.8rem', color: '#888', display: 'flex', gap: '10px' }}>
              <span>🛡️</span>
              <p style={{ margin: 0 }}>Authenticity Guaranteed. All timepieces are verified by our master watchmakers.</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
