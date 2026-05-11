import api from "@/src/components/api";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

interface VehicleIssuesReportedScreenProps {
  carId?: number;
}

type Issue = {
  id?: number;
  created_at?: string;
  issue?: string;
  description?: string;
  diagnosis?: string;
  solution?: string;
  service?: any;
  score?: number;
  ["Day to Close"]?: number;
  car_details?: {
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
    car_id?: number;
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
      id: 0;
      created_at?: string;
    };
    service: {
      provider_id?: number;
      car_details_id?: number;
      mileage_unit?: string;
      mileage_on_delivery?: number;
      mileage_on_pickup?: number;
      total_cost?: number;
      start_date?: string;
      finish_date?: string;
      provider: {
        provider_type?: string;
        name?: string;
        email?: string;
        contact1?: string;
        contact2?: string;
        notes?: string;
        id: 0;
        created_at?: string;
      };
    };
    id: 0;
    created_at?: string;
  };
};

const VehicleIssuesReportedScreen = ({
  carId,
}: VehicleIssuesReportedScreenProps) => {
  const [issues, setIssues] = useState<Issue[]>([]);

  const router = useRouter();

  const getCarsIssues = async (id: number | undefined) => {
    // Implementation for fetching car issues
    try {
      const response = await api.get(`/reported_issue/by_car/${id}`);
      console.log("Car issues fetched:", response.data);
      const data = (response.data as Issue[]).map((item: Issue) => ({
        ...item,
        created_at: item.created_at
          ? item.created_at.split("T")[0]
          : item.created_at,
      }));
      setIssues(data);
    } catch (error) {
      console.error("Error fetching car issues:", error);
    }
  };

  useEffect(() => {
    getCarsIssues(carId);
  }, [carId]);

  const editIssue = (IssueId: number) => {
    router.push({
      pathname: "/(tabs)/(fleet)/carDetailsScreens/issueReported/[id]",
      params: { id: IssueId },
    });
  };

  const deleteIssue = async (IssueId: number) => {
    try {
      const message = await api.delete(`/reported_issue/${IssueId}/`);
      getCarsIssues(carId);
      console.log(`${message.data}`);
    } catch (error) {
      console.log(`${error}`);
    }
  };

  const {
    subContainer,
    headerRow,
    wideHeaderCell,
    midHeaderCell,
    thinHeaderCell,
    priorityHeaderCell,
    listStyle,
    itemRow,
    wideItemCell,
    midItemCell,
    thinItemCell,
    priorityItemCell,
    actionCell,
    actionButton,
    rowIcon,
  } = styles;

  const renderItem = ({ item }: { item: any }) => {
    const priorityStyle = (priority: number) => {
      if (priority === 3) {
        return { backgroundColor: "purple" };
      } else if (priority === 2) {
        return { backgroundColor: "yellow" };
      } else if (priority === 1) {
        return { backgroundColor: "red" };
      } else if (priority === 0) {
        return { backgroundColor: "red" };
      } else {
        return { color: "black" };
      }
    };
    return (
      <View style={itemRow}>
        <Text style={thinItemCell}>{item.created_at}</Text>
        <Text style={midItemCell}>{item.issue}</Text>
        <Text style={wideItemCell}>{item.description}</Text>
        <Text style={wideItemCell}>{item.solution}</Text>
        <Text style={thinItemCell}>{item.service ? "Closed" : "Pending"}</Text>
        <Text
          style={[thinItemCell, priorityItemCell, priorityStyle(item.score)]}
        >
          {item.score}
        </Text>
        <Text style={[thinItemCell, { textAlign: "center" }]}>
          {item["Day to Close"]}
        </Text>
        <View style={actionCell}>
          <TouchableOpacity
            onPress={() => editIssue(item.id)}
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
            onPress={() => deleteIssue(item.id)}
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
      </View>
    );
  };
  return (
    <View style={subContainer}>
      <View style={headerRow}>
        <Text style={thinHeaderCell}>Date</Text>
        <Text style={midHeaderCell}>Issue</Text>
        <Text style={wideHeaderCell}>Description</Text>
        <Text style={wideHeaderCell}>Action Required</Text>
        <Text style={thinHeaderCell}>Status</Text>
        <Text style={[thinHeaderCell, priorityHeaderCell]}>Score</Text>
        <Text style={[thinHeaderCell, { textAlign: "center" }]}>
          Day to Close
        </Text>
        <Text style={actionCell}></Text>
      </View>
      <FlatList
        style={listStyle}
        data={issues}
        keyExtractor={(item, index) =>
          item.id ? item.id.toString() : index.toString()
        }
        renderItem={renderItem}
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
    padding: 16,
    backgroundColor: "rgb(255, 255, 255)",
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
    paddingBottom: 1,
    width: "100%",
    height: 30,
  },

  wideHeaderCell: {
    flex: 2,
    fontWeight: "bold",
    textAlign: "left",
    fontSize: 12,
    marginLeft: 1,
  },
  midHeaderCell: {
    flex: 1.2,
    fontWeight: "bold",
    textAlign: "left",
    fontSize: 12,
    marginLeft: 1,
  },

  thinHeaderCell: {
    flex: 0.8,
    fontWeight: "bold",
    textAlign: "left",
    fontSize: 12,
    marginLeft: 1,
  },

  priorityHeaderCell: {
    flex: 0.4,
    textAlign: "center",
    marginHorizontal: 5,
  },

  pressableTextStyle: {
    fontSize: 12,
  },
  actionHeaderCell: {
    flex: 1,
  },

  listStyle: {
    width: "100%",
    height: "auto",
  },

  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    minHeight: 30,
    maxHeight: "auto",
  },

  wideItemCell: {
    flex: 2,
    textAlign: "left",
    fontSize: 12,
    marginLeft: 1,
  },

  midItemCell: {
    flex: 1.2,
    textAlign: "left",
    fontSize: 12,
    marginLeft: 1,
  },

  thinItemCell: {
    flex: 0.8,
    textAlign: "left",
    fontSize: 12,
    marginLeft: 1,
  },

  priorityItemCell: {
    flex: 0.4,
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
    marginHorizontal: 5,
  },

  actionCell: {
    flex: 0.5,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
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

export default VehicleIssuesReportedScreen;
