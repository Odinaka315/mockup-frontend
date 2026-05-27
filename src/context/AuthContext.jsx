import { createContext, useState, useEffect } from "react";
import api from "../services/api";

// 1. Create the Context
export const AuthContext = createContext();

// 2. Create the Provider Component
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem("token") || null);
  const [loading, setLoading] = useState(true);

  // 3. Automatically check if the user is logged in when the app loads
  // 5. Logout Function
  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    delete api.defaults.headers.common["Authorization"]; // Strip the token from Axios
  };

  useEffect(() => {
    const fetchCurrentUser = async () => {
      if (token) {
        try {
          // Attach the token to Axios so the backend knows who is asking
          api.defaults.headers.common["Authorization"] = `Bearer ${token}`;

          // Fetch the user's profile data
          const response = await api.get("/users/me");
          setUser(response.data);
        } catch (error) {
          console.error("Session expired or invalid token:", error);
          logout(); // If the token is fake or expired, kick them out!
        }
      }
      setLoading(false);
    };

    fetchCurrentUser();
  }, [token]);

  // 4. Login Function
  const login = (newToken, initialUserData = null) => {
    localStorage.setItem("token", newToken);

    // Attach the header right away so immediate requests are authorized
    api.defaults.headers.common["Authorization"] = `Bearer ${newToken}`;

    // If we already have the user data from the login form, save it to state instantly!
    if (initialUserData) {
      setUser(initialUserData);
    }

    setToken(newToken);
    // The useEffect will still trigger and double-check the profile,
    // but the state is already safely primed!
  };

  return (
    <AuthContext.Provider
      value={{ user, token, login, logout, isAuthenticated: !!token }}
    >
      {/* Do not render the app until we know if they are logged in or not */}
      {!loading && children}
    </AuthContext.Provider>
  );
};
