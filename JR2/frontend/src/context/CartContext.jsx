import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { useAuth } from "./AuthContext";

const CartContext = createContext();

export function CartProvider({ children }) {
  const { user } = useAuth();
  const storageKey = user?._id ? `cartItems:${user._id}` : "cartItems:guest";
  const [cartItems, setCartItems] = useState([]);

  useEffect(() => {
    if (!user) {
      setCartItems([]);
      localStorage.removeItem("cartItems:guest");
      return;
    }

    const savedItems = localStorage.getItem(storageKey);
    setCartItems(savedItems ? JSON.parse(savedItems) : []);
  }, [storageKey, user]);

  const syncCart = (items) => {
    setCartItems(items);
    localStorage.setItem(storageKey, JSON.stringify(items));
  };

  const addToCart = (product, qty = 1) => {
    const existingItem = cartItems.find((item) => item._id === product._id);

    if (existingItem) {
      syncCart(
        cartItems.map((item) =>
          item._id === product._id ? { ...item, qty: item.qty + qty } : item
        )
      );
      return;
    }

    syncCart([...cartItems, { ...product, qty }]);
  };

  const updateQty = (_id, qty) => {
    syncCart(
      cartItems.map((item) => (item._id === _id ? { ...item, qty } : item))
    );
  };

  const removeFromCart = (_id) => {
    syncCart(cartItems.filter((item) => item._id !== _id));
  };

  const totals = useMemo(() => {
    const items = cartItems.reduce((sum, item) => sum + item.qty, 0);
    const amount = cartItems.reduce(
      (sum, item) => sum + item.price * item.qty,
      0
    );

    return { items, amount };
  }, [cartItems]);
  const clearCart = () => {
    syncCart([]);
    localStorage.removeItem(storageKey);
  };

  return (
    <CartContext.Provider
      value={{ cartItems, addToCart, updateQty, removeFromCart, totals, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
