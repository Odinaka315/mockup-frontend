import { useState, useEffect, useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import api from "../services/api";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
// Add faHeart to your existing imports!
import { faHeart } from "@fortawesome/free-solid-svg-icons";

const Profile = () => {
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  // NEW: State to hold the order history
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);

  // NEW: Fetch orders when the component loads
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await api.get("/orders/me");
        setOrders(response.data);
      } catch (error) {
        console.error("Failed to fetch orders", error);
      } finally {
        setLoadingOrders(false);
      }
    };

    if (user) {
      fetchOrders();
    }
  }, [user]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (!user) {
    return (
      <h2 className="text-center mt-10 text-gray-900 dark:text-white">
        Loading profile...
      </h2>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8 transition-colors duration-300">
      <div className="max-w-4xl mx-auto">
        {/* Profile Header */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-8 flex items-center gap-6 mb-8 border border-gray-200 dark:border-gray-700">
          <Link
            to="/profile/edit-photo"
            className="relative group cursor-pointer block rounded-full"
            title="Change Profile Photo"
          >
            {user?.profile_image_url ? (
              <img
                src={user.profile_image_url}
                alt="User Avatar"
                className="w-24 h-24 rounded-full object-cover border-4 border-blue-500 transition-opacity duration-300 group-hover:opacity-60"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-blue-500 text-white flex items-center justify-center text-4xl font-bold transition-opacity duration-300 group-hover:opacity-60">
                {user?.firstname?.charAt(0) || "U"}
              </div>
            )}

            {/* Hover overlay with a text hint */}
            <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <span className="text-white text-sm font-bold bg-black bg-opacity-50 px-2 py-1 rounded-md pointer-events-none">
                Edit
              </span>
            </div>
          </Link>

          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {user.firstname} {user.surname}
            </h1>
            <p className="text-gray-500 dark:text-gray-400">{user.email}</p>
          </div>

          <button
            onClick={handleLogout}
            className="ml-auto bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-6 rounded-lg transition-colors cursor-pointer"
          >
            Log Out
          </button>
        </div>

        {/* Dashboard Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Order History Panel */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 border-b dark:border-gray-700 pb-2">
              Order History
            </h2>
            {loadingOrders ? (
              <p className="text-center py-8 text-gray-500">
                Loading orders...
              </p>
            ) : orders.length === 0 ? (
              <div className="text-gray-500 dark:text-gray-400 flex flex-col items-center justify-center py-8">
                <p>No previous orders found.</p>
                <Link className="mt-4 text-blue-500 hover:underline" to="/">
                  Start Shopping
                </Link>
              </div>
            ) : (
              <div className="space-y-4 mt-4 max-h-64 overflow-y-auto pr-2">
                {/* Replace the div wrapper with a React Router Link pointing to /orders/:id */}
                {orders.map((order) => (
                  <Link
                    to={`/orders/${order.id}`}
                    key={order.id}
                    className="block bg-gray-50 dark:bg-gray-700 p-4 rounded-lg border border-gray-200 dark:border-gray-600 hover:border-blue-500 dark:hover:border-blue-400 transition-colors group cursor-pointer"
                  >
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          Order #{order.id}
                        </p>
                        <p className="text-sm text-gray-500 dark:text-gray-300">
                          {new Date(order.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-blue-600 dark:text-blue-400">
                          ${order.total_price.toFixed(2)}
                        </p>
                        <span className="text-xs px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 rounded-full font-semibold">
                          {order.status}
                        </span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Account Settings Panel */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 border border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 border-b dark:border-gray-700 pb-2">
              Account Details
            </h2>
            <ul className="space-y-3 text-gray-700 dark:text-gray-300">
              <li>
                <strong>Role:</strong> {user.is_admin ? "Admin" : "Customer"}
              </li>
              <li>
                <strong>Member Since:</strong>{" "}
                {new Date(user.created_at).toLocaleDateString()}
              </li>
              <li>
                <Link
                  to="/profile/edit"
                  className="inline-flex items-center justify-center w-full mt-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors shadow-sm"
                >
                  Edit Profile
                </Link>
              </li>
              <li>
                <div className="flex flex-col gap-3 mt-4">
                  <Link
                    to="/wishlist"
                    className="inline-flex items-center justify-center w-full bg-red-50 hover:bg-red-100 dark:bg-red-900/20 dark:hover:bg-red-900/40 text-red-600 dark:text-red-400 font-semibold py-2 px-4 rounded-lg transition-colors shadow-sm border border-red-200 dark:border-red-800"
                  >
                    <FontAwesomeIcon icon={faHeart} className="mr-2" />
                    View My Wishlist
                  </Link>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
