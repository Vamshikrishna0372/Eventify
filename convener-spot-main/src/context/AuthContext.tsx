import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import axios from "axios";
import { User } from "@/types";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  register: (
    name: string,
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Backend base URL
const BASE_URL = "http://localhost:5000/api";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  /* ============================
     Restore login on refresh
     ============================ */
  useEffect(() => {
    const storedUser = localStorage.getItem("eventify_user");
    const token = localStorage.getItem("token");

    if (storedUser && token) {
      setUser(JSON.parse(storedUser));
    } else {
      setUser(null);
    }

    setIsLoading(false);
  }, []);

  /* ============================
     LOGIN
     ============================ */
  const login = async (email: string, password: string) => {
    try {
      setIsLoading(true);

      const res = await axios.post(`${BASE_URL}/auth/login`, {
        email,
        password,
      });

      // ✅ Save token & user
      localStorage.setItem("token", res.data.token);
      localStorage.setItem(
        "eventify_user",
        JSON.stringify(res.data.user)
      );

      setUser(res.data.user);

      return { success: true };
    } catch (err: any) {
      return {
        success: false,
        error: err.response?.data?.message || "Login failed",
      };
    } finally {
      setIsLoading(false);
    }
  };

  /* ============================
     REGISTER
     ============================ */
  const register = async (
    name: string,
    email: string,
    password: string
  ) => {
    try {
      setIsLoading(true);

      const res = await axios.post(`${BASE_URL}/auth/register`, {
        name,
        email,
        password,
      });

      // ✅ Save token & user
      localStorage.setItem("token", res.data.token);
      localStorage.setItem(
        "eventify_user",
        JSON.stringify(res.data.user)
      );

      setUser(res.data.user);

      return { success: true };
    } catch (err: any) {
      return {
        success: false,
        error: err.response?.data?.message || "Registration failed",
      };
    } finally {
      setIsLoading(false);
    }
  };

  /* ============================
     LOGOUT
     ============================ */
  const logout = () => {
    setUser(null);
    localStorage.removeItem("token");
    localStorage.removeItem("eventify_user");
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/* ============================
   Hook
   ============================ */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
}
