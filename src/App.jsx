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
import AdminProducts from "./pages/admin/AdminProducts";
import AdminProductAdd from "./pages/admin/AdminProductsAdd";
import AdminProductEdit from "./pages/admin/AdminProductEdit";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminDashboard from "./pages/admin/AdminDashboard";
import Checkout from "./pages/Checkout";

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
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/checkout-success" element={<CheckoutSuccess />} />
        <Route path="/orders/:id" element={<OrderDetails />} />
        <Route path="/product/:id" element={<ProductDetails />} />
        <Route path="/search" element={<SearchResults />} />
        <Route path="/profile/edit" element={<EditProfile />} />
        <Route path="/wishlist" element={<Wishlist />} />
        {/* --- ADMIN ONLY ROUTES --- */}
        <Route element={<AdminRoute />}>
          {/* Any route placed inside here is strictly protected! */}
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/admin/orders" element={<AdminOrders />} />
          <Route path="/admin/products" element={<AdminProducts />} />
          <Route path="/admin/products/new" element={<AdminProductAdd />} />
          <Route
            path="/admin/products/edit/:id"
            element={<AdminProductEdit />}
          />
          <Route path="/admin/users" element={<AdminUsers />} />
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
      <Footer />
    </div>
  );
}

export default App;
