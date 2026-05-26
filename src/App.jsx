import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar"; // Adjust path if needed!
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import Profile from "./pages/Profile";
import EditPhoto from "./pages/EditPhoto";
import Cart from "./pages/Cart";
import CheckoutSuccess from "./pages/CheckoutSuccess";
import OrderDetails from "./pages/OrderDetails";
import ProductDetails from "./pages/ProductDetails";
import SearchResults from "./pages/SearchResults";
import EditProfile from "./pages/EditProfile";
import Wishlist from "./pages/Wishlist";
import AdminRoute from "./components/AdminRoute";
import Footer from "./components/Footer";
import NotFound from "./pages/NotFound";

function App() {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Navbar />

      {/* This Routes block determines which page component to show based on the URL */}
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Signup />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/profile/edit-photo" element={<EditPhoto />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/checkout-success" element={<CheckoutSuccess />} />
        <Route path="/orders/:id" element={<OrderDetails />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/search" element={<SearchResults />} />
        <Route path="/profile/edit" element={<EditProfile />} />
        <Route path="/wishlist" element={<Wishlist />} />
        {/* --- ADMIN ONLY ROUTES --- */}
        <Route element={<AdminRoute />}>
          {/* Any route placed inside here is strictly protected! */}
          <Route
            path="/admin"
            element={
              <div className="p-8 text-2xl font-bold dark:text-white">
                Admin Dashboard Coming Soon!
              </div>
            }
          />
          <Route path="/admin/products" element={<div>Manage Products</div>} />
          <Route path="/admin/users" element={<div>Manage Users</div>} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </div>
  );
}

export default App;
