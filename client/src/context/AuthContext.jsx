import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const AuthContext = createContext();

const API_URL = import.meta.env.VITE_API_URL;

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const [token, setToken] = useState(
    localStorage.getItem("nova_token")
  );

  const [loading, setLoading] = useState(true);

  // =====================================
  // GET CURRENT USER
  // =====================================

  const fetchCurrentUser = async () => {
    if (!token) {
      setLoading(false);
      return null;
    }

    try {
      const response = await fetch(
        `${API_URL}/auth/me`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        setUser(data.user);
        return data.user;
      } else {
        logout();
        return null;
      }
    } catch (error) {
      console.error(
        "Failed to fetch current user:",
        error
      );

      logout();
      return null;
    } finally {
      setLoading(false);
    }
  };

  // =====================================
  // REFRESH USER
  // =====================================

  const refreshUser = async () => {
    if (!token) return null;

    try {
      const response = await fetch(
        `${API_URL}/auth/me`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (data.success) {
        setUser(data.user);
        return data.user;
      }

      return null;
    } catch (error) {
      console.error(
        "Failed to refresh user:",
        error
      );

      return null;
    }
  };

  // =====================================
  // LOGIN
  // =====================================

  const login = async (email, password) => {
    const response = await fetch(
      `${API_URL}/auth/login`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          email,
          password,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Login failed"
      );
    }

    localStorage.setItem(
      "nova_token",
      data.token
    );

    setToken(data.token);
    setUser(data.user);

    return data;
  };

  // =====================================
  // SIGNUP
  // =====================================

  const signup = async (
    name,
    email,
    password
  ) => {
    const response = await fetch(
      `${API_URL}/auth/register`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          name,
          email,
          password,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(
        data.message || "Signup failed"
      );
    }

    localStorage.setItem(
      "nova_token",
      data.token
    );

    setToken(data.token);
    setUser(data.user);

    return data;
  };

  // =====================================
  // LOGOUT
  // =====================================

  const logout = () => {
    localStorage.removeItem("nova_token");

    setToken(null);
    setUser(null);
  };

  // =====================================
  // LOAD USER
  // =====================================

  useEffect(() => {
    fetchCurrentUser();
  }, [token]);

  // =====================================
  // PROVIDER
  // =====================================

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        signup,
        logout,
        refreshUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// =====================================
// CUSTOM HOOK
// =====================================

export const useAuth = () => {
  return useContext(AuthContext);
};