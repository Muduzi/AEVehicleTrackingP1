import { Feather } from "@expo/vector-icons";
import { useLocalSearchParams, usePathname, useRouter } from "expo-router";
import { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type Driver = {
  user_id?: number;
  phone1?: string;
  phone2?: string;
  id?: number;
  user: {
    user_name?: string;
    email?: string;
    is_active?: boolean;
    id?: number;
    created_at?: string;
  };
  licence_duration?: number;
  days_used?: number;
  days_remaining?: number;
  start_date?: string;
  expiry_date?: string;
  car_details_id: 0;
  car_registration_number?: string;
  created_at?: string;
};

const SevicesDrawerScreen = () => {
  const [searchItem, setSearchItem] = useState("");
  const [searchInputOnFocus, setSearchInputOnFocus] = useState(false);
  const router = useRouter();

  const pathName = usePathname();
  const { id } = useLocalSearchParams();

  const handleSearch = () => {
    console.log(`search key: ${searchItem}`);
  };

  const CurrentPage = (page: string) => {
    if (pathName.includes(`${page}`)) {
      return styles.gotoButtonFocus;
    }
    return null;
  };

  const gotoTiresScreen = () => {
    router.push({
      pathname: `/(tabs)/(tires)/tires`,
      params: {},
    });
  };

  const gotoTireForm = () => {
    router.push({
      pathname: `/(tabs)/(tires)/addTire/[id]`,
      params: { id: 0, Purpose: "create" },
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
        style={[gotoButton, CurrentPage("/(tabs)/(services)/services")]}
        onPress={() => {
          router.push(`/(tabs)/(services)/services`);
        }}
      >
        <Feather name="clipboard" size={18} color="#2B3856" />
        <Text>Services</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[
          gotoButton,
          CurrentPage("/(tabs)/(services)/addServiceSchedule/[id]"),
        ]}
        onPress={() => {
          router.push(`/(tabs)/(services)/addServiceSchedule/[id]`);
        }}
      >
        <Feather name="plus" size={18} color="#2B3856" />
        <Text>Service Schedule</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[gotoButton, CurrentPage("(tabs)/(services)/addProvider/[id]")]}
        onPress={() => {
          router.push(`/(tabs)/(services)/addProvider/[id]`);
        }}
      >
        <Feather name="plus" size={18} color="#2B3856" />
        <Text>Provider</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[gotoButton, CurrentPage("/(tabs)/(services)/addService/[id]")]}
        onPress={() => {
          router.push(`/(tabs)/(services)/addService/[id]`);
        }}
      >
        <Feather name="plus" size={18} color="#2B3856" />
        <Text>Service</Text>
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
export default SevicesDrawerScreen;
