import { useEffect, useState } from "react";
import api from "../api/api";
import { Link } from "react-router-dom";
import { resolveMediaUrl } from "../utils/media";
import BR1 from "../assets/BR1.png";

export default function ProfilePage() {
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const profileRes = await api.get("/auth/profile");
        setProfile(profileRes.data);
        
        const ordersRes = await api.get("/orders/my");
        setOrders(ordersRes.data);
      } catch (err) {
        console.error("Failed to fetch profile/orders", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) return <div className="page page-loading">Loading your profile...</div>;

  return (
    <div className="page" style={{ paddingTop: '50px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '40px', alignItems: 'start' }}>
        {/* Profile Sidebar */}
        <div style={{ background: '#fff', padding: '40px', borderRadius: '24px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
          <div style={{ 
            width: '80px', 
            height: '80px', 
            borderRadius: '50%', 
            background: 'linear-gradient(135deg, #d4af37, #f9f295, #b8860b)', 
            display: 'grid', 
            placeItems: 'center',
            color: '#fff',
            fontSize: '2rem',
            margin: '0 auto 20px'
          }}>
            {profile?.name[0].toUpperCase()}
          </div>
          <h3 className="serif" style={{ textAlign: 'center', fontSize: '1.5rem', marginBottom: '5px' }}>{profile?.name}</h3>
          <p style={{ textAlign: 'center', color: '#888', marginBottom: '30px', fontSize: '0.9rem' }}>{profile?.email}</p>
          
          <div style={{ borderTop: '1px solid #eee', paddingTop: '20px' }}>
            <div style={{ marginBottom: '15px' }}>
              <span style={{ fontSize: '0.8rem', color: '#888', display: 'block' }}>Member Since</span>
              <span style={{ fontSize: '0.95rem' }}>{new Date().getFullYear()}</span>
            </div>
            <div>
              <span style={{ fontSize: '0.8rem', color: '#888', display: 'block' }}>Account Type</span>
              <span style={{ fontSize: '0.95rem' }}>{profile?.role}</span>
            </div>
          </div>
        </div>

        {/* Orders Section */}
        <div>
          <h2 className="serif" style={{ fontSize: '2.5rem', marginBottom: '30px' }}>Your Orders</h2>
          
          {!orders.length ? (
            <div style={{ padding: '60px', background: '#fff', borderRadius: '24px', textAlign: 'center' }}>
              <p style={{ color: '#888', marginBottom: '20px' }}>You haven't placed any orders yet.</p>
              <Link to="/watches" className="btn">Start Shopping</Link>
            </div>
          ) : (
            <div style={{ display: 'grid', gap: '20px' }}>
              {orders.map((order) => (
                <div key={order._id} style={{ background: '#fff', padding: '25px', borderRadius: '20px', boxShadow: '0 5px 20px rgba(0,0,0,0.03)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '20px', paddingBottom: '15px', borderBottom: '1px solid #f8f8f8' }}>
                    <div>
                      <span style={{ color: '#888', fontSize: '0.8rem' }}>Order ID: {order._id.slice(-8).toUpperCase()}</span>
                      <h4 style={{ margin: '5px 0 0' }}>Placed on {new Date(order.createdAt).toLocaleDateString()}</h4>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ 
                        padding: '6px 12px', 
                        borderRadius: '15px', 
                        fontSize: '0.8rem', 
                        fontWeight: '600',
                        background: order.status === 'Delivered' ? '#e6fffa' : '#fff9e6',
                        color: order.status === 'Delivered' ? '#0694a2' : '#b45309'
                      }}>
                        {order.status}
                      </span>
                      <div style={{ marginTop: '8px', fontWeight: '700' }}>₹{order.totalAmount.toLocaleString()}</div>
                    </div>
                  </div>
                  
                  <div style={{ display: 'flex', gap: '15px', overflowX: 'auto', paddingBottom: '10px' }}>
                    {order.products.map((item, idx) => (
                      <div key={idx} style={{ flex: '0 0 auto', width: '60px', height: '60px', borderRadius: '10px', background: '#f9f9f9', padding: '5px' }}>
                        <img 
                          src={resolveMediaUrl(item.image) || BR1}
                          alt={item.name} 
                          style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                          onError={(event) => {
                            if (event.currentTarget.src !== BR1) {
                              event.currentTarget.src = BR1;
                            }
                          }}
                        />
                      </div>
                    ))}
                  </div>
                  
                  <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end' }}>
                    <Link to={`/customer/orders?id=${order._id}`} className="btn alt" style={{ padding: '8px 20px', fontSize: '0.85rem' }}>Track Status</Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
