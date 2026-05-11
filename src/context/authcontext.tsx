import { AxiosError } from "axios";
import { useRouter } from "expo-router";
import { createContext, useContext, useEffect, useState } from "react";
import { Alert } from "react-native";
import api from "../components/api";
import { deleteItem, getItem, setItem } from "../utils/secureStorage";

const AuthContext = createContext<any>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const router = useRouter();

  useEffect(() => {
    async function checkAuth() {
      try {
        const token = await getItem("access");
        if (token) setIsAuthenticated(true);
      } catch (e) {
        alert(`authentication error ${e}`);
      } finally {
        setIsLoading(false);
      }
    }

    checkAuth();
  }, []);

  const login = async (formData: { username: string; password: string }) => {
    try {
      const form = new URLSearchParams();
      form.append("username", formData.username);
      form.append("password", formData.password);

      console.log("Attempting login with username:", form.toString());

      const tokenData = await api.post(`/auth/login`, form, {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });
      console.log(
        `token data ///////////////////////////////////// ${JSON.stringify(tokenData)}`,
      );
      if (tokenData?.data?.access_token) {
        await setItem("access", tokenData.data.access_token);
        await setItem("refresh", tokenData.data.refresh_token);

        console.log("Login successful");
        setIsAuthenticated(true);
      } else {
        console.error("Login response missing tokens", tokenData?.data);
        Alert.alert("Login failed", "No token received from server");
        throw new Error("No token received from server");
      }
    } catch (error) {
      console.error("Login error:", error);
      if (error instanceof AxiosError) {
        Alert.alert(`Login failed: ${error.message || error}`);
      }
      throw error;
    }
  };

  const logout = async () => {
    await deleteItem("access");
    setIsAuthenticated(false);
    router.replace("./login");
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
