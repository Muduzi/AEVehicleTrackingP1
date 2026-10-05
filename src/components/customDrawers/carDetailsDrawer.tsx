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
  project: {
    name?: string;
    description?: string;
    leader_id: number;
    status?: boolean;
    start?: string;
    end?: string;
    leader: {
      user_name?: string;
      email?: string;
      is_active?: boolean;
      id?: number;
      created_at?: string;
    };
    sub_project?: [];
    id?: number;
    created_at?: string;
    updated_at?: string;
  };
  driver: {
    car_details_id?: number;
    user_id?: number;
    mileage_unit?: string;
    mileage_first_used?: number;
    mileage_last_used?: number;
    last_used?: string;
    id?: number;
    user: {
      user_name?: string;
      email?: string;
      is_active?: boolean;
      id?: number;
      created_at?: string;
    };
    created_at?: string;
  };
  issues_count?: number;
  mileage_since_last_service?: number;
  cof_days_remaining?: number;
  insurance_days_remaining?: number;
  id?: number;
  created_at?: number;
};

const CarDetailsDrawer = () => {
  const [searchItem, setSearchItem] = useState<string>();
  const [searchInputOnFocus, setSearchInputOnFocus] = useState(false);
  const [carDetails, setCarDetails] = useState<CarDetails>();
  const router = useRouter();

  const pathName = usePathname();
  const { id } = useLocalSearchParams();

  const handleSearch = () => {
    console.log(`search key: ${searchItem}`);
  };

  const getCarDetails = async (id: number) => {
    try {
      const response = await api.get(`/car_details/${id}/`);
      // for (let x in response.data) {
      //   setCarDetails((data) => ({ ...data, [x]: carDetails.data[x] }));
      // }
      // const data = (response.data as CarDetailsObject[]).map((item: CarDetailsObject) => ({
      // ...item,
      // }))
      setCarDetails(response.data);
    } catch (error) {
      alert(`Error fetching car details: ${error}`);
    }
  };

  useEffect(() => {
    // getCarDetails(Number(id));
  }, [id]);

  const CurrentPage = (page: string) => {
    if (pathName.includes(`${page}`)) {
      return styles.gotoButtonFocus;
    }
    return null;
  };
  const gotoIssuesScreen = () => {
    router.push({
      pathname: `/(tabs)/(fleet)/carDetailsScreens/issuesReported/[id]`,
      params: { id: Number(id) },
    });
  };

  const gotoDetailsScreen = () => {
    router.push({
      pathname: `/(tabs)/(fleet)/carDetailsScreens/carDetails/[id]`,
      params: { id: Number(id) },
    });
  };

  const gotoReportIssue = () => {
    router.push({
      pathname: "/(tabs)/(fleet)/carDetailsScreens/reportIssue/[id]",
      params: { id: Number(id) },
    });
  };

  const gotoCOFAndInsurance = () => {
    router.push({
      pathname:
        "/(tabs)/(fleet)/carDetailsScreens/cofAndInsuranceGroup/cofAndInsurance/[id]",
      params: { id: Number(id) },
    });
  };

  const gotoCarImages = () => {
    router.push({
      pathname: "/(tabs)/(fleet)/carDetailsScreens/createCarImages/[id]",
      params: { id: Number(id) },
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
          router.push("/cars");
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
            console.log("carsDrawer: search input focused");
          }}
          onBlur={() => {
            setSearchInputOnFocus(false);
            console.log("carsDrawer: search input blurred");
          }}
          placeholder="search"
        />
        <TouchableOpacity onPress={() => handleSearch()} style={searchButton}>
          <Feather name="search" size={18} color="#2B3856" />
        </TouchableOpacity>
      </View>
      <TouchableOpacity
        style={[gotoButton, CurrentPage("/carDetailsScreens/carDetails")]}
        onPress={() => {
          gotoDetailsScreen();
        }}
      >
        <Feather name="truck" size={18} color="#2B3856" />
        <Text>{carDetails?.registration_number}</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[gotoButton, CurrentPage("/carDetailsScreens/issuesReported")]}
        onPress={() => {
          gotoIssuesScreen();
        }}
      >
        <Feather name="alert-triangle" size={18} color="#2B3856" />
        <Text>Reported Issue</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[gotoButton, CurrentPage("/reportIssue")]}
        onPress={() => {
          gotoReportIssue();
        }}
      >
        <Feather name="plus" size={18} color="#2B3856" />
        <Text>Report Issue</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[gotoButton, CurrentPage("cofAndInsurance")]}
        onPress={() => {
          gotoCOFAndInsurance();
        }}
      >
        <Feather name="file" size={18} color="#2B3856" />
        <Text>COF & Insurance</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[gotoButton, CurrentPage("cofAndInsurance")]}
        onPress={() => {
          gotoCarImages();
        }}
      >
        <Feather name="image" size={18} color="#2B3856" />
        <Text>Car Images</Text>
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
export default CarDetailsDrawer;
