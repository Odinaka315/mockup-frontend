import { useState, useEffect, useContext } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faShoppingCart,
  faUser,
  faSearch,
  faMoon,
  faSun,
  faBars, // Hamburger icon
  faTimes, // Close icon
} from "@fortawesome/free-solid-svg-icons";

import { AuthContext } from "../context/AuthContext";
import { CartContext } from "../context/CartContext";
import { Link, useNavigate } from "react-router-dom";
import api from "../services/api";

const Navbar = () => {
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");
  const [searchQuery, setSearchQuery] = useState("");

  // NEW: State for the mobile menu drawer and categories
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [categories, setCategories] = useState([]);

  const navigate = useNavigate();
  const { user, isAuthenticated } = useContext(AuthContext);
  const { cartItemCount } = useContext(CartContext);

  // NEW: Fetch categories so they can populate the mobile menu
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await api.get("/products/categories");
        setCategories(response.data);
      } catch (error) {
        console.error("Failed to load categories in navbar", error);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === "dark") {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
    localStorage.setItem("theme", theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery("");
    }
  };

  return (
    <div className="sticky top-0 z-100">
      <nav className="flex justify-between items-center px-4 md:px-8 py-4 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 transition-colors duration-300">
        {/* Logo & Mobile Hamburger Menu */}
        <div className="flex items-center gap-4">
          <button
            onClick={() => setIsMenuOpen(true)}
            className="md:hidden text-gray-600 dark:text-gray-300 hover:text-blue-500 transition-colors"
          >
            <FontAwesomeIcon icon={faBars} size="xl" />
          </button>

          <Link
            to={user?.is_admin ? "/admin" : "/"}
            className="text-2xl font-bold text-gray-900 dark:text-white no-underline"
          >
            StoreFront
          </Link>
        </div>
        {user?.is_admin ? (
          <p className="text-2xl font-bold text-gray-900 dark:text-white no-underline">
            Admin privileges
          </p>
        ) : (
          <form
            onSubmit={handleSearch}
            className="hidden sm:flex relative items-center w-full max-w-sm mx-4"
          >
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="w-full py-2 pl-10 pr-4 rounded-full border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors"
            />
            <button
              type="submit"
              className="absolute left-4 text-gray-400 hover:text-blue-500 transition-colors"
            >
              <FontAwesomeIcon icon={faSearch} />
            </button>
          </form>
        )}

        <div className="flex gap-4 md:gap-6 items-center">
          {/* THEME TOGGLE: Hidden on mobile (md:block) */}
          <button
            onClick={toggleTheme}
            className="hidden md:block relative group text-gray-600 dark:text-gray-300 hover:text-blue-500 dark:hover:text-blue-400 transition-colors cursor-pointer"
          >
            <FontAwesomeIcon
              icon={theme === "light" ? faMoon : faSun}
              size="lg"
            />
            <span className="absolute top-full mt-3 left-1/2 transform -translate-x-1/2 bg-gray-800 dark:bg-gray-700 text-white text-xs rounded px-2 py-1 invisible opacity-0 group-hover:visible group-hover:opacity-100 transition-all duration-200 whitespace-nowrap pointer-events-none z-[100]">
              {theme === "light" ? "Dark Mode" : "Light Mode"}
            </span>
          </button>

          {/* User Profile */}
          {isAuthenticated ? (
            <Link
              to="/profile"
              className="relative group flex items-center gap-2 text-gray-600 dark:text-gray-300 hover:text-blue-500 transition-colors"
            >
              {user?.profile_image_url ? (
                <img
                  src={user.profile_image_url}
                  alt="Profile"
                  className="w-8 h-8 rounded-full object-cover border-2 border-blue-500"
                />
              ) : (
                <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold">
                  {user?.first_name?.charAt(0)}
                </div>
              )}
            </Link>
          ) : (
            <Link
              to="/login"
              className="relative group text-gray-600 dark:text-gray-300 hover:text-blue-500 transition-colors "
            >
              <FontAwesomeIcon icon={faUser} size="lg" />
            </Link>
          )}

          {/* Cart */}
          <Link
            to="/cart"
            className={`relative group text-gray-600 dark:text-gray-300 hover:text-blue-500 transition-colors ${user?.is_admin ? "hidden" : "block"}`}
          >
            <FontAwesomeIcon icon={faShoppingCart} size="lg" />
            {cartItemCount > 0 && (
              <span className="absolute -top-2 -right-3 bg-red-500 text-white rounded-full px-1.5 py-0.5 text-xs font-bold">
                {cartItemCount}
              </span>
            )}
          </Link>
        </div>
      </nav>

      {/* ---------------- MOBILE MENU DRAWER ---------------- */}
      {isMenuOpen && (
        <div
          className="fixed inset-0 z-[100] bg-black/50 transition-opacity md:hidden"
          onClick={() => setIsMenuOpen(false)} // Closes if you click outside the drawer
        >
          <div
            className="fixed top-0 left-0 w-3/4 max-w-sm h-full bg-white dark:bg-gray-900 shadow-2xl flex flex-col overflow-hidden transform transition-transform"
            onClick={(e) => e.stopPropagation()} // Prevents clicks inside from closing the drawer
          >
            {/* Drawer Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-200 dark:border-gray-800">
              <span className="text-xl font-bold text-gray-900 dark:text-white">
                Menu
              </span>
              <button
                onClick={() => setIsMenuOpen(false)}
                className="text-gray-500 hover:text-red-500 transition-colors"
              >
                <FontAwesomeIcon icon={faTimes} size="xl" />
              </button>
            </div>

            {/* Drawer Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-8">
              {/* Mobile Theme Toggle */}
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white mb-4">
                  Appearance
                </h3>
                <button
                  onClick={toggleTheme}
                  className="w-full flex justify-between items-center bg-gray-100 dark:bg-gray-800 px-4 py-3 rounded-xl text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
                >
                  <span>{theme === "light" ? "Dark Mode" : "Light Mode"}</span>
                  <FontAwesomeIcon
                    icon={theme === "light" ? faMoon : faSun}
                    size="lg"
                  />
                </button>
              </div>

              {/* Mobile Categories */}
              <div>
                <h3 className="font-bold text-gray-900 dark:text-white mb-4">
                  Categories
                </h3>
                <ul className="space-y-2">
                  <li>
                    <button
                      onClick={() => {
                        setIsMenuOpen(false);
                        navigate("/");
                      }}
                      className="w-full text-left px-4 py-3 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/30 font-medium transition-colors"
                    >
                      All Products
                    </button>
                  </li>
                  {categories.map((cat) => (
                    <li key={cat}>
                      <button
                        onClick={() => {
                          setIsMenuOpen(false);
                          navigate(`/?category=${encodeURIComponent(cat)}`);
                        }}
                        className="w-full text-left px-4 py-3 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-900/30 capitalize font-medium transition-colors"
                      >
                        {cat}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Navbar;
