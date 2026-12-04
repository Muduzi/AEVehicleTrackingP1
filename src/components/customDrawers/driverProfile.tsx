import { Feather } from "@expo/vector-icons";
import { useQueryClient } from "@tanstack/react-query";
import { usePathname, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import api from "../api";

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
type CarDriver = {
  car_details_id?: number;
  driver_id?: number;
  driver: DriverData;
  mileage_unit?: string;
  mileage_first_used?: number;
  mileage_last_used?: number;
  cars_driven?: number;
  service_count?: number;
  service_cost?: number;
  created_at?: string;
};

const DriverProfileDrawerScreen = () => {
  const [searchItem, setSearchItem] = useState("");
  const [searchInputOnFocus, setSearchInputOnFocus] = useState(false);
  const [driverDetails, setDriverDetails] = useState<DriverData>();
  const [carDriverDetails, setCarDriverDetails] = useState<CarDriver | null>(
    null,
  );
  const pathName = usePathname();
  const router = useRouter();

  const queryClient = useQueryClient();
  const getDriverData = async () => {
    const loggedInUser = await queryClient.getQueryData<User | undefined>([
      "loggedInUser",
    ]);
    if (loggedInUser) {
      const response = await api.get(`/driver/${loggedInUser.id}`);
      setDriverDetails(response.data);
    }
  };

  useEffect(() => {
    getDriverData();
  }, []);

  const handleSearch = () => {
    console.log(`search key: ${searchItem}`);
  };

  const getCarDriverData = async (id: number) => {
    try {
      const response = await api.get(`/driver/by_driver/${id}/`);
      setCarDriverDetails(response.data);
      alert(
        `Car-driver data fetched successfully: ${JSON.stringify(response.data)}`,
      );
    } catch (error) {
      alert(`Error fetching car-driver data: ${error}`);
    }
  };

  const getDriverDetails = async (id: number) => {
    try {
      const response = await api.get(`/driver/by_user/${id}/`);
      setDriverDetails(response.data);
      alert(
        `Driver details fetched successfully: ${JSON.stringify(response.data)}`,
      );
    } catch (error) {
      alert(`"Error fetching driver details: ${error}`);
    }
  };

  useEffect(() => {
    getDriverDetails(Number(driverDetails?.user_id));
    getCarDriverData(Number(driverDetails?.user_id));
  }, [driverDetails?.user_id]);

  const CurrentPage = (page: string) => {
    if (pathName.includes(`${page}`)) {
      return styles.gotoButtonFocus;
    }
    return null;
  };

  const gotoDriverProfile = () => {
    router.push({
      pathname: "/(tabs)/(driverPortal)/driverProfile",
    });
  };

  const gotoDriversDailyInspection = () => {
    router.push({
      pathname: "/(tabs)/(driverPortal)/dailyInspection",
    });
  };

  const {
    drawerIconContainer,
    gotoButton,
    searchInputContainer,
    searchInput,
    focusedSearchInput,
    searchButton,
    backButton,
  } = styles;
  return (
    <View style={drawerIconContainer}>
      <TouchableOpacity
        style={backButton}
        onPress={() => {
          router.push("/drivers");
        }}
      >
        <Feather name="arrow-left" size={18} color="#2B3856" />
      </TouchableOpacity>
      <View style={searchInputContainer}>
        <TextInput
          value={searchItem}
          style={[searchInput, searchInputOnFocus ? focusedSearchInput : null]}
          onChangeText={(text) => {
            setSearchItem(text);
          }}
          onFocus={() => {
            setSearchInputOnFocus(true);
            console.log("driversDrawer: search input focused");
          }}
          onBlur={() => {
            setSearchInputOnFocus(false);
            console.log("driversDrawer: search input blurred");
          }}
          placeholder="search"
        />
        <TouchableOpacity onPress={() => handleSearch()} style={searchButton}>
          <Feather name="search" size={18} color="#2B3856" />
        </TouchableOpacity>
      </View>
      <TouchableOpacity
        style={[
          gotoButton,
          CurrentPage("/(tabs)/(drivers)/(driver)/thisDriver/[id]"),
        ]}
        onPress={() => {
          gotoDriverProfile();
        }}
      >
        <Feather name="user" size={18} color="#2B3856" />
        <Text>{driverDetails?.car_details?.registration_number}</Text>
        <Text>{driverDetails?.user.user_name}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[gotoButton, CurrentPage("/editDriver/")]}
        onPress={() => {
          gotoDriversDailyInspection();
        }}
      >
        <Feather name="edit" size={18} color="#2B3856" />
        <Text>Edit Driver</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  drawerIconContainer: {
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-start",
    padding: 10,
  },

  gotoButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    columnGap: 10,
    width: "90%",
    height: 30,
    color: "#2B3856",
    fontSize: 15,
    marginTop: 20,
    padding: 10,
    borderRadius: 5,
    backgroundColor: "#f8f9fa",
  },

  gotoButtonFocus: {
    backgroundColor: "#E4E6EB",
  },

  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: 5,
    width: "90%",
    height: 40,
    padding: 5,
    marginTop: 10,
    backgroundColor: "#f8f9fa",
    borderRadius: 10,
  },

  searchInput: {
    flex: 0.9,
    height: 25,
    fontSize: 15,
    color: "#2B3856",
    backgroundColor: "transparent",
    borderColor: "#c6c8cc",
    borderWidth: 0,
    marginLeft: 10,
    borderTopLeftRadius: 5,
    borderBottomLeftRadius: 5,
  },

  focusedSearchInput: {
    borderColor: "#2B3856",
    borderWidth: 2,
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 5,
    borderBottomLeftRadius: 5,
    paddingHorizontal: 6,
  },

  searchButton: {
    flex: 0.1,
    alignItems: "center",
    justifyContent: "center",
    height: 25,
    backgroundColor: "transparent",
    padding: 2,
    borderRadius: 40,
  },

  backButton: {
    alignSelf: "flex-end",
    height: 25,
    backgroundColor: "transparent",
    padding: 2,
    paddingRight: 15,
  },
});
export default DriverProfileDrawerScreen;
