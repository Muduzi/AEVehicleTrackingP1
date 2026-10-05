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
const screenHeight = dimensions.height;

interface VehicleIssuesReportedScreenProps {
  carId?: number;
}

type Car = {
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

type User = {
  user_name?: string;
  email?: string;
  is_active?: boolean;
  id?: number;
  created_at?: string;
};

type Project = {
  name?: string;
  description?: string;
  leader_id?: number;
  status?: boolean;
  start?: string;
  end?: string;
  leader: User;
  id?: number;
  created_at?: string;
  updated_at?: string;
};

type Driver = {
  user_id?: number;
  phone1?: string;
  phone2?: string;
  user: User;
  created_at?: string;
};

type CarDriver = {
  car_details_id?: number;
  driver_id?: number;
  driver: Driver;
  mileage_unit?: string;
  mileage_first_used?: number;
  mileage_last_used?: number;
  cars_driven?: number;
  service_count?: number;
  service_cost?: number;
  created_at?: string;
};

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
  car: Car;
  project: Project;
  driver: CarDriver;
  issues_count?: number;
  mileage_since_last_service?: number;
  cof_days_remaining?: number;
  insurance_days_remaining?: number;
  id?: number;
  created_at?: string;
};

type Provider = {
  provider_type?: string;
  name?: string;
  email?: string;
  contact1?: string;
  contact2?: string;
  notes?: string;
  id?: number;
  created_at?: string;
};
type Service = {
  provider_id?: number;
  car_details_id?: number;
  total_cost?: number;
  start_date?: string;
  finish_date?: string;
  provider: Provider;
  id?: number;
  created_at?: string;
};

type Issue = {
  car_details_id?: number;
  breakdown_id?: number;
  service_id?: number;
  issue?: string;
  description?: string;
  diagnosis?: string;
  solution?: string;
  score?: number;
  car_details: CarDetails;
  service: Service;
  id?: number;
  created_at?: string;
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
    table,
    dashboardContainer,
    dashboardElement,
    dashboardElementContent,
    dashboardElementContentText,
    dashboardElementTitle,
    dashboardElementTitleText,
    headerRow,
    wideHeaderCell,
    thinHeaderCell,
    listStyle,
    itemRow,
    itemCell,
    itemCellText,
    wideItemCell,
    thinItemCell,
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
        <Text style={wideItemCell}>{item.issue}</Text>
        <Text style={wideItemCell}>{item.description}</Text>
        <Text style={wideItemCell}>{item.solution}</Text>
        <Text style={thinItemCell}>{item.service ? "Closed" : "Pending"}</Text>
        <Text style={[thinItemCell, priorityStyle(item.score)]}>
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
      <View style={dashboardContainer}>
        <View style={dashboardElement}>
          <View style={dashboardElementContent}>
            <Text style={dashboardElementContentText}>{}</Text>
          </View>
          <View style={dashboardElementTitle}>
            <Text style={dashboardElementTitleText}>Total Count</Text>
          </View>
        </View>
        <View style={dashboardElement}>
          <View style={dashboardElementContent}>
            <Text style={dashboardElementContentText}>{}</Text>
          </View>
          <View style={dashboardElementTitle}>
            <Text style={dashboardElementTitleText}>Used Count</Text>
          </View>
        </View>
        <View style={dashboardElement}>
          <View style={dashboardElementContent}>
            <Text style={dashboardElementContentText}>{}</Text>
          </View>
          <View style={dashboardElementTitle}>
            <Text style={dashboardElementTitleText}>Total Cost</Text>
          </View>
        </View>

        <View style={dashboardElement}>
          <View style={dashboardElementContent}>
            <Text style={dashboardElementContentText}>{}</Text>
          </View>
          <View style={dashboardElementTitle}>
            <Text style={dashboardElementTitleText}>Used Cost</Text>
          </View>
        </View>
      </View>
      <View style={table}>
        <View style={headerRow}>
          <Text style={[thinHeaderCell, headerRow]}>Date</Text>
          <Text style={[wideHeaderCell, headerRow]}>Issue</Text>
          <Text style={[wideHeaderCell, headerRow]}>Description</Text>
          <Text style={[wideHeaderCell, headerRow]}>Action Required</Text>
          <Text style={[thinHeaderCell, headerRow]}>Status</Text>
          <Text style={[thinHeaderCell]}>Score</Text>
          <Text style={[thinHeaderCell, headerRow]}>Day to Close</Text>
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
    </View>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-start",
    position: "relative",
    columnGap: 20,
    width: screenWidth * 0.9,
    height: screenHeight * 0.9,
    borderWidth: 0,
  },

  dashboardContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "center",
    justifyContent: "flex-start",
    position: "relative",
    columnGap: 20,
    width: "100%",
    height: "15%",
    marginBottom: 10,
  },
  dashboardElement: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    rowGap: 2,
    width: 200,
    height: "100%",
    paddingVertical: 10,
    paddingHorizontal: 5,
    backgroundColor: "#f8f9fa",
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 4,
    elevation: 3,
  },
  dashboardElementContent: {
    alignItems: "flex-start",
    justifyContent: "flex-end",
    position: "relative",
    width: "90%",
    height: "60%",
  },

  dashboardElementContentText: {
    fontSize: 30,
    marginLeft: 10,
  },

  dashboardElementTitle: {
    alignItems: "flex-start",
    justifyContent: "center",
    position: "relative",
    width: "90%",
    height: "40%",
    color: "#2B3856",
    textAlign: "center",
    paddingVertical: 5,
    backgroundColor: "#E4E6EB",
    borderRadius: 10,
  },

  dashboardElementTitleText: {
    fontSize: 13,
    fontStyle: "normal",
    fontWeight: 400,
    marginLeft: 10,
  },

  table: {
    flex: 1,
    width: "100%",
    backgroundColor: "#f8f9fa",
    padding: 10,
    borderRadius: 15,
    marginBottom: 10,
    shadowColor: "#000",
    shadowOffset: { width: 1.5, height: 1.3 },
    shadowOpacity: 0.13,
    shadowRadius: 6,
    elevation: 3,
  },

  headerRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    columnGap: 5,
    width: "100%",
    height: 35,
    backgroundColor: "#E4E6EB",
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
    flex: 1,
    width: "100%",
    backgroundColor: "#f8f9fa",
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

export default VehicleIssuesReportedScreen;
