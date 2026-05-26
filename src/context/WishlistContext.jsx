import { createContext, useState, useEffect, useContext } from "react";
import api from "../services/api";
import { AuthContext } from "./AuthContext";

export const WishlistContext = createContext();

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState([]);
  const { isAuthenticated } = useContext(AuthContext);

  // Fetch the wishlist when the user logs in or the app loads
  const fetchWishlist = async () => {
    if (!isAuthenticated) {
      setWishlist([]);
      return;
    }
    try {
      const response = await api.get("/wishlist/");
      setWishlist(response.data);
    } catch (error) {
      console.error("Error fetching wishlist:", error);
    }
  };

  useEffect(() => {
    fetchWishlist();
  }, [isAuthenticated]);

  // Helper function to check if a product is already wishlisted
  const isInWishlist = (productId) => {
    return wishlist.some((item) => item.product_id === productId);
  };

  // Toggle wishlist status
  const toggleWishlist = async (product) => {
    if (!isAuthenticated) {
      throw new Error("Please log in to save items.");
    }

    const isSaved = isInWishlist(product.id);

    try {
      if (isSaved) {
        // Optimistic UI update: Remove it locally right away
        setWishlist(wishlist.filter((item) => item.product_id !== product.id));
        await api.delete(`/wishlist/${product.id}`);
      } else {
        // Optimistic UI update: Add it locally right away
        const newItem = { product_id: product.id, product: product };
        setWishlist([...wishlist, newItem]);
        await api.post(`/wishlist/${product.id}`);
      }
    } catch (error) {
      // If the API fails, fetch the true state from the server to fix the UI
      fetchWishlist();
      throw error;
    }
  };

  return (
    <WishlistContext.Provider
      value={{ wishlist, fetchWishlist, toggleWishlist, isInWishlist }}
    >
      {children}
    </WishlistContext.Provider>
  );
};
