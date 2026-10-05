import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, usePathname, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import api from "../api";

type User = {
  user_name?: string;
  email?: string;
  is_active?: boolean;
  id?: number;
  created_at?: string;
};

type Driver = {
  user_id?: number;
  phone1?: string;
  phone2?: string;
  id?: number;
  user: User;
  licence_duration?: number;
  days_used?: number;
  days_remaining?: number;
  start_date?: string;
  expiry_date?: string;
  car_details_id: 0;
  car_registration_number?: string;
  created_at?: string;
};

type Driver_ = {
  user_id?: number;
  phone1?: string;
  phone2?: string;
  user: User;
  created_at?: string;
};

type CarDriver = {
  car_details_id?: number;
  driver_id?: number;
  driver: Driver_;
  mileage_unit?: string;
  mileage_first_used?: number;
  mileage_last_used?: number;
  cars_driven?: number;
  service_count?: number;
  service_cost?: number;
  created_at?: string;
};

const DriverDrawerScreen = () => {
  const [searchItem, setSearchItem] = useState("");
  const [searchInputOnFocus, setSearchInputOnFocus] = useState(false);
  const [driverDetails, setDriverDetails] = useState<Driver>();
  const [carDriverDetails, setCarDriverDetails] = useState<CarDriver | null>(
    null,
  );
  const router = useRouter();

  const pathName = usePathname();
  const { id } = useLocalSearchParams();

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
    getDriverDetails(Number(id));
    getCarDriverData(Number(id));
  }, [id]);

  const CurrentPage = (page: string) => {
    if (pathName.includes(`${page}`)) {
      return styles.gotoButtonFocus;
    }
    return null;
  };

  const gotoDriversScreen = () => {
    router.push({
      pathname: `/(tabs)/(drivers)/(driver)/thisDriver/[id]`,
      params: { id: Number(id) },
    });
  };

  const gotoEditDriver = () => {
    router.push({
      pathname: "/(tabs)/(drivers)/(driver)/editDriver/[id]",
      params: { id: Number(id) },
    });
  };

  const gotoDriversLicence = () => {
    router.push({
      pathname:
        "/(tabs)/(fleet)/carDetailsScreens/cofAndInsuranceGroup/cofAndInsurance/[id]",
      params: { id: Number(id) },
    });
  };

  const gotoAssignDriver = () => {
    router.push({
      pathname: "/(tabs)/(drivers)/(driver)/asignDriver/[id]",
      params: {
        id: Number(id),
        Purpose: carDriverDetails ? "edit" : "create",
      },
    });
  };

  const gotoAddDrivingLicence = () => {
    router.push({
      pathname: "/(tabs)/(drivers)/(drivingLicence)/addLicence/[id]",
      params: { id: Number(id), Purpose: "create" },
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
          gotoDriversScreen();
        }}
      >
        <Feather name="user" size={18} color="#2B3856" />
        <Text>{driverDetails?.car_registration_number}</Text>
        <Text>{driverDetails?.user.user_name}</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[gotoButton, CurrentPage("/editDriver/")]}
        onPress={() => {
          gotoEditDriver();
        }}
      >
        <Feather name="edit" size={18} color="#2B3856" />
        <Text>Edit Driver</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[gotoButton, CurrentPage("/asignDriver/")]}
        onPress={() => {
          gotoAssignDriver();
        }}
      >
        <Feather name="plus" size={18} color="#2B3856" />
        <Text>Assign Driver</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[gotoButton, CurrentPage("/addLicence/")]}
        onPress={() => {
          gotoAddDrivingLicence();
        }}
      >
        <Feather name="plus" size={18} color="#2B3856" />
        <Text>Add Driving Licence</Text>
      </TouchableOpacity>
      {/* 
      <TouchableOpacity
        style={[gotoButton, CurrentPage("cofAndInsurance")]}
        onPress={() => {
          gotoDriversLicence();
        }}
      >
        <Feather name="file" size={18} color="#2B3856" /> COF & Insurance
      </TouchableOpacity> */}

      {/* <TouchableOpacity
        style={[gotoButton, CurrentPage("createCOF")]}
        onPress={() => {
          gotoCreateCOF();
        }}
      >
        <Feather name="plus" size={18} color="#2B3856" /> New COF
      </TouchableOpacity>

      <TouchableOpacity
        style={[gotoButton, CurrentPage("createInsurance")]}
        onPress={() => {
          gotoCreateInsurance();
        }}
      >
        <Feather name="plus" size={18} color="#2B3856" /> New Insurance
      </TouchableOpacity> */}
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
export default DriverDrawerScreen;
