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

const COFAndInsuranceDrawer = () => {
  const [searchItem, setSearchItem] = useState("");
  const [searchInputOnFocus, setSearchInputOnFocus] = useState(false);
  const router = useRouter();
  const pathName = usePathname();
  const { id } = useLocalSearchParams();

  const carId = Number(id);

  const gotoDetailsScreen = () => {
    router.push({
      pathname: "/(tabs)/(fleet)/carDetailsScreens/carDetails/[id]",
      params: { id: carId },
    });
  };

  const gotoCreateCOF = () => {
    router.push({
      pathname:
        "/(tabs)/(fleet)/carDetailsScreens/cofAndInsuranceGroup/createCOF/[id]",
      params: { id: carId },
    });
  };

  const gotoCreateInsurance = () => {
    router.push({
      pathname:
        "/(tabs)/(fleet)/carDetailsScreens/cofAndInsuranceGroup/createInsurance/[id]",
      params: { id: carId },
    });
  };

  const gotoCOFAndInsurance = () => {
    router.push({
      pathname:
        "/(tabs)/(fleet)/carDetailsScreens/cofAndInsuranceGroup/cofAndInsurance/[id]",
      params: { id: carId },
    });
  };

  const isCurrentPage = (page: string) => pathName.includes(page);

  return (
    <View style={styles.drawerIconContainer}>
      <TouchableOpacity
        style={styles.backButton}
        onPress={gotoDetailsScreen}
        accessibilityLabel="Back to vehicle details"
      >
        <Feather name="arrow-left" size={18} color="#2B3856" />
      </TouchableOpacity>

      <View style={styles.searchInputContainer}>
        <TextInput
          value={searchItem}
          style={[
            styles.searchInput,
            searchInputOnFocus && styles.focusedSearchInput,
          ]}
          onChangeText={setSearchItem}
          onFocus={() => setSearchInputOnFocus(true)}
          onBlur={() => setSearchInputOnFocus(false)}
          placeholder="Search"
          placeholderTextColor="#64748B"
        />
        <TouchableOpacity
          onPress={() => console.log(`Search: ${searchItem}`)}
          style={styles.searchButton}
          accessibilityLabel="Search"
        >
          <Feather name="search" size={18} color="#2B3856" />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        style={[
          styles.gotoButton,
          isCurrentPage("cofAndInsurance") && styles.gotoButtonFocus,
        ]}
        onPress={gotoCOFAndInsurance}
      >
        <Feather name="file" size={18} color="#2B3856" />
        <Text style={styles.gotoButtonText}>COF &amp; Insurance</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.gotoButton,
          isCurrentPage("/createCOF/") && styles.gotoButtonFocus,
        ]}
        onPress={gotoCreateCOF}
      >
        <Feather name="plus" size={18} color="#2B3856" />
        <Text style={styles.gotoButtonText}>New COF</Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[
          styles.gotoButton,
          isCurrentPage("/createInsurance") && styles.gotoButtonFocus,
        ]}
        onPress={gotoCreateInsurance}
      >
        <Feather name="plus" size={18} color="#2B3856" />
        <Text style={styles.gotoButtonText}>New Insurance</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  drawerIconContainer: {
    flex: 1,
    alignItems: "center",
    padding: 10,
  },
  gotoButton: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 10,
    width: "90%",
    minHeight: 40,
    marginTop: 16,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#F8F9FA",
  },
  gotoButtonFocus: {
    backgroundColor: "#E4E6EB",
  },
  gotoButtonText: {
    color: "#2B3856",
    fontSize: 14,
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    width: "90%",
    minHeight: 40,
    marginTop: 10,
    paddingHorizontal: 8,
    backgroundColor: "#F8F9FA",
    borderRadius: 10,
  },
  searchInput: {
    flex: 1,
    minHeight: 36,
    paddingHorizontal: 6,
    color: "#2B3856",
    fontSize: 14,
  },
  focusedSearchInput: {
    borderColor: "#2B3856",
    borderWidth: 1,
    borderRadius: 6,
  },
  searchButton: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  backButton: {
    alignSelf: "flex-end",
    padding: 6,
  },
});

export default COFAndInsuranceDrawer;
