import React from 'react';

const Cart = () => {
    const cartItems = [
        { id: 1, name: 'Classic Gold Watch', price: '$250', quantity: 1, img: 'https://images.unsplash.com/photo-1542496658-e33a6d0d50f6?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60' },
        { id: 2, name: 'Modern Silver Watch', price: '$180', quantity: 1, img: 'https://images.unsplash.com/photo-1524592091214-8c97afdfce99?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60' },
    ];

    const styles = {
        container: { padding: '40px', maxWidth: '900px', margin: 'auto', backgroundColor: '#fff', borderRadius: '15px', boxShadow: '0 8px 30px rgba(0,0,0,0.05)', marginTop: '50px' },
        item: { display: 'flex', alignItems: 'center', padding: '20px 0', borderBottom: '1px solid #efefef' },
        itemImg: { width: '100px', height: '100px', borderRadius: '10px', marginRight: '20px' },
        itemDetails: { flex: 1 },
        itemName: { fontSize: '1.2rem', fontWeight: '600' },
        itemPrice: { color: '#666', marginTop: '5px' },
        actions: { display: 'flex', gap: '10px', alignItems: 'center' },
        removeBtn: { backgroundColor: '#ff4d4d', color: '#fff', border: 'none', padding: '10px 15px', borderRadius: '5px', cursor: 'pointer' },
        summary: { marginTop: '30px', padding: '20px', backgroundColor: '#f9f9f9', borderRadius: '10px' },
        total: { fontSize: '1.5rem', fontWeight: 'bold', display: 'flex', justifyContent: 'space-between' },
        checkoutBtn: { marginTop: '20px', width: '100%', padding: '15px', backgroundColor: '#1a1a1a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '1.1rem', fontWeight: 'bold', cursor: 'pointer' }
    };

    return (
        <div style={styles.container}>
            <h1>Your Shopping Cart</h1>
            {cartItems.map(item => (
                <div key={item.id} style={styles.item}>
                    <img src={item.img} alt={item.name} style={styles.itemImg} />
                    <div style={styles.itemDetails}>
                        <div style={styles.itemName}>{item.name}</div>
                        <div style={styles.itemPrice}>{item.price} - Qty: {item.quantity}</div>
                    </div>
                    <div style={styles.actions}>
                        <button style={styles.removeBtn}>Remove</button>
                    </div>
                </div>
            ))}
            <div style={styles.summary}>
                <div style={styles.total}>
                    <span>Total:</span>
                    <span>$430</span>
                </div>
                <button style={styles.checkoutBtn}>Proceed to Checkout</button>
            </div>
        </div>
    );
};

export default Cart;
