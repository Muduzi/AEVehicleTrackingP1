import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { PieChart } from "react-native-gifted-charts";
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
  licence_duration?: number;
  days_used?: number;
  days_remaining?: number;
  start_date?: string;
  expiry_date?: string;
  car_details?: CarDetails;

  created_at?: string;
};

type DriverStats = {
  drivers_count?: number;
  assigned_drivers_count?: number;
  expired_licences_count?: number;
  active_licences_count?: number;
  licences_close_to_expiry_count?: number;
  licences_close_to_expiry?: {} | null;
};

type ProjectsStat = {
  name?: string;
  id?: number;
  cars_count?: number;
  drivers_count?: number;
};

const dimensions = Dimensions.get("window");
const screenWidth = dimensions.width;
const screenHeight = dimensions.height;

const DriversScreen = () => {
  const router = useRouter();
  const [data, setData] = useState<Driver[]>([]);
  const [driverStats, setDriverStats] = useState<DriverStats | null>({
    drivers_count: 0,
    assigned_drivers_count: 0,
    expired_licences_count: 0,
    active_licences_count: 0,
    licences_close_to_expiry_count: 0,
    licences_close_to_expiry: {},
  });
  const [unAssignedCount, setUnassignedCount] = useState<number>(0);
  const [licencesCount, setLicencesCount] = useState<number>(0);
  const [projectStats, setProjectStats] = useState<ProjectsStat[]>([]);

  const getProjectStats = async () => {
    try {
      const response = await api.get(
        `/project/ get_project_driver_vehicles_stats`,
      );
      setProjectStats(response.data);
    } catch (error) {
      alert(`failed to get project stats: ${error}`);
    }
  };

  const getDriverStats = async () => {
    try {
      const response = await api.get(`/statistics/driver_stats`);
      setDriverStats(response.data);

      try {
        const unAssigned =
          response?.data?.drivers_count! -
          response?.data?.assigned_drivers_count!;
        setUnassignedCount(unAssigned);
      } catch (error) {
        alert(`error computing unAssigned: ${error}`);
      }

      const licenceCount_ =
        response?.data?.active_licences_count +
        response?.data?.expired_licences_count;
      setLicencesCount(licenceCount_);
    } catch (error) {
      alert(`Error fetching driver stats: ${error}`);
    }
  };

  const getDrivers = async () => {
    try {
      const response = await api.get(`/driver/all_driver_and_their_cars/`);
      setData(response.data);
    } catch (error) {
      console.log(`Error fetching car-driver data: ${error}`);
    }
  };

  useEffect(() => {
    getDrivers();
    getDriverStats();
    getProjectStats();
  }, []);

  const {
    subContainer,
    dashboardContainer,
    dashBoardSection,
    dashBoardSectionTitle,
    dashBoardSectionContent,
    sectionContentMainItem,
    contentMainItemTitle,
    dashBoardSectionTitleText,
    contentMainItemContent,
    contentMainItemContentText,
    sectionContentSubItems,
    sectionContentSubItem,
    sectionContentSubItemTitle,
    contentSubItemTitleText,
    contentMainItemTitleText,
    sectionContentSubItemContent,
    contentSubItemContentText,
    sectionContentGraph,
    table,
    headerRow,
    headerCell,
    wideHeaderCell,
    listStyle,
    itemRow,
    itemCell,
    statusCell,
    wideItemCell,
    thinHeaderCell,
    thinItemCell,
    actionCell,
    actionButton,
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
        return {
          backgroundColor: "#E8F7EE",
          borderColor: "#22C55E",
          borderWidth: 1,
        };
      } else if (days >= 60 && days < 100) {
        return {
          backgroundColor: "#F3E8FF",
          borderColor: "#8B5CF6",
          borderWidth: 1,
        };
      } else if (days < 60 && days >= 30) {
        return {
          backgroundColor: "#FFF7ED",
          borderColor: "#F59E0B",
          borderWidth: 1,
        };
      } else if (days < 30) {
        return {
          backgroundColor: "#FFF1ED",
          borderColor: "#F97316",
          borderWidth: 1,
        };
      }
    }

    return {
      backgroundColor: "#FDECEC",
      borderColor: "#DC2626",
      borderWidth: 1,
    };
  };

  const activeOrExpiredTextColor = (days: number) => {
    if (days >= 100) {
      return { color: "#15803D" };
    } else if (days >= 60 && days < 100) {
      return { color: "#6D28D9" };
    } else if (days < 60 && days >= 30) {
      return { color: "#B45309" };
    } else if (days < 30 && days > 1) {
      return { color: "#C2410C" };
    } else {
      return { color: "#B91C1C" };
    }
  };

  const daysRemaining = (days: number) => {
    if (days >= 100) {
      return { color: "#16A34A" };
    } else if (days >= 60 && days < 100) {
      return { color: "#7C3AED" };
    } else if (days < 60 && days >= 30) {
      return { color: "#D97706" };
    } else if (days < 30 && days > 1) {
      return { color: "#EA580C" };
    } else if (days < -1) {
      return { color: "#DC2626" };
    }
  };

  const gotoDriverDetails = (Id: number) => {
    router.push({
      pathname: "/(tabs)/(drivers)/(driver)/thisDriver/[id]",
      params: { id: Id },
    });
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

  const driverStatsPieChart = [
    {
      value: Number(unAssignedCount) || 0,
      label: "Un-Assigned",
      color: "#F4CBA8",
    },
    {
      value: Number(driverStats?.assigned_drivers_count) || 0,
      label: "Assigned",
      color: "#22C55E",
    },
  ];

  const drivingLicencesPieChart = [
    {
      value: Number(driverStats?.active_licences_count),
      label: "Active",
      color: "#22C55E",
    },
    {
      value: Number(driverStats?.expired_licences_count),
      label: "Inactive",
      color: "#DC2626",
    },
  ];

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

        <Text
          style={[
            thinItemCell,
            statusCell,
            activeOrExpiredStyle(item?.days_remaining, item?.days_remaining),
            activeOrExpiredTextColor(item?.days_remaining),
          ]}
        >
          {activeOrExpired(item?.days_remaining)}
        </Text>

        <Text style={[thinItemCell, daysRemaining(item?.days_remaining)]}>
          {item?.days_remaining}
        </Text>

        <View style={[actionCell]}>
          <TouchableOpacity
            onPress={() => editDriver(item?.user_id)}
            style={actionButton}
          >
            <Feather name="edit-2" size={15} color={"#2B3856"} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => console.log(`Edit car ID: ${item.id}`)}
            style={actionButton}
          >
            <Feather name="trash-2" size={15} color={"#2B3856"} />
          </TouchableOpacity>
        </View>
      </Pressable>
    );
  };

  const renderProjectStats = ({ item }: { item: ProjectsStat }) => {
    return (
      <Pressable style={styles.projectStatCard}>
        <Text style={styles.projectName}>{item?.name}</Text>

        <View style={styles.projectMetaRow}>
          <View style={styles.projectMetaItem}>
            <Feather name="truck" size={14} color={"gray"} />
            <Text style={styles.projectMetaText}>Cars: {item?.cars_count}</Text>
          </View>

          <View style={styles.projectMetaItem}>
            <Feather name="users" size={14} color={"gray"} />
            <Text style={styles.projectMetaText}>
              Drivers: {item?.drivers_count}
            </Text>
          </View>
        </View>
      </Pressable>
    );
  };

  return (
    <View style={subContainer}>
      <View style={dashboardContainer}>
        <View style={dashBoardSection}>
          <View style={dashBoardSectionTitle}>
            <Text style={dashBoardSectionTitleText}>Drivers Overview</Text>
          </View>

          <View style={dashBoardSectionContent}>
            <View style={sectionContentMainItem}>
              <View style={contentMainItemContent}>
                <Text style={contentMainItemContentText}>
                  {driverStats?.drivers_count}
                </Text>
              </View>
              <View style={contentMainItemTitle}>
                <Text style={contentMainItemTitleText}>All Drivers</Text>
              </View>
            </View>

            <View style={sectionContentSubItems}>
              <View style={sectionContentSubItem}>
                <View style={sectionContentSubItemContent}>
                  <Text
                    style={[contentSubItemContentText, { color: "#16A34A" }]}
                  >
                    {driverStats?.assigned_drivers_count}
                  </Text>
                </View>
                <View style={sectionContentSubItemTitle}>
                  <Text style={contentSubItemTitleText}>Assigned</Text>
                </View>
              </View>

              <View style={sectionContentSubItem}>
                <View style={sectionContentSubItemContent}>
                  <Text
                    style={[contentSubItemContentText, { color: "#F59E0B" }]}
                  >
                    {unAssignedCount}
                  </Text>
                </View>
                <View style={sectionContentSubItemTitle}>
                  <Text style={contentSubItemTitleText}>Un-assigned</Text>
                </View>
              </View>
            </View>

            <View style={sectionContentGraph}>
              <PieChart
                donut
                data={driverStatsPieChart}
                radius={55}
                innerRadius={28}
                innerCircleBorderWidth={1}
                innerCircleBorderColor={"#CBD5E1"}
                innerCircleColor={"#F8FAFC"}
              />
            </View>
          </View>
        </View>

        <View style={[styles.dashBoardSection, styles.dashboardCard]}>
          <View
            style={[styles.dashBoardSectionTitle, { alignItems: "center" }]}
          >
            <Text style={styles.dashBoardSectionTitleText}>
              Project Drivers
            </Text>
          </View>

          <FlatList
            data={projectStats}
            renderItem={renderProjectStats}
            keyExtractor={(item) =>
              item?.id?.toString() || Math.random().toString()
            }
            style={styles.projectList}
          />
        </View>

        <View style={dashBoardSection}>
          <View style={dashBoardSectionTitle}>
            <Text style={dashBoardSectionTitleText}>Driving Licences (DL)</Text>
          </View>

          <View style={dashBoardSectionContent}>
            <View style={sectionContentGraph}>
              <PieChart
                donut
                data={drivingLicencesPieChart}
                radius={55}
                innerRadius={28}
                innerCircleBorderWidth={1}
                innerCircleBorderColor={"#CBD5E1"}
                innerCircleColor={"#F8FAFC"}
              />
            </View>

            <View style={sectionContentSubItems}>
              <View style={sectionContentSubItem}>
                <View style={sectionContentSubItemContent}>
                  <Text
                    style={[contentSubItemContentText, { color: "#16A34A" }]}
                  >
                    {driverStats?.active_licences_count}
                  </Text>
                </View>
                <View style={sectionContentSubItemTitle}>
                  <Text style={contentSubItemTitleText}>Active</Text>
                </View>
              </View>

              <View style={sectionContentSubItem}>
                <View style={sectionContentSubItemContent}>
                  <Text
                    style={[contentSubItemContentText, { color: "#DC2626" }]}
                  >
                    {driverStats?.expired_licences_count}
                  </Text>
                </View>
                <View style={sectionContentSubItemTitle}>
                  <Text style={contentSubItemTitleText}>Inactive</Text>
                </View>
              </View>
            </View>

            <View style={sectionContentMainItem}>
              <View style={contentMainItemContent}>
                <Text style={contentMainItemContentText}>
                  {driverStats?.drivers_count}
                </Text>
              </View>
              <View style={contentMainItemTitle}>
                <Text style={contentMainItemTitleText}>DL Count</Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      <View style={table}>
        <View style={headerRow}>
          <Text style={[headerCell, wideHeaderCell]}>Name</Text>
          <Text style={[headerCell, wideHeaderCell]}>Reg No</Text>
          <Text style={[headerCell, wideHeaderCell]}>Phone 1</Text>
          <Text style={[headerCell, wideHeaderCell]}>Phone 2</Text>
          <Text style={[headerCell, wideHeaderCell]}>DL Exp Date</Text>
          <Text style={[headerCell, thinHeaderCell]}>Status</Text>
          <Text style={[headerCell, thinHeaderCell]}>Days</Text>
          <Text style={[headerCell, { flex: 0.9 }]}></Text>
        </View>

        <FlatList
          data={data}
          renderItem={renderItem}
          keyExtractor={(item) =>
            item?.user_id?.toString() || Math.random().toString()
          }
          style={listStyle}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flex: 1,
    width: screenWidth * 0.9,
    // backgroundColor: "#F4F7FB",
    paddingVertical: 10,
    paddingHorizontal: 10,
  },

  dashboardContainer: {
    flexDirection: "row",
    alignItems: "stretch",
    justifyContent: "space-between",
    width: "100%",
    height: 180,
    gap: 12,
    marginBottom: 12,
  },

  dashBoardSection: {
    flex: 1,
    backgroundColor: "#f8f9fa",
    borderRadius: 16,
    padding: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },

  dashBoardSectionTitle: {
    width: "100%",
    height: 28,
    justifyContent: "center",
    paddingHorizontal: 6,
  },

  dashBoardSectionTitleText: {
    fontSize: 15,
    color: "#2B3856",
    fontWeight: "600",
  },

  dashBoardSectionContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    height: 132,
    borderRadius: 12,
    paddingHorizontal: 8,
    backgroundColor: "#f8f9fa",
  },

  projectStatCard: {
    borderRadius: 12,
    padding: 8,
    marginBottom: 4,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
  },

  dashboardCard: {
    flex: 0.9,
  },
  projectList: {
    width: "100%",
    backgroundColor: "#eef2f1",
    borderRadius: 12,
    padding: 4,
  },
  projectName: {
    fontSize: 14,
    color: "#2B3856",
    marginBottom: 6,
  },

  projectMetaRow: {
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-between",
    alignItems: "center",
  },

  projectMetaItem: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 4,
  },

  projectMetaText: {
    fontSize: 12,
    color: "#6b7280",
  },

  sectionContentMainItem: {
    width: "28%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },

  contentMainItemTitle: {
    width: "100%",
    height: 20,
    alignItems: "center",
    justifyContent: "center",
  },

  contentMainItemTitleText: {
    fontSize: 11,
    color: "#64748B",
    fontWeight: "500",
  },

  contentMainItemContent: {
    width: "100%",
    height: 52,
    alignItems: "center",
    justifyContent: "center",
  },

  contentMainItemContentText: {
    fontSize: 30,
    color: "#2B3856",
    fontWeight: "700",
  },

  sectionContentSubItems: {
    width: "28%",
    height: "100%",
    justifyContent: "center",
  },

  sectionContentSubItem: {
    width: "100%",
    height: "50%",
    alignItems: "center",
    justifyContent: "center",
  },

  sectionContentSubItemTitle: {
    width: "100%",
    height: 18,
    alignItems: "center",
    justifyContent: "center",
  },

  contentSubItemTitleText: {
    fontSize: 10,
    color: "#64748B",
    fontWeight: "500",
  },

  sectionContentSubItemContent: {
    width: "100%",
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },

  contentSubItemContentText: {
    fontSize: 22,
    color: "#334155",
    fontWeight: "700",
  },

  sectionContentGraph: {
    width: "44%",
    height: "100%",
    alignItems: "center",
    justifyContent: "center",
  },

  table: {
    flex: 1,
    width: "100%",
    backgroundColor: "#f8f9fa",
    padding: 6,
    borderRadius: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    minHeight: 32,
    backgroundColor: "#e7ebee",
    borderRadius: 10,
    paddingHorizontal: 4,
    paddingVertical: 6,
    marginBottom: 4,
  },

  headerCell: {
    textAlign: "left",
    color: "#2B3856",
    fontSize: 13,
    fontWeight: "500",
  },

  wideHeaderCell: {
    flex: 1.5,
  },

  thinHeaderCell: {
    flex: 0.8,
  },

  listStyle: {
    width: "100%",
  },

  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 42,
    width: "100%",
    paddingVertical: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#edf1f2",
  },

  itemCell: {
    fontSize: 12.5,
    color: "#5f6368",
    textAlign: "left",
  },

  wideItemCell: {
    flex: 1.5,
    marginLeft: 4,
  },

  thinItemCell: {
    flex: 0.8,
    marginLeft: 4,
  },

  pressableTextStyle: {
    color: "#6F7678",
    fontSize: 12.5,
  },

  issuePressable: {
    flex: 0.8,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 4,
  },
  statusCell: {
    minWidth: 40,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    alignSelf: "center",
    textAlign: "center",
    textAlignVertical: "center",
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 0.2,
    overflow: "hidden",
  },
  actionCell: {
    flex: 0.8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
  },

  actionButton: {
    width: 24,
    height: 24,
    borderRadius: 8,
    backgroundColor: "#e5e7eb",
    alignItems: "center",
    justifyContent: "center",
  },
});

export default DriversScreen;
