import { createContext, useContext, useState, useEffect } from "react";
import { authAPI } from "../services/api";
import {
  getToken,
  setToken,
  removeToken,
  getUser,
  setUser,
  removeUser,
} from "../utils/storage";

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUserState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [showCookieConsent, setShowCookieConsent] = useState(false);

  // Check cookie consent status from user object
  const checkCookieConsent = (userData) => {
    // If user.cookies is null, show modal
    return userData?.cookies !== null && userData?.cookies !== undefined;
  };

  useEffect(() => {
    const initAuth = async () => {
      try {
        const token = await getToken();
        const savedUser = await getUser();

        if (token && savedUser) {
          try {
            // Add timeout to prevent hanging
            const timeoutPromise = new Promise((_, reject) =>
              setTimeout(() => reject(new Error('Request timeout')), 5000)
            );
            
            const response = await Promise.race([
              authAPI.getMe(),
              timeoutPromise
            ]);
            
            const userData = response.data;

            // Ensure devices array exists
            if (!userData.devices) {
              userData.devices = [];
            }

            setUserState(userData);
            await setUser(userData);
            setIsAuthenticated(true);

            // Check if user has given cookie consent (cookies field is null)
            if (!checkCookieConsent(userData)) {
              setShowCookieConsent(true);
            }
          } catch (error) {
            console.error("Auth initialization error:", error);
            // Clear invalid token/user data
            await removeToken();
            await removeUser();
            setIsAuthenticated(false);
            setUserState(null);
          }
        } else {
          setIsAuthenticated(false);
          setUserState(null);
        }
      } catch (error) {
        console.error("Error initializing auth:", error);
        setIsAuthenticated(false);
        setUserState(null);
      } finally {
        setLoading(false);
      }
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    try {
      const response = await authAPI.login({
        email,
        password,
      });
      const { token } = response.data;

      await setToken(token);

      // Fetch updated user data with devices and cookies from /me endpoint
      try {
        const meResponse = await authAPI.getMe();
        const userData = meResponse.data;

        // Ensure devices array exists
        if (!userData.devices) {
          userData.devices = [];
        }

        await setUser(userData);
        setUserState(userData);
        setIsAuthenticated(true);

        // Check if user has given cookie consent (cookies field is null)
        if (!checkCookieConsent(userData)) {
          setShowCookieConsent(true);
        }
      } catch (meError) {
        console.error("Error fetching user data after login:", meError);
        // Fallback to user data from login response if /me fails
        const { user } = response.data;
        if (!user.devices) {
          user.devices = [];
        }
        await setUser(user);
        setUserState(user);
        setIsAuthenticated(true);

        if (!checkCookieConsent(user)) {
          setShowCookieConsent(true);
        }
      }

      return { success: true };
    } catch (error) {
      console.error("Login error:", error);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        (error.code === "ERR_NETWORK"
          ? "Cannot connect to server. Make sure backend is running."
          : "Login failed");
      return {
        success: false,
        error: errorMessage,
      };
    }
  };

  const register = async (userData) => {
    try {
      const response = await authAPI.register({
        ...userData,
      });
      const { token } = response.data;

      await setToken(token);

      // Fetch updated user data with devices and cookies from /me endpoint
      try {
        const meResponse = await authAPI.getMe();
        const userDataFromMe = meResponse.data;

        // Ensure devices array exists
        if (!userDataFromMe.devices) {
          userDataFromMe.devices = [];
        }

        await setUser(userDataFromMe);
        setUserState(userDataFromMe);
        setIsAuthenticated(true);

        // Check if user has given cookie consent (cookies field is null)
        if (!checkCookieConsent(userDataFromMe)) {
          setShowCookieConsent(true);
        }
      } catch (meError) {
        console.error("Error fetching user data after registration:", meError);
        // Fallback to user data from register response if /me fails
        const { user } = response.data;
        if (!user.devices) {
          user.devices = [];
        }
        await setUser(user);
        setUserState(user);
        setIsAuthenticated(true);

        if (!checkCookieConsent(user)) {
          setShowCookieConsent(true);
        }
      }

      return { success: true };
    } catch (error) {
      console.error("Registration error:", error);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        (error.code === "ERR_NETWORK"
          ? "Cannot connect to server. Make sure backend is running."
          : "Registration failed");
      return {
        success: false,
        error: errorMessage,
      };
    }
  };

  const loginWithGoogle = async (googleToken) => {
    try {
      const response = await authAPI.loginWithGoogle({
        token: googleToken,
      });
      const { token } = response.data;

      await setToken(token);

      // Fetch updated user data with devices and cookies from /me endpoint
      try {
        const meResponse = await authAPI.getMe();
        const userData = meResponse.data;

        // Ensure devices array exists
        if (!userData.devices) {
          userData.devices = [];
        }

        await setUser(userData);
        setUserState(userData);
        setIsAuthenticated(true);

        // Check if user has given cookie consent (cookies field is null)
        if (!checkCookieConsent(userData)) {
          setShowCookieConsent(true);
        }

        return { success: true, user: userData };
      } catch (meError) {
        console.error("Error fetching user data after Google login:", meError);
        // Fallback to user data from Google login response if /me fails
        const { user } = response.data;
        if (!user.devices) {
          user.devices = [];
        }
        await setUser(user);
        setUserState(user);
        setIsAuthenticated(true);

        if (!checkCookieConsent(user)) {
          setShowCookieConsent(true);
        }

        return { success: true, user };
      }
    } catch (error) {
      console.error("Google login error:", error);
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        (error.code === "ERR_NETWORK"
          ? "Cannot connect to server. Make sure backend is running."
          : "Google login failed");
      return {
        success: false,
        error: errorMessage,
      };
    }
  };

  const logout = async () => {
    await removeToken();
    await removeUser();
    setUserState(null);
    setIsAuthenticated(false);
  };

  const updateUser = async (userData) => {
    setUserState(userData);
    await setUser(userData);
  };

  const handleCookieConsent = async (consent) => {
    try {
      // Send consent to backend
      await authAPI.updateCookieConsent({
        consent,
      });

      // Fetch updated user data with devices and cookies from /me endpoint
      try {
        const meResponse = await authAPI.getMe();
        const userData = meResponse.data;

        // Ensure devices array exists
        if (!userData.devices) {
          userData.devices = [];
        }

        setUserState(userData);
        await setUser(userData);
      } catch (meError) {
        console.error(
          "Error fetching user data after cookie consent:",
          meError
        );
        // Fallback: update user object with new cookies value
        const updatedUser = { ...user, cookies: consent };
        setUserState(updatedUser);
        await setUser(updatedUser);
      }

      // Hide the modal
      setShowCookieConsent(false);
    } catch (error) {
      console.error("Error updating cookie consent:", error);
      // Still update user object and hide modal even if backend call fails
      const updatedUser = { ...user, cookies: consent };
      setUserState(updatedUser);
      await setUser(updatedUser);
      setShowCookieConsent(false);
    }
  };

  const value = {
    user,
    loading,
    isAuthenticated,
    login,
    register,
    loginWithGoogle,
    logout,
    setUser: updateUser,
    showCookieConsent,
    handleCookieConsent,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

