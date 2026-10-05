import { Feather } from "@expo/vector-icons";
import { usePathname, useRouter } from "expo-router";
import { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const CustomCarsDrawer = () => {
  const [searchItem, setSearchItem] = useState("");

  const [searchInputOnFocus, setSearchInputOnFocus] = useState(false);
  const router = useRouter();

  const pathName = usePathname();

  const handleSearch = () => {
    console.log(`search key: ${searchItem}`);
  };

  const CurrentPage = (page: string) => {
    if (pathName.includes(`${page}`)) {
      return styles.gotoButtonFocus;
    }
    return null;
  };

  const {
    drawerIconContainer,
    gotoButton,
    searchInputContainer,
    searchInput,
    focusedSearchInput,
    searchButton,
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
        style={[gotoButton, CurrentPage("/cars")]}
        onPress={() => {
          router.push("/cars");
        }}
      >
        <Feather name="truck" size={18} color="#2B3856" />
        <Text>Vehicles</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[gotoButton, CurrentPage("/createcar")]}
        onPress={() => {
          router.push("/createcar");
        }}
      >
        <Feather name="plus" size={18} color="#2B3856" />
        <Text>Vehicle</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[gotoButton, CurrentPage("/fleetIssuesHistory")]}
        onPress={() => {
          router.push("/fleetIssuesHistory");
        }}
      >
        <Feather name="alert-triangle" size={18} color="#2B3856" />
        <Text>Issues History</Text>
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
});
export default CustomCarsDrawer;
