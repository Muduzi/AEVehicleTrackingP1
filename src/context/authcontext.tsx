import { useQueryClient } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { useRouter } from "expo-router";
import { createContext, useContext, useEffect, useState } from "react";
import { Alert } from "react-native";
import api from "../components/api";
import { persister } from "../utils/queryClient";
import { deleteItem, getItem, setItem } from "../utils/secureStorage";

type LoginForm = {
  username?: string;
  user_name?: string;
  password?: string;
  password1?: string;
  password2?: string;
};

type Permission = {
  permission?: string;
  id?: number;

  created_at?: string;
};

type User = {
  user_name?: string;
  email?: string;
  is_active?: boolean;
  id?: number;
  permission_group?: {
    group?: string;
    permissions?: Permission[];
    id?: 1;
    created_at?: string;
  };
  created_at?: string;
};

type CarDetails = {
  year_of_purchase?: string;
  registration_date?: string;
  registration_number?: string;
  document_control_number?: string;
  car_type?: string;
  car_category?: string;
  mileage_unit?: string;
  purchase_mileage?: number;
  current_mileage?: number;
  status?: boolean;
  service_interval?: number;
  project_id?: number;
  car: {
    brand_name?: string;
    model_name?: string;
    model_code?: string;
    year_of_make?: string;
    chassis_number?: string;
    engine_version?: string;
    engine_number?: string;
    engine_size?: number;
    transmission?: string;
    drive_system?: string;
    fuel_type?: string;
    seats?: number;
    color?: string;
    weight_unit?: string;
    carrying_capacity?: number;
    towing_capacity?: number;
    id?: number;
    created_at?: string;
  };
  id?: number;
  created_at?: number;
};

type DriverData = {
  user_id?: number;
  phone1?: string;
  phone2?: string;
  user: User;
  licence_duration: number;
  days_used: number;
  days_remaining: number;
  start_date: string;
  expiry_date: string;
  car_details?: CarDetails;

  created_at?: string;
};
const AuthContext = createContext<any>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const router = useRouter();
  const queryClient = useQueryClient();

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

  const login = async (formData: LoginForm) => {
    const username = formData.username ?? formData.user_name ?? "";
    const password =
      formData.password ?? formData.password1 ?? formData.password2 ?? "";

    if (!username || !password) {
      throw new Error("Username and password are required");
    }

    try {
      const form = new URLSearchParams();
      form.append("username", username);
      form.append("password", password);

      const tokenData = await api.post(`/auth/login`, form, {
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
      });

      const data = tokenData?.data ?? {};
      const accessToken = data.access_token;
      const refreshToken = data.refresh_token;

      if (accessToken && refreshToken) {
        await setItem("access", accessToken);
        await setItem("refresh", refreshToken);
        setIsAuthenticated(true);
        await getUser(username);
      } else {
        console.error("Login response missing access or refresh token", data);
        Alert.alert("Login failed", "The server did not return both tokens");
        throw new Error("Login response missing access or refresh token");
      }
    } catch (error) {
      console.error("Login error:", error);
      if (error instanceof AxiosError) {
        Alert.alert(`Login failed: ${error.message || error}`);
      }
      throw error;
    }
  };

  const isUserADriver = async (driver: DriverData | null) => {
    if (driver) {
      await queryClient.setQueryData(["driverData"], driver);
      router.replace("/(tabs)/(driverPortal)/driverProfile");
    }
  };

  const getUser = async (username: string) => {
    const UserResponse = await api.post<User>(
      `/users/user/${encodeURIComponent(username)}`,
    );

    queryClient.setQueryData(["loggedInUser"], UserResponse.data);
    try {
      const DriverResponse = await api.get<DriverData>(
        `/driver/${UserResponse.data?.id}`,
      );
      await isUserADriver(DriverResponse.data);
    } catch (error) {
      if (error instanceof AxiosError && error.response?.status === 404) {
        return;
      }
      throw error;
    }
  };

  const logout = async () => {
    await deleteItem("access");
    await deleteItem("refresh");
    await queryClient.clear();
    try {
      await persister.removeClient();
    } finally {
      setIsAuthenticated(false);
      router.replace("/auth/login");
    }
  };

  return (
    <AuthContext.Provider value={{ isAuthenticated, isLoading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
