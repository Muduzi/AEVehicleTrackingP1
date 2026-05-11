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

type Issue = {
  id?: number;
  created_at?: string;
  issue?: string;
  diagnosis?: string;
  solution?: string;
  service?: any;
  score?: number;
  ["Day to Close"]?: number;
};

const FleetIssuesHistoryScreen = () => {
  const [issues, setIssues] = useState<any[]>([]);
  const [itemToDelete, setItemToDelete] = useState(Number);

  // const data = [
  //   {
  //     id: 1,
  //     carId: 1,
  //     created_at: "2023-05-15",
  //     issue: "Engine overheating",
  //     description: "Engine is overheating",
  //     "Action Required": "Replace coolant",
  //     status: "Open",
  //     score: 3,
  //     "Day to Close": 5,
  //     service: {
  //       car: {
  //         brand_name: "Toyota",
  //         carrying_capacity: 1500,
  //         chassis_number: "KKL6798",
  //         color: "Green",
  //         created_at: "2026-01-30T10:34:24.709016Z",
  //         drive_system: "4WD",
  //         engine_number: "8ggd98",
  //         engine_size: 2500,
  //         engine_version: "2JZ",
  //         fuel_type: "Diesel",
  //         id: 1,
  //         model_code: "LKJ900",
  //         model_name: "Hilux",
  //         seats: 5,
  //         towing_capacity: 1200,
  //         transmission: "MT",
  //         weight_unit: "km",
  //         year_of_make: "2016-01-30T10:30:56.447000Z",
  //       },
  //     },
  //   },
  //   {
  //     id: 2,
  //     created_at: "2023-05-16",
  //     issue: "Brake failure",
  //     description: "Brake pedal feels spongy",
  //     "Action Required": "Inspect brake pads",
  //     status: "In Progress",
  //     score: 2,
  //     "Day to Close": 3,
  //     service: {
  //       car: {
  //         brand_name: "Toyota",
  //         carrying_capacity: 1500,
  //         chassis_number: "KKL6798",
  //         color: "Green",
  //         created_at: "2026-01-30T10:34:24.709016Z",
  //         drive_system: "4WD",
  //         engine_number: "8ggd98",
  //         engine_size: 2500,
  //         engine_version: "2JZ",
  //         fuel_type: "Diesel",
  //         id: 1,
  //         model_code: "LKJ900",
  //         model_name: "Hilux",
  //         seats: 5,
  //         towing_capacity: 1200,
  //         transmission: "MT",
  //         weight_unit: "km",
  //         year_of_make: "2016-01-30T10:30:56.447000Z",
  //       },
  //     },
  //   },
  //   {
  //     id: 3,
  //     created_at: "2023-05-17",
  //     issue: "Flat tire",
  //     description: "Tire is flat and needs replacement",
  //     "Action Required": "Replace tire",
  //     status: "Resolved",
  //     score: 1,
  //     "Day to Close": 1,
  //     service: {
  //       car: {
  //         brand_name: "Toyota",
  //         carrying_capacity: 1500,
  //         chassis_number: "KKL6798",
  //         color: "Green",
  //         created_at: "2026-01-30T10:34:24.709016Z",
  //         drive_system: "4WD",
  //         engine_number: "8ggd98",
  //         engine_size: 2500,
  //         engine_version: "2JZ",
  //         fuel_type: "Diesel",
  //         id: 1,
  //         model_code: "LKJ900",
  //         model_name: "Hilux",
  //         seats: 5,
  //         towing_capacity: 1200,
  //         transmission: "MT",
  //         weight_unit: "km",
  //         year_of_make: "2016-01-30T10:30:56.447000Z",
  //       },
  //     },
  //   },
  //   {
  //     id: 4,
  //     "Reg No": "GHI012",
  //     Date: "2023-05-18",
  //     issue: "Oil leak",
  //     Description: "Oil leak detected under the vehicle",
  //     "Action Required": "Check oil level and replace gasket if necessary",
  //     status: "Open",
  //     score: 3,
  //     "Day to Close": 5,
  //     service: {
  //       car: {
  //         brand_name: "Toyota",
  //         carrying_capacity: 1500,
  //         chassis_number: "KKL6798",
  //         color: "Green",
  //         created_at: "2026-01-30T10:34:24.709016Z",
  //         drive_system: "4WD",
  //         engine_number: "8ggd98",
  //         engine_size: 2500,
  //         engine_version: "2JZ",
  //         fuel_type: "Diesel",
  //         id: 1,
  //         model_code: "LKJ900",
  //         model_name: "Hilux",
  //         seats: 5,
  //         towing_capacity: 1200,
  //         transmission: "MT",
  //         weight_unit: "km",
  //         year_of_make: "2016-01-30T10:30:56.447000Z",
  //       },
  //     },
  //   },
  //   {
  //     id: 5,
  //     "Reg No": "JKL345",
  //     Date: "2023-05-19",
  //     issue: "Battery issue",
  //     Description: "Battery not holding charge",
  //     "Action Required": "Replace battery",
  //     status: "Open",
  //     score: 0,
  //     "Day to Close": 5,
  //     service: {
  //       car: {
  //         brand_name: "Toyota",
  //         carrying_capacity: 1500,
  //         chassis_number: "KKL6798",
  //         color: "Green",
  //         created_at: "2026-01-30T10:34:24.709016Z",
  //         drive_system: "4WD",
  //         engine_number: "8ggd98",
  //         engine_size: 2500,
  //         engine_version: "2JZ",
  //         fuel_type: "Diesel",
  //         id: 1,
  //         model_code: "LKJ900",
  //         model_name: "Hilux",
  //         seats: 5,
  //         towing_capacity: 1200,
  //         transmission: "MT",
  //         weight_unit: "km",
  //         year_of_make: "2016-01-30T10:30:56.447000Z",
  //       },
  //     },
  //   },
  //   {
  //     id: 6,
  //     "Reg No": "MNO678",
  //     Date: "2023-05-20",
  //     issue: "Transmission problem",
  //     Description: "Transmission is slipping",
  //     "Action Required": "Inspect transmission fluid and replace if necessary",
  //     status: "Open",
  //     score: 1,
  //     "Day to Close": 5,
  //     service: {
  //       car: {
  //         brand_name: "Toyota",
  //         carrying_capacity: 1500,
  //         chassis_number: "KKL6798",
  //         color: "Green",
  //         created_at: "2026-01-30T10:34:24.709016Z",
  //         drive_system: "4WD",
  //         engine_number: "8ggd98",
  //         engine_size: 2500,
  //         engine_version: "2JZ",
  //         fuel_type: "Diesel",
  //         id: 1,
  //         model_code: "LKJ900",
  //         model_name: "Hilux",
  //         seats: 5,
  //         towing_capacity: 1200,
  //         transmission: "MT",
  //         weight_unit: "km",
  //         year_of_make: "2016-01-30T10:30:56.447000Z",
  //       },
  //     },
  //   },
  //   {
  //     id: 7,
  //     "Reg No": "PQR901",
  //     Date: "2023-05-21",
  //     issue: "Air conditioning failure",
  //     Description: "AC not cooling properly",
  //     "Action Required": "Recharge AC system",
  //     status: "In Progress",
  //     score: 2,
  //     "Day to Close": 4,
  //     service: {
  //       car: {
  //         brand_name: "Toyota",
  //         carrying_capacity: 1500,
  //         chassis_number: "KKL6798",
  //         color: "Green",
  //         created_at: "2026-01-30T10:34:24.709016Z",
  //         drive_system: "4WD",
  //         engine_number: "8ggd98",
  //         engine_size: 2500,
  //         engine_version: "2JZ",
  //         fuel_type: "Diesel",
  //         id: 1,
  //         model_code: "LKJ900",
  //         model_name: "Hilux",
  //         seats: 5,
  //         towing_capacity: 1200,
  //         transmission: "MT",
  //         weight_unit: "km",
  //         year_of_make: "2016-01-30T10:30:56.447000Z",
  //       },
  //     },
  //   },
  // ];

  const router = useRouter();

  const getCarsIssues = async () => {
    // Implementation for fetching car issues
    try {
      const response = await api.get(`/reported_issue/all_issues`);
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

  const editIssue = (IssueId: number) => {
    router.push({
      pathname: "/(tabs)/(fleet)/carDetailsScreens/issueReported/[id]",
      params: { id: IssueId },
    });
  };

  useEffect(() => {
    getCarsIssues();
  }, []);

  const {
    subContainer,
    headerRow,
    wideHeaderCell,
    thinHeaderCell,
    priorityHeaderCell,
    listStyle,
    itemRow,
    wideItemCell,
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
        <Text style={thinItemCell}>
          {item.car_details.registration_number
            ? item.car_details.registration_number
            : ""}
        </Text>
        <Text style={thinItemCell}>{item.created_at}</Text>
        {/* <Text> {item.created ? item.created.split("T")[0] : ""}</Text> */}
        <Text style={thinItemCell}>{item.issue}</Text>
        <Text style={wideItemCell}>{item.diagnosis}</Text>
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
      </View>
    );
  };
  return (
    <View style={subContainer}>
      <View style={headerRow}>
        <Text style={thinHeaderCell}>Reg No</Text>
        <Text style={thinHeaderCell}>Date</Text>
        <Text style={thinHeaderCell}>Issue</Text>
        <Text style={wideHeaderCell}>Description</Text>
        <Text style={wideHeaderCell}>Action Required</Text>
        <Text style={thinHeaderCell}>Status</Text>
        <Text style={[thinHeaderCell, priorityHeaderCell]}>Score</Text>
        <Text style={[thinHeaderCell, { textAlign: "center" }]}>
          Days to Close
        </Text>
        <Text style={actionCell}></Text>
      </View>
      <FlatList
        style={listStyle}
        data={issues}
        keyExtractor={(issue) => issue.id.toString()}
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
    width: "80%",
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
    flex: 1.5,
    fontWeight: "bold",
    textAlign: "left",
    fontSize: 12,
    marginLeft: 2,
  },

  thinHeaderCell: {
    flex: 0.8,
    fontWeight: "bold",
    textAlign: "left",
    fontSize: 12,
    marginLeft: 2,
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
    minHeight: 40,
    maxHeight: "auto",
    marginBottom: 2,
  },

  wideItemCell: {
    flex: 1.5,
    textAlign: "left",
    fontSize: 12,
    marginLeft: 2,
  },

  thinItemCell: {
    flex: 0.8,
    textAlign: "left",
    fontSize: 12,
    marginLeft: 2,
  },

  priorityItemCell: {
    flex: 0.4,
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
    marginHorizontal: 5,
  },

  actionCell: {
    flex: 1,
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

export default FleetIssuesHistoryScreen;
