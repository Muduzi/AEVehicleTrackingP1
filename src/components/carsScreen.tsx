import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import api from "./api";

const dimensions = Dimensions.get("window");
const screenWidth = dimensions.width;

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
    leader_id?: number;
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
  created_at?: string;
};

const CarsScreen = () => {
  const [cars, setCars] = useState<any[]>([]);

  const router = useRouter();

  const getCarDetails = async () => {
    try {
      const response = await api.get("/car_details/all_cars/");
      setCars(response.data);
      console.log(`car details :::::::::  ${response.data}`);
    } catch (error) {
      console.log(`error getting car details:::::::::::: /n${error}`);
    }
  };

  useEffect(() => {
    getCarDetails();
  }, []);

  const {
    subContainer,
    headerRow,
    headerCell,
    wideHeaderCell,
    thinHeaderCell,
    pressableTextStyle,
    listStyle,
    itemRow,
    itemCell,
    wideItemCell,
    thinItemCell,
    priorityCell,
    actionCell,
    actionButton,
    rowIcon,
  } = styles;

  const gotoRoute = (carID: number) => {
    router.push({
      pathname: "/(tabs)/(fleet)/carDetailsScreens/carDetails/[id]",
      params: { id: carID },
    });
  };

  const gotoEditCarDetails = (carDatailsId: number) => {
    router.push({
      pathname: "/(tabs)/(fleet)/carDetailsScreens/editCarDetails/[id]",
      params: { id: carDatailsId, Purpose: "edit" },
    });
  };
  const renderItem = ({ item }: { item: CarDetails }) => {
    const issuesStyle = item.issues_count
      ? item.issues_count > 2
        ? { color: "red" }
        : { color: "green" }
      : { color: "gray" };
    const mileageStyle = item.mileage_since_last_service
      ? item.mileage_since_last_service > 5000
        ? { color: "red" }
        : { color: "black" }
      : { color: "gray" };

    return (
      <View
        style={[
          itemRow,
          {
            backgroundColor: "transparent",
          },
        ]}
      >
        <Pressable
          style={[itemCell, wideItemCell]}
          onPress={() => gotoRoute(item.id ? item.id : 0)}
        >
          <Text style={pressableTextStyle}>
            {item.car.brand_name} {item.car.model_name}
          </Text>
        </Pressable>
        <Pressable
          style={[itemCell, thinItemCell]}
          onPress={() => gotoRoute(item.id ? item.id : 0)}
        >
          <Text style={pressableTextStyle}>{item?.registration_number}</Text>
        </Pressable>
        <Text style={[itemCell, thinItemCell]}>{item.project?.name}</Text>
        <Text style={[itemCell, wideItemCell]}>
          {item.driver?.user?.user_name}
        </Text>
        <Text style={[itemCell, thinItemCell]}>{item?.cof_days_remaining}</Text>
        <Text style={[itemCell, thinItemCell]}>
          {item?.insurance_days_remaining}
        </Text>
        <Pressable
          style={(pressed) => [
            [itemCell, thinItemCell],
            {
              backgroundColor: pressed ? "transparent" : "#E4E6EB",
            },
          ]}
          onPress={() =>
            router.push({
              pathname: "/(tabs)/(fleet)/carDetailsScreens/issuesReported/[id]",
              params: { id: item.id ? item.id : 0, purpose: "add" },
            })
          }
        >
          <Text style={[pressableTextStyle, issuesStyle]}>
            {item?.issues_count}
          </Text>
        </Pressable>

        <Text style={[itemCell, thinItemCell]}>{item?.current_mileage}</Text>
        <Text style={[itemCell, thinItemCell, mileageStyle]}>
          {item?.mileage_since_last_service}
        </Text>
        <View style={actionCell}>
          <TouchableOpacity
            onPress={() => {
              gotoEditCarDetails(item?.id || 0);
            }}
            style={actionButton}
          >
            <Feather name="edit-2" size={15} color={"blue"} style={rowIcon} />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              alert(`delete ${item?.car?.brand_name}. Confirm delete`);
            }}
            style={actionButton}
          >
            <Feather name="trash-2" size={15} color={"blue"} style={rowIcon} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={subContainer}>
      <View style={headerRow}>
        <Text style={[headerCell, wideHeaderCell]}>Car</Text>
        <Text style={[headerCell, thinHeaderCell]}>Reg No</Text>
        <Text style={[headerCell, thinHeaderCell]}>Project</Text>
        <Text style={[headerCell, wideHeaderCell]}>Driver</Text>
        <Text style={[headerCell, thinHeaderCell]}>COF DR</Text>
        <Text style={[headerCell, thinHeaderCell]}>Insur DR</Text>
        <Text style={[headerCell, thinHeaderCell]}>Issues</Text>
        <Text style={[headerCell, thinHeaderCell]}>C Mileage</Text>
        <Text style={[headerCell, thinHeaderCell]}>S Mileage</Text>
        <Text style={actionCell}></Text>
      </View>
      <FlatList
        data={cars}
        renderItem={renderItem}
        keyExtractor={(item: CarDetails) => item.id?.toString() ?? "unknown"}
        style={listStyle}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flex: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "flex-start",
    columnGap: 20,
    width: screenWidth * 0.8,
    marginTop: 15,
    marginBottom: 20,
    padding: 9,
    paddingHorizontal: 10,
    backgroundColor: "#ffffff",
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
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

  pressableTextStyle: {
    fontSize: 12,
  },

  actionHeaderCell: {
    flex: 1,
    marginLeft: 4,
  },

  listStyle: {
    width: "100%",
    height: "auto",
    borderBottomStartRadius: 15,
    borderBottomEndRadius: 15,
  },

  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    minHeight: 40,
    maxHeight: "auto",
    marginBottom: 2,
  },

  itemCell: {
    fontSize: 12,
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

  priorityCell: {
    color: "white",
    textAlign: "center",
    marginHorizontal: 5,
  },

  actionCell: {
    flex: 1.2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },

  actionButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    height: "auto",
    color: "blue",
    fontWeight: 300,
    margin: 1,
    borderRadius: 15,
    backgroundColor: "#f8f9fa",
    padding: 2,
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

export default CarsScreen;
