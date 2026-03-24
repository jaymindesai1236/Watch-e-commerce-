import { useEffect, useState } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import HomePage from "./pages/HomePage";
import ProductPage from "./pages/ProductPage";
import CartPage from "./pages/CartPage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import ProfilePage from "./pages/ProfilePage";
import ContactPage from "./pages/ContactPage";
import WatchesPage from "./pages/WatchesPage";
import BrandCollectionPage from "./pages/BrandCollectionPage";
import WatchSymbol from "./components/WatchSymbol";

// Customer Panel
import CustomerDashboard from "./components/CustomerPanel/Dashboard";
import CustomerOrderTracking from "./components/CustomerPanel/OrderTracking";

// Seller Panel
import SellerDashboard from "./components/SellerPanel/Dashboard";
import SellerAddProduct from "./components/SellerPanel/AddProduct";
import SellerOrderManagement from "./components/SellerPanel/OrderManagement";

// Admin Panel
import AdminDashboard from "./components/AdminPanel/Dashboard";
import AdminUserManagement from "./components/AdminPanel/UserManagement";
import AdminSellerApproval from "./components/AdminPanel/SellerApproval";

export default function App() {
  const location = useLocation();
  const [showIntro, setShowIntro] = useState(true);
  const [introLeaving, setIntroLeaving] = useState(false);
  const isBrandPage = location.pathname.startsWith("/brands/");
  const isOrdersPage = location.pathname.startsWith("/orders");
  const isPanelRoute =
    location.pathname.startsWith("/admin/") ||
    location.pathname.startsWith("/seller/") ||
    location.pathname.startsWith("/customer/");
  const hideNavbar = isBrandPage || isOrdersPage || isPanelRoute;
  const hideFooter = isPanelRoute;

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const leaveDelay = prefersReducedMotion ? 900 : 3800;
    const removeDelay = prefersReducedMotion ? 1400 : 4800;

    document.body.classList.add("app-intro-active");

    const leaveTimer = setTimeout(() => {
      setIntroLeaving(true);
    }, leaveDelay);

    const removeTimer = setTimeout(() => {
      setShowIntro(false);
      document.body.classList.remove("app-intro-active");
    }, removeDelay);

    return () => {
      clearTimeout(leaveTimer);
      clearTimeout(removeTimer);
      document.body.classList.remove("app-intro-active");
    };
  }, []);

  return (
    <>
      {showIntro && (
        <div className={`app-intro${introLeaving ? " is-leaving" : ""}`}>
          <div className="app-intro-panel">
            <span className="app-intro-kicker">Welcome To</span>
            <div className="app-intro-brand nav-brand">
              <span className="nav-brand-mark">
                <WatchSymbol />
              </span>
              <span>
                JR<sup>2</sup>
              </span>
            </div>
            <div className="app-intro-line" />
            <h1>Timeless Precision. Modern Presence.</h1>
            <p>
              Step into a curated world of luxury watches, crafted to make the
              first impression feel as refined as the collection itself.
            </p>
          </div>
        </div>
      )}
      {!hideNavbar && <Navbar />}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/watches" element={<WatchesPage />} />
        <Route path="/brands/:brandName" element={<BrandCollectionPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/product/:id" element={<ProductPage />} />
        <Route
          path="/cart"
          element={
            <ProtectedRoute>
              <CartPage />
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/orders"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute>
              <ProfilePage />
            </ProtectedRoute>
          }
        />

        {/* Customer Panel */}
        <Route path="/customer/dashboard" element={<ProtectedRoute role="customer"><CustomerDashboard /></ProtectedRoute>} />
        <Route path="/customer/cart" element={<ProtectedRoute role="customer"><CartPage /></ProtectedRoute>} />
        <Route path="/customer/orders" element={<ProtectedRoute role="customer"><CustomerOrderTracking /></ProtectedRoute>} />

        {/* Seller Panel */}
        <Route path="/seller/dashboard" element={<ProtectedRoute role="seller"><SellerDashboard /></ProtectedRoute>} />
        <Route path="/seller/add-product" element={<ProtectedRoute role="seller"><SellerAddProduct /></ProtectedRoute>} />
        <Route path="/seller/orders" element={<ProtectedRoute role="seller"><SellerOrderManagement /></ProtectedRoute>} />

        {/* Admin Panel */}
        <Route path="/admin/dashboard" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/users" element={<ProtectedRoute role="admin"><AdminUserManagement /></ProtectedRoute>} />
        <Route path="/admin/sellers" element={<ProtectedRoute role="admin"><AdminSellerApproval /></ProtectedRoute>} />
      </Routes>
      {!hideFooter && <Footer />}
    </>
  );
}
