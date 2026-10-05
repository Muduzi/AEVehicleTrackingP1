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
import { PieChart } from "react-native-gifted-charts";
import api from "./api";

const dimensions = Dimensions.get("window");
const screenWidth = dimensions.width;
const screenHeight = dimensions.height;

type User = {
  user_name?: string;
  email?: string;
  is_active?: boolean;
  id?: number;
  created_at?: string;
};

type CarDriver = {
  car_details_id?: number;
  driver_id?: number;
  driver: {
    user_id?: number;
    phone1?: string;
    phone2?: string;
    user: User;
    created_at?: string;
  };
  mileage_unit?: string;
  mileage_first_used?: number;
  mileage_last_used?: number;
  cars_driven?: number;
  service_count?: number;
  service_cost?: number;
  created_at?: string;
};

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

type FleetHealth = {
  cars_count?: number;
  breakdown_count?: number;
  close_to_service?: number;
  overdue_for_service?: number;
};

type COFStats = {
  active_cofs_count?: number;
  expired_cofs_count?: number;
  cofs_close_to_expiry_count?: number;
  cofs_close_to_expiry?: number;
};

type InsuranceStats = {
  active_insurances_count?: number;
  expired_insurances_count?: number;
  insurances_close_to_expiry_count?: number;
  insurances_close_to_expiry?: number;
};

type ProjectsStat = {
  name?: string;
  id?: number;
  cars_count?: number;
  drivers_count?: number;
};

