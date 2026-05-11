import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import api from "./api";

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

type Driver = {
  user_id?: number;
  phone1?: string;
  phone2?: string;
  user: {
    user_name: string;
    email: string;
    is_active?: boolean;
    id?: number;
    created_at?: string;
  };
  licence_duration: number;
  days_used: number;
  days_remaining: number;
  start_date: string;
  expiry_date: string;
  car_details?: CarDetails;

  created_at?: string;
};

const DriversScreen = () => {
  const router = useRouter();
  const [Data, setData] = useState<Driver[]>([]);

  const getDrivers = async () => {
    try {
      const response = await api.get(`/driver/all_driver_and_their_cars/`);
      setData(response.data);
    } catch (error) {
      console.error("Error fetching car-driver data:", error);
    }
  };

  useEffect(() => {
    getDrivers();
  }, []);

  const {
    subContainer,
    headerRow,
    headerCell,
    wideHeaderCell,
    thinHeaderCell,
    listStyle,
    itemRow,
    itemCell,
    wideItemCell,
    thinItemCell,
    statusCell,
    actionCell,
    actionButton,
    rowIcon,
  } = styles;

  const activeOrExpired = (condition: number) => {
    if (condition > 1) {
      return "Active";
    } else {
      return "Expired";
    }
  };

  const activeOrExpiredStyle = (condition: number, days: number) => {
    if (condition > 1) {
      if (days >= 100) {
        return { backgroundColor: "green" };
      } else if (days >= 60 && days < 100) {
        return { backgroundColor: "purple" };
      } else if (days < 60 && days >= 30) {
        return { backgroundColor: "yellow" };
      } else if (days < 30) {
        return { backgroundColor: "orange" };
      } else if (days < -1) {
        return { backgroundColor: "red" };
      }
    } else {
      return { backgroundColor: "red" };
    }
  };

  const daysRemaining = (days: number) => {
    if (days >= 100) {
      return { color: "green" };
    } else if (days >= 60 && days < 100) {
      return { color: "purple" };
    } else if (days < 60 && days >= 30) {
      return { color: "yellow" };
    } else if (days < 30 && days > 1) {
      return { color: "orange" };
    } else if (days < -1) {
      return { color: "red" };
    }
  };

  const gotoDriverDetails = (Id: number) => {
    router.push({
      pathname: "/(tabs)/(drivers)/(driver)/thisDriver/[id]",
      params: { id: Id },
    });
    console.log(`Navigate to driver details with ID: ${Id}`);
  };

  const gotoCarDetails = (Id: number) => {
    router.push({
      pathname: "/(tabs)/(fleet)/carDetailsScreens/carDetails/[id]",
      params: { id: Id },
    });
    Alert.alert(`Navigate to car details with ID: ${Id}`);
  };

  const editDriver = (Id: number) => {
    router.push({
      pathname: "/(tabs)/(drivers)/(driver)/editDriver/[id]",
      params: { id: Id },
    });
  };

  const renderItem = ({ item }: { item: any }) => {
    return (
      <Pressable
        style={({ pressed, hovered }) => [
          itemRow,
          {
            borderWidth: 1,
            borderColor: hovered
              ? "#E4E6EB"
              : pressed
                ? "#E4E6EB"
                : "transparent",
          },
        ]}
      >
        <Text
          style={[itemCell, wideItemCell]}
          onPress={() => gotoDriverDetails(item?.user_id)}
        >
          {item?.user?.user_name}
        </Text>
        <Text
          style={[itemCell, wideItemCell]}
          onPress={() => gotoCarDetails(item?.car_details?.id)}
        >
          {item?.car_details?.registration_number}
        </Text>
        <Text style={[itemCell, wideItemCell]}>{item?.phone1}</Text>
        <Text style={[itemCell, wideItemCell]}>{item?.phone2}</Text>
        <Text style={[itemCell, wideItemCell]}>
          {item?.expiry_date?.split("T")[0]}
        </Text>
        {/* <Text style={wideItemCell}>{item?.days_remaining}</Text> */}

        <Text
          style={[
            thinItemCell,
            statusCell,
            activeOrExpiredStyle(item?.days_remaining, item?.days_remaining),
          ]}
        >
          {activeOrExpired(item?.days_remaining)}
        </Text>
        <Text
          style={[itemCell, thinItemCell, daysRemaining(item?.days_remaining)]}
        >
          {item?.days_remaining}
        </Text>

        <View style={[itemCell, actionCell]}>
          <TouchableOpacity
            onPress={() => editDriver(item?.user_id)}
            style={actionButton}
          >
            <Feather
              name="edit-2"
              size={15}
              color={"#2B3856"}
              style={rowIcon}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => console.log(`Edit car ID: ${item.id}`)}
            style={actionButton}
          >
            <Feather
              name="trash-2"
              size={15}
              color={"#2B3856"}
              style={rowIcon}
            />
          </TouchableOpacity>
        </View>
      </Pressable>
    );
  };
  return (
    <View style={subContainer}>
      <View style={headerRow}>
        <Text style={[headerCell, wideHeaderCell]}>Name</Text>
        <Text style={[headerCell, wideHeaderCell]}>Reg No</Text>
        <Text style={[headerCell, wideHeaderCell]}>Phone 1</Text>
        <Text style={[headerCell, wideHeaderCell]}>Phone 2</Text>
        <Text style={[headerCell, wideHeaderCell]}>DL Exp Date</Text>
        <Text style={[headerCell, thinHeaderCell]}>DL Status</Text>
        <Text style={[headerCell, thinHeaderCell]}>DL DR</Text>
        <Text style={[headerCell, actionCell]}></Text>
      </View>
      <FlatList
        data={Data}
        renderItem={renderItem}
        keyExtractor={(item) =>
          item?.user_id?.toString() || Math.random().toString()
        }
        style={listStyle}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flex: 1,
    alignItems: "flex-start",
    justifyContent: "flex-start",
    position: "relative",
    rowGap: 1,
    width: "70%",
    marginTop: 15,
    marginBottom: 20,
    padding: 9,
    paddingHorizontal: 10,
    backgroundColor: "#ffffff",
    borderRadius: 15,
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    columnGap: 5,
    width: "100%",
    height: 30,
    backgroundColor: "#f8f9fa",
    borderRadius: 10,
    borderBottomStartRadius: 0,
    borderBottomEndRadius: 0,
    padding: 1,
    textAlignVertical: "center",
  },

  headerCell: {
    textAlign: "left",
    fontSize: 14,
    fontWeight: 500,
    color: "#2B3856",
    borderWidth: 0,
    borderColor: "gray",
    marginLeft: 4,
  },

  wideHeaderCell: {
    flex: 1.5,
  },

  thinHeaderCell: {
    flex: 0.8,
  },

  actionHeaderCell: {
    flex: 1,
    marginLeft: 4,
  },

  listStyle: {
    width: "100%",
    height: "auto",
    // backgroundColor: "#f8f9fa",
    borderBottomStartRadius: 15,
    borderBottomEndRadius: 15,
  },

  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: 6,
    width: "100%",
    height: 30,
    paddingHorizontal: 4,
  },

  itemCell: {
    fontSize: 13,
    lineHeight: 30,
    textAlign: "left",
    borderWidth: 0,
    borderColor: "gray",
    marginLeft: 4,
  },

  wideItemCell: {
    flex: 1.5,
  },

  thinItemCell: {
    flex: 0.8,
  },

  actionCell: {
    flex: 1,
    height: "90%",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    marginLeft: 4,
  },

  statusCell: {
    textAlign: "center",
    textAlignVertical: "center",
    lineHeight: 24,
    fontSize: 12,
    color: "white",
    opacity: 0.9,
    borderRadius: 10,
    paddingHorizontal: 4,
  },

  actionButton: {
    alignItems: "center",
    justifyContent: "center",
    width: "45%",
    height: "auto",
    margin: 2,
  },

  rowIcon: {
    borderWidth: 0,
    borderColor: "transparent",
    marginHorizontal: 5,
    shadowColor: "transparent",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0,
    shadowRadius: 0,
  },
});
export default DriversScreen;
