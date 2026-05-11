import api from "@/src/components/api";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const dimensions = Dimensions.get("window");
const screenWidth = dimensions.width;

type Tire = {
  model?: string;
  serial_number?: string;
  id?: number;
  ply_rating?: string;
  cost?: number;
  installation_date?: string;
  updated_at?: string;
  brand?: string;
  tire_size?: string;
  purchase_date?: string;
  status?: string;
  created_at?: string;
  transaction: {
    tire_id?: number;
    mileage_unit?: string;
    mounting_mileage?: number;
    tread_depth_unit?: string;
    mounting_tread_depth?: number;
    notes?: string;
    updated_at?: string;
    car_details_id?: number;
    id?: number;
    dismounting_mileage?: number;
    dismounting_tread_depth?: number;
    created_at?: string;
    car_details: {
      purchase_mileage?: number;
      project_id?: number;
      registration_date?: string;
      current_mileage?: number;
      id?: number;
      registration_number?: string;
      status?: boolean;
      year_of_purchase?: string;
      document_control_number?: string;
      service_interval?: number;
      car_type?: string;
      created_at?: string;
      car_category?: string;
      mileage_unit?: string;
      project: {
        name?: string;
        description?: string;
        leader_id?: number;
        start?: string;
        created_at?: string;
        parent_id?: number;
        id?: number;
        status?: boolean;
        end?: string;
        updated_at?: string;
      };
    };
  };
};

const TiresSreen = () => {
  const [tires, setTires] = useState<Tire[]>([]);
  const router = useRouter();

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
    itemCellText,
    wideItemCell,
    thinItemCell,
    priorityCell,
    actionCell,
    actionButton,
    rowIcon,
  } = styles;

  const getTires = async () => {
    try {
      const response = await api.get("/tires/all_tires");
      setTires(response.data);
    } catch (error) {
      console.error("Error fetching tires:", error);
    }
  };

  const createTireTransaction = (tireId: number) => {
    router.push({
      pathname: "/(tabs)/(tires)/addTireTransaction/[id]",
      params: { id: tireId, Purpose: "create" },
    });
  };

  const editTireTransaction = (tireId: number) => {
    router.push({
      pathname: "/(tabs)/(tires)/editTireTransaction/[id]",
      params: { id: tireId, Purpose: "edit" },
    });
  };

  useEffect(() => {
    getTires();
  }, []);

  const renderTires = (tire: Tire) => {
    return (
      <View
        style={[
          itemRow,
          {
            backgroundColor: "transparent",
          },
        ]}
      >
        <View style={[itemCell, wideItemCell]}>
          <Text style={itemCellText}>{tire?.brand}</Text>
        </View>
        <View style={[itemCell, thinItemCell]}>
          <Text style={itemCellText}>{tire?.serial_number}</Text>
        </View>
        <View style={[itemCell, thinItemCell]}>
          <Text style={itemCellText}>{tire?.tire_size}</Text>
        </View>
        <View style={[itemCell, wideItemCell]}>
          <Text style={itemCellText}>{tire?.cost}</Text>
        </View>
        <View style={[itemCell, thinItemCell]}>
          <Text style={itemCellText}>{tire?.status}</Text>
        </View>
        <View style={[itemCell, wideItemCell]}>
          <Text style={itemCellText}>
            {tire?.installation_date
              ? tire?.installation_date?.split("T")[0]
              : tire?.created_at?.split("T")[0]}
          </Text>
        </View>
        <View style={[itemCell, wideItemCell]}>
          <Text style={itemCellText}>
            {tire?.transaction?.car_details?.registration_number}
          </Text>
        </View>
        <View style={actionCell}>
          <TouchableOpacity
            onPress={() => {
              createTireTransaction(Number(tire?.id));
            }}
            style={actionButton}
          >
            mount
            <Feather
              name="chevron-right"
              size={15}
              color={"blue"}
              style={rowIcon}
            />
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => editTireTransaction(Number(tire?.transaction?.id))}
            style={[actionButton, { flex: 0.5 }]}
          >
            <Feather name="edit-2" size={15} color={"blue"} style={rowIcon} />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={subContainer}>
      <View style={headerRow}>
        <Text style={[headerCell, wideHeaderCell]}>Brand</Text>
        <Text style={[headerCell, thinHeaderCell]}>SN</Text>
        <Text style={[headerCell, thinHeaderCell]}>Size</Text>
        <Text style={[headerCell, wideHeaderCell]}>Cost(MWK)</Text>
        <Text style={[headerCell, thinHeaderCell]}>Status</Text>
        <Text style={[headerCell, wideHeaderCell]}>Installation</Text>
        <Text style={[headerCell, wideHeaderCell]}>Reg No</Text>
        <Text style={actionCell}></Text>
      </View>

      <FlatList
        data={tires}
        renderItem={({ item }) => renderTires(item)}
        keyExtractor={(item, index) => item?.id?.toString() || index.toString()}
      />
    </View>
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
    height: 35,
    backgroundColor: "#f8f9fa",
    borderRadius: 10,
    borderBottomStartRadius: 0,
    borderBottomEndRadius: 0,
    padding: 1,
    textAlignVertical: "center",
  },

  headerCell: {
    textAlign: "left",
    fontSize: 15,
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
    lineHeight: 30,
    textAlign: "left",
    borderWidth: 0,
    borderColor: "gray",
    marginLeft: 4,
  },

  itemCellText: {
    color: "gray",
    fontSize: 13,
    fontWeight: 400,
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

export default TiresSreen;