const CarsScreen = () => {
  const [cars, setCars] = useState<any[]>([]);
  const [fleetHealth, setFleetHealth] = useState<FleetHealth>({
    cars_count: 0,
    breakdown_count: 0,
    close_to_service: 0,
    overdue_for_service: 0,
  });
  const [cofStats, setcofStats] = useState<COFStats>({
    active_cofs_count: 0,
    expired_cofs_count: 1,
    cofs_close_to_expiry_count: 0,
    cofs_close_to_expiry: 0,
  });
  const [insuranceStats, setInsuranceStats] = useState<InsuranceStats>({
    active_insurances_count: 0,
    expired_insurances_count: 1,
    insurances_close_to_expiry_count: 0,
    insurances_close_to_expiry: 0,
  });
  const [projectStats, setProjectStats] = useState<ProjectsStat[]>([]);

  const router = useRouter();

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

  const getFleetHealth = async () => {
    try {
      const response = await api.get("/statistics/fleet_health");
      setFleetHealth(response.data);
    } catch (error) {
      alert(`error trying to get breakdown: ${error}`);
    }
  };

  const fleetStatsPieChart = [
    {
      value: Number(fleetHealth?.breakdown_count) || 0,
      label: "breakdown",
      color: "#F40009",
    },
    {
      value: Number(fleetHealth?.cars_count) || 0,
      label: "operational",
      color: "#00A86B",
    },
  ];

  const cofPieChart = [
    {
      value: Number(cofStats?.expired_cofs_count) || 0,
      label: "expired",
      color: "#F40009",
    },
    {
      value: Number(cofStats?.active_cofs_count) || 0,
      label: "Active",
      color: "#00A86B",
    },
  ];

  const getCOFStats = async () => {
    try {
      const response = await api.get("/statistics/cof_stats");
      setcofStats(response.data);
    } catch (error) {
      alert(`error trying to get cof stats: ${error}`);
    }
  };

  const getInsuranceStats = async () => {
    try {
      const response = await api.get("/statistics/insurance_stats");
      setInsuranceStats(response.data);
    } catch (error) {
      alert(`error trying to get insurance stats: ${error}`);
    }
  };

  const getCarDetails = async () => {
    try {
      const response = await api.get("/car_details/all_cars/");
      setCars(response.data);
    } catch (error) {
      alert(`error getting car details:::::::::::: /n${error}`);
    }
  };

  useEffect(() => {
    getCarDetails();
    getFleetHealth();
    getCOFStats();
    getInsuranceStats();
    getProjectStats();
  }, []);

  const gotoCarDetailsScreen = (carID: number) => {
    router.push({
      pathname: "/(tabs)/(fleet)/carDetailsScreens/carDetails/[id]",
      params: { id: carID },
    });
  };

  const gotoThisDriver = (driverId: number) => {
    router.push({
      pathname: "/(tabs)/(drivers)/(driver)/thisDriver/[id]",
      params: { id: driverId },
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
      <View style={styles.itemRow}>
        <Pressable
          style={[styles.wideItemCell]}
          onPress={() => gotoCarDetailsScreen(item.id ? item.id : 0)}
        >
          <Text style={styles.pressableTextStyle}>
            {item.car.brand_name} {item.car.model_name}
          </Text>
        </Pressable>

        <Pressable
          style={[styles.thinItemCell]}
          onPress={() => gotoCarDetailsScreen(item.id ? item.id : 0)}
        >
          <Text style={styles.pressableTextStyle}>
            {item?.registration_number}
          </Text>
        </Pressable>

        <Text style={[styles.itemCell, styles.thinItemCell]}>
          {item.project?.name}
        </Text>

        <Pressable
          style={[styles.wideItemCell]}
          onPress={() => gotoThisDriver(item?.driver?.driver_id || 0)}
        >
          <Text style={styles.pressableTextStyle}>
            {item?.driver?.driver?.user?.user_name}
          </Text>
        </Pressable>

        <Text style={[styles.itemCell, styles.thinItemCell]}>
          {item?.cof_days_remaining}
        </Text>

        <Text style={[styles.itemCell, styles.thinItemCell]}>
          {item?.insurance_days_remaining}
        </Text>

        <Pressable
          style={styles.issuePressable}
          onPress={() =>
            router.push({
              pathname: "/(tabs)/(fleet)/carDetailsScreens/issuesReported/[id]",
              params: { id: item.id ? item.id : 0, purpose: "add" },
            })
          }
        >
          <Text style={[styles.pressableTextStyle, issuesStyle]}>
            {item?.issues_count}
          </Text>
        </Pressable>

        <Text style={[styles.itemCell, styles.thinItemCell]}>
          {item?.current_mileage}
        </Text>

        <Text style={[styles.itemCell, styles.thinItemCell, mileageStyle]}>
          {item?.mileage_since_last_service}
        </Text>

        <View style={styles.actionCell}>
          <TouchableOpacity
            onPress={() => gotoEditCarDetails(item?.id || 0)}
            style={styles.actionButton}
          >
            <Feather name="edit-2" size={15} color={"#2B3856"} />
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => {
              alert(`delete ${item?.car?.brand_name}. Confirm delete`);
            }}
            style={styles.actionButton}
          >
            <Feather name="trash-2" size={15} color={"#2B3856"} />
          </TouchableOpacity>
        </View>
      </View>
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
    <View style={styles.subContainer}>
      <View style={styles.dashboardContainer}>
        <View style={styles.dashBoardSection}>
          <View style={styles.dashBoardSectionTitle}>
            <Text style={styles.dashBoardSectionTitleText}>Cars Overview</Text>
          </View>

          <View style={styles.dashBoardSectionContent}>
            <View style={styles.sectionContentMainItem}>
              <View style={styles.contentMainItemContent}>
                <Text style={styles.contentMainItemContentText}>
                  {fleetHealth?.cars_count}
                </Text>
              </View>
              <View style={styles.contentMainItemTitle}>
                <Text style={styles.contentMainItemTitleText}>All Cars</Text>
              </View>
            </View>

            <View style={styles.sectionContentSubItems}>
              <View style={styles.sectionContentSubItem}>
                <View style={styles.sectionContentSubItemContent}>
                  <Text
                    style={[
                      styles.contentSubItemContentText,
                      { color: "green" },
                    ]}
                  >
                    {Number(fleetHealth?.cars_count) -
                      Number(fleetHealth?.breakdown_count)}
                  </Text>
                </View>
                <View style={styles.sectionContentSubItemTitle}>
                  <Text style={styles.contentSubItemTitleText}>
                    Operational
                  </Text>
                </View>
              </View>

              <View style={styles.sectionContentSubItem}>
                <View style={styles.sectionContentSubItemContent}>
                  <Text
                    style={[
                      styles.contentSubItemContentText,
                      { color: "orange" },
                    ]}
                  >
                    {fleetHealth?.breakdown_count}
                  </Text>
                </View>
                <View style={styles.sectionContentSubItemTitle}>
                  <Text style={styles.contentSubItemTitleText}>Breakdown</Text>
                </View>
              </View>
            </View>

            <View style={styles.sectionContentGraph}>
              <PieChart
                donut
                data={fleetStatsPieChart}
                radius={55}
                innerRadius={28}
                innerCircleBorderWidth={1}
                innerCircleBorderColor={"gray"}
                innerCircleColor={"#f8f9fa"}
              />
            </View>
          </View>
        </View>

        <View style={[styles.dashBoardSection, styles.dashboardCard]}>
          <View style={styles.dashBoardSectionTitle}>
            <Text style={styles.dashBoardSectionTitleText}>Insurance</Text>
          </View>

          <View style={styles.dashboardRow}>
            <View
              style={[
                styles.graphLabelsContainer,
                styles.graphLabelsContainerWide,
              ]}
            >
              <View style={styles.graphLabel}>
                <View
                  style={[styles.graphLabelColor, { backgroundColor: "green" }]}
                />
                <Text style={styles.graphLabelText}>
                  {insuranceStats?.active_insurances_count} Active
                </Text>
              </View>

              <View style={styles.graphLabel}>
                <View
                  style={[
                    styles.graphLabelColor,
                    { backgroundColor: "orange" },
                  ]}
                />
                <Text style={styles.graphLabelText}>
                  {insuranceStats?.insurances_close_to_expiry_count} Close to
                  Expiring
                </Text>
              </View>

              <View style={styles.graphLabel}>
                <View
                  style={[styles.graphLabelColor, { backgroundColor: "red" }]}
                />
                <Text style={styles.graphLabelText}>
                  {insuranceStats?.expired_insurances_count} Expired
                </Text>
              </View>
            </View>

            <PieChart
              donut
              data={cofPieChart}
              radius={55}
              innerRadius={28}
              innerCircleBorderWidth={1}
              innerCircleBorderColor={"gray"}
              innerCircleColor={"#f8f9fa"}
            />
          </View>
        </View>

        <View style={[styles.dashBoardSection, styles.dashboardCard]}>
          <View style={styles.dashBoardSectionTitle}>
            <Text style={styles.dashBoardSectionTitleText}>COF</Text>
          </View>

          <View style={styles.dashboardRow}>
            <View
              style={[
                styles.graphLabelsContainer,
                styles.graphLabelsContainerWide,
              ]}
            >
              <View style={styles.graphLabel}>
                <View
                  style={[styles.graphLabelColor, { backgroundColor: "green" }]}
                />
                <Text style={styles.graphLabelText}>
                  {cofStats?.active_cofs_count} Active
                </Text>
              </View>

              <View style={styles.graphLabel}>
                <View
                  style={[
                    styles.graphLabelColor,
                    { backgroundColor: "orange" },
                  ]}
                />
                <Text style={styles.graphLabelText}>
                  {cofStats?.cofs_close_to_expiry_count} Close to Expiring
                </Text>
              </View>

              <View style={styles.graphLabel}>
                <View
                  style={[styles.graphLabelColor, { backgroundColor: "red" }]}
                />
                <Text style={styles.graphLabelText}>
                  {cofStats?.expired_cofs_count} Expired
                </Text>
              </View>
            </View>

            <PieChart
              donut
              data={cofPieChart}
              radius={55}
              innerRadius={28}
              innerCircleBorderWidth={1}
              innerCircleBorderColor={"gray"}
              innerCircleColor={"#f8f9fa"}
            />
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

          <View style={[styles.dashBoardSectionContent, { flex: 1 }]}>
            <FlatList
              data={projectStats}
              renderItem={renderProjectStats}
              keyExtractor={(item) =>
                item?.id?.toString() || Math.random().toString()
              }
              style={styles.projectList}
            />
          </View>
        </View>
      </View>

      <View style={styles.table}>
        <View style={styles.headerRow}>
          <Text style={[styles.headerCell, styles.wideHeaderCell]}>Car</Text>
          <Text style={[styles.headerCell, styles.thinHeaderCell]}>Reg No</Text>
          <Text style={[styles.headerCell, styles.thinHeaderCell]}>
            Project
          </Text>
          <Text style={[styles.headerCell, styles.wideHeaderCell]}>Driver</Text>
          <Text style={[styles.headerCell, styles.thinHeaderCell]}>COF DR</Text>
          <Text style={[styles.headerCell, styles.thinHeaderCell]}>
            Insur DR
          </Text>
          <Text style={[styles.headerCell, styles.thinHeaderCell]}>Issues</Text>
          <Text style={[styles.headerCell, styles.thinHeaderCell]}>
            C Mileage
          </Text>
          <Text style={[styles.headerCell, styles.thinHeaderCell]}>
            S Mileage
          </Text>
          <Text style={styles.actionCell}></Text>
        </View>

        <FlatList
          data={cars}
          renderItem={renderItem}
          keyExtractor={(item: CarDetails) => item.id?.toString() ?? "unknown"}
          style={styles.listStyle}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flex: 1,
    width: screenWidth * 0.9,
    height: screenHeight * 0.9,
    alignItems: "center",
    justifyContent: "flex-start",
    paddingVertical: 8,
  },

  dashboardContainer: {
    flexDirection: "row",
    width: "100%",
    height: 170,
    alignItems: "stretch",
    justifyContent: "space-between",
    marginBottom: 10,
    columnGap: 10,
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

  dashboardCard: {
    flex: 0.9,
  },

  dashBoardSectionTitle: {
    width: "100%",
    height: 28,
    justifyContent: "center",
    marginBottom: 6,
  },

  dashBoardSectionTitleText: {
    fontSize: 18,
    color: "#2B3856",
    fontWeight: "500",
  },

  dashBoardSectionContent: {
    flexDirection: "row",
    width: "100%",
    flex: 1,
  },

  sectionContentMainItem: {
    width: "30%",
    alignItems: "center",
    justifyContent: "center",
  },

  contentMainItemContent: {
    width: "100%",
    height: 80,
    alignItems: "center",
    justifyContent: "center",
  },

  contentMainItemContentText: {
    fontSize: 52,
    color: "#8DA399",
    fontWeight: "600",
  },

  contentMainItemTitle: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
  },

  contentMainItemTitleText: {
    fontSize: 12,
    color: "#555",
    fontWeight: "400",
  },

  sectionContentSubItems: {
    width: "30%",
    justifyContent: "center",
  },

  sectionContentSubItem: {
    height: "50%",
    justifyContent: "center",
    alignItems: "center",
  },

  sectionContentSubItemTitle: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
  },

  contentSubItemTitleText: {
    fontSize: 10,
    color: "#555",
    fontWeight: "400",
  },

  sectionContentSubItemContent: {
    width: "100%",
    height: 35,
    alignItems: "center",
    justifyContent: "center",
  },

  contentSubItemContentText: {
    fontSize: 24,
    fontWeight: "500",
  },

  sectionContentGraph: {
    width: "40%",
    alignItems: "center",
    justifyContent: "center",
  },

  dashboardRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    columnGap: 10,
  },

  graphLabelsContainer: {
    width: "55%",
    alignItems: "flex-start",
    justifyContent: "center",
    rowGap: 6,
  },

  graphLabelsContainerWide: {
    flex: 1.2,
  },

  graphLabel: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 6,
  },

  graphLabelColor: {
    width: 14,
    height: 10,
    borderRadius: 10,
  },

  graphLabelText: {
    fontSize: 11.5,
    color: "#4b5563",
  },

  projectList: {
    width: "100%",
    backgroundColor: "#eef2f1",
    borderRadius: 12,
    padding: 4,
  },

  projectStatCard: {
    borderRadius: 12,
    padding: 8,
    marginBottom: 4,
    backgroundColor: "#ffffff",
    borderWidth: 1,
    borderColor: "#e5e7eb",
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

export default CarsScreen;
