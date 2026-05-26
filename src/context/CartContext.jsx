import { createContext, useState, useEffect, useContext } from "react";
import api from "../services/api";
import { AuthContext } from "./AuthContext";

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const { user } = useContext(AuthContext);
  const [cartItemCount, setCartItemCount] = useState(0);

  // Function to fetch the latest total_quantity from your backend
  const fetchCartCount = async () => {
    if (!user) {
      setCartItemCount(0);
      return;
    }
    try {
      const response = await api.get("/cart/");
      // Using the total_quantity field we built in your FastAPI cart.py!
      setCartItemCount(response.data.total_quantity || 0);
    } catch (error) {
      console.error("Failed to fetch cart count", error);
      setCartItemCount(0);
    }
  };

  // Automatically fetch the count when the user logs in or loads the page
  useEffect(() => {
    fetchCartCount();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  return (
    <CartContext.Provider
      value={{ cartItemCount, fetchCartCount, setCartItemCount }}
    >
      {children}
    </CartContext.Provider>
  );
};
