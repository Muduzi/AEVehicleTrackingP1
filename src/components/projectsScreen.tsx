// ...existing code...
import { Feather } from "@expo/vector-icons";
import { useCallback, useEffect, useState } from "react";
import {
  Dimensions,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import api from "./api";

const diemensions = Dimensions.get("screen");
const screenWidth = diemensions.width;
const screenHeight = diemensions.height;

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
  sub_project?: SubProject[];
  id?: number;
  created_at?: string;
  updated_at?: string;
};

type SubProject = {
  name?: string;
  description?: string;
  leader_id?: number;
  status?: boolean;
  start?: string;
  end?: string;
  parent_id?: number;
  leader?: User;
  id?: number;
  created_at?: string;
  updated_at?: string;
};

type ProjectStat = {
  name?: string;
  description?: string;
  leader_id?: number;
  status?: boolean;
  start?: string;
  end?: string;
  leader?: User;
  sub_project?: SubProject[];
  id?: number;
  created_at?: string;
  updated_at?: string;
  total_cars?: number;
  cars_on_breakdown?: number;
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

type Driver = {
  car_details_id?: number;
  user_id?: number;
  mileage_unit?: string;
  mileage_first_used?: number;
  mileage_last_used?: number;
  last_used?: string;
  id?: number;
  user: User;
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
  driver: Driver;
  issues_count?: number;
  mileage_since_last_service?: number;
  cof_days_remaining?: number;
  insurance_days_remaining?: number;
  id?: number;
  created_at?: string;
  service_expenditure_month?: number;
  service_expenditure_year?: number;
  total_breakdowns_month?: number;
  total_breakdowns_year?: number;
};

const ProjectScreen = () => {
  const [projectStats, setProjectStats] = useState<ProjectStat[]>([]);
  const [selectedProject, setSelectedProject] = useState<ProjectStat | null>(
    null,
  );
  const [projectVehicles, setProjectVehicles] = useState<CarDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingVehicles, setLoadingVehicles] = useState(false);

  const getSelectedProject = useCallback(
    async (id: number, projectData: ProjectStat) => {
      setSelectedProject(projectData);
      try {
        setLoadingVehicles(true);
        const response = await api.get(
          `/statistics/project_expenditure_on_each_car/${id}`,
        );
        setProjectVehicles(Array.isArray(response.data) ? response.data : []);
      } catch (error) {
        console.log(`failed to get project details: ${error}`);
        setProjectVehicles([]);
      } finally {
        setLoadingVehicles(false);
      }
    },
    [],
  );

  useEffect(() => {
    const getProjects = async () => {
      try {
        setLoading(true);
        const response = await api.get(`/statistics/all_project_stats`);
        const projectStatsData = Array.isArray(response.data)
          ? response.data
          : [];

        setProjectStats(projectStatsData);

        if (projectStatsData[0]?.id) {
          await getSelectedProject(projectStatsData[0].id, projectStatsData[0]);
        }
      } catch (error) {
        console.log(`failed to load projects: ${error}`);
      } finally {
        setLoading(false);
      }
    };
    getProjects();
  }, [getSelectedProject]);

  const assignCount = projectVehicles.filter(
    (v) => v.driver?.user?.user_name,
  ).length;

  const issuesTotal = projectVehicles.reduce(
    (sum, v) => sum + (v.issues_count || 0),
    0,
  );

  const renderProjectList = ({ item }: { item: ProjectStat }) => {
    const isSelected = selectedProject?.id === item.id;

    return (
      <TouchableOpacity
        style={[
          styles.projectsListItem,
          isSelected && styles.projectsListItemSelected,
        ]}
        onPress={() => getSelectedProject(item.id || 0, item)}
      >
        <View style={styles.projectsListItemTitle}>
          <Text
            style={[
              styles.projectsListItemTitleText,
              isSelected && styles.projectsListItemTitleTextSelected,
            ]}
          >
            {item.name}
          </Text>
        </View>

        <View style={styles.projectsListItemManager}>
          <Text style={styles.projectsListItemManagerLabel}>Manager:</Text>
          <Text style={styles.projectsListItemManagerContent}>
            {item.leader?.user_name || "Unassigned"}
          </Text>
        </View>

        <View style={styles.projectsListItemOverview}>
          <View style={styles.projectsListItemOverviewItem}>
            <View style={styles.projectsListItemOverviewItemContent}>
              <Text style={styles.projectsListItemOverviewItemContentText}>
                {item?.total_cars || 0}
              </Text>
              <Feather name="truck" size={14} color="#64748B" />
            </View>
            <Text style={styles.projectsListItemOverviewItemLabelText}>
              Vehicles
            </Text>
          </View>

          <View style={styles.projectsListItemOverviewItem}>
            <View style={styles.projectsListItemOverviewItemContent}>
              <Text style={styles.projectsListItemOverviewItemContentText}>
                {assignCount || 0}
              </Text>
              <Feather name="users" size={14} color="#64748B" />
            </View>
            <Text style={styles.projectsListItemOverviewItemLabelText}>
              Assigned
            </Text>
          </View>

          <View style={styles.projectsListItemOverviewItem}>
            <View style={styles.projectsListItemOverviewItemContent}>
              <Text style={styles.projectsListItemOverviewItemContentText}>
                {issuesTotal || 0}
              </Text>
              <Feather name="tool" size={14} color="#64748B" />
            </View>
            <Text style={styles.projectsListItemOverviewItemLabelText}>
              Issues
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderProjectVehicles = ({ item }: { item: CarDetails }) => {
    const getStatusColor = (status: boolean | undefined) => {
      return status ? "#E8F7EE" : "#FDECEC";
    };

    const getStatusTextColor = (status: boolean | undefined) => {
      return status ? "#15803D" : "#B91C1C";
    };

    const formatCurrency = (amount: number | undefined) => {
      return amount ? `MWK${amount.toLocaleString()}` : "MWK0";
    };

    return (
      <View style={styles.itemRow}>
        <Text style={[styles.itemCell, styles.wideItemCell]}>
          {item.registration_number || "N/A"}
        </Text>

        <Text style={[styles.itemCell, styles.wideItemCell]}>
          {item.driver?.user?.user_name || "Unassigned"}
        </Text>

        <View style={[, styles.thinItemCell]}>
          <View
            style={[
              styles.statusPill,
              {
                backgroundColor: getStatusColor(item.status),
                borderColor: getStatusTextColor(item.status),
              },
            ]}
          >
            <Text
              style={[
                styles.statusPillText,
                { color: getStatusTextColor(item.status) },
              ]}
            >
              {item.status ? "Active" : "Inactive"}
            </Text>
          </View>
        </View>

        <Text
          style={[
            styles.itemCell,
            styles.thinItemCell,
            {
              color: (item.issues_count || 0) > 3 ? "#DC2626" : "#475569",
              fontWeight: (item.issues_count || 0) > 3 ? "700" : "500",
            },
          ]}
        >
          {item.issues_count || 0}
        </Text>

        <Text style={[styles.itemCell, styles.thinItemCell]}>
          {item.total_breakdowns_year || 0}
        </Text>

        <Text style={[styles.itemCell, styles.wideItemCell, styles.moneyText]}>
          {formatCurrency(item.service_expenditure_year)}
        </Text>
      </View>
    );
  };

  return (
    <View style={styles.subContainer}>
      {loading ? (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateText}>Loading projects...</Text>
        </View>
      ) : (
        <View style={styles.projectListContainer}>
          <FlatList
            data={projectStats}
            renderItem={renderProjectList}
            keyExtractor={(item, index) =>
              item?.id?.toString() || index.toString()
            }
            contentContainerStyle={styles.projectsList}
            showsVerticalScrollIndicator={false}
          />
        </View>
      )}

      {selectedProject ? (
        <View style={styles.project}>
          <View style={styles.projectDetailsContainer}>
            <View style={styles.projectPrimaryRow}>
              <Text style={styles.projectNameText}>{selectedProject.name}</Text>
            </View>

            <View style={styles.projectMetaRow}>
              <Feather name="user" size={13} color="#64748B" />
              <Text style={styles.projectManagerLabel}>Manager:</Text>
              <Text style={styles.projectManagerContent}>
                {selectedProject.leader?.user_name || "Not assigned"}
              </Text>
            </View>

            <View style={styles.projectDescription}>
              <Text style={styles.projectDescriptionText}>
                {selectedProject.description || "No description available"}
              </Text>
            </View>
          </View>

          <View style={styles.sectionTitle}>
            <Text style={styles.sectionTitleText}>Fleet Overview</Text>
          </View>

          <View style={styles.table}>
            <View style={styles.headerRow}>
              <Text style={[styles.headerCell, styles.wideHeaderCell]}>
                Registration
              </Text>
              <Text style={[styles.headerCell, styles.wideHeaderCell]}>
                Driver
              </Text>
              <Text style={[styles.headerCell, styles.thinHeaderCell]}>
                Status
              </Text>
              <Text style={[styles.headerCell, styles.thinHeaderCell]}>
                Issues
              </Text>
              <Text style={[styles.headerCell, styles.thinHeaderCell]}>
                Breakdowns
              </Text>
              <Text style={[styles.headerCell, styles.wideHeaderCell]}>
                Service Cost
              </Text>
            </View>

            {loadingVehicles ? (
              <View style={styles.itemRow}>
                <Text
                  style={[styles.itemCell, { flex: 1, textAlign: "center" }]}
                >
                  Loading vehicle data...
                </Text>
              </View>
            ) : projectVehicles.length > 0 ? (
              <FlatList
                data={projectVehicles}
                renderItem={renderProjectVehicles}
                keyExtractor={(item, index) =>
                  item?.id?.toString() || index.toString()
                }
                style={styles.listStyle}
                showsVerticalScrollIndicator={false}
              />
            ) : (
              <View style={styles.itemRow}>
                <Text
                  style={[styles.itemCell, { flex: 1, textAlign: "center" }]}
                >
                  No vehicles assigned to this project
                </Text>
              </View>
            )}
          </View>
        </View>
      ) : (
        <View style={styles.emptyStateLarge}>
          <Text style={styles.emptyStateText}>
            Select a project to view details
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "stretch",
    justifyContent: "space-between",
    width: screenWidth * 0.9,
    height: screenHeight * 0.88,
    paddingVertical: 12,
    paddingHorizontal: 12,
    gap: 16,
  },

  projectListContainer: {
    flex: 0.42,
    minWidth: 260,
    maxWidth: 360,
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#DEE7F0",
    borderRadius: 16,
    padding: 10,
  },

  projectsList: {
    paddingVertical: 4,
    gap: 8,
  },

  projectsListItem: {
    width: "100%",
    minHeight: 96,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#e5ebf288",
  },

  projectsListItemSelected: {
    borderColor: "#B9C8DD",
    backgroundColor: "#F6F9FC",
    shadowColor: "#9AA9BE",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.08,
    shadowRadius: 6,
    elevation: 2,
  },

  projectsListItemTitle: {
    width: "100%",
    marginBottom: 6,
  },

  projectsListItemTitleText: {
    color: "#2B3856",
    fontSize: 16,
    fontWeight: "700",
  },

  projectsListItemTitleTextSelected: {
    color: "#29406D",
  },

  projectsListItemManager: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: 6,
    width: "100%",
    marginBottom: 10,
  },

  projectsListItemManagerLabel: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "500",
  },

  projectsListItemManagerContent: {
    color: "#475569",
    fontSize: 12,
    fontWeight: "600",
  },

  projectsListItemOverview: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    width: "100%",
  },

  projectsListItemOverviewItem: {
    flex: 1,
    minHeight: 44,
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 10,
    backgroundColor: "#F7FAFC",
    borderWidth: 1,
    borderColor: "#E9EEF4",
    alignItems: "center",
    justifyContent: "center",
  },

  projectsListItemOverviewItemContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },

  projectsListItemOverviewItemContentText: {
    color: "#2B3856",
    fontSize: 17,
    fontWeight: "700",
  },

  projectsListItemOverviewItemLabelText: {
    color: "#64748B",
    fontSize: 10,
    fontWeight: "500",
    marginTop: 2,
  },

  project: {
    flex: 1,
    minWidth: 420,
    height: "100%",
    gap: 10,
  },

  projectDetailsContainer: {
    width: "100%",
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#E0E9F2",
    borderRadius: 16,
    padding: 14,
  },

  projectPrimaryRow: {
    width: "100%",
    marginBottom: 8,
  },

  projectNameText: {
    color: "#2B3856",
    fontSize: 20,
    fontWeight: "700",
  },

  projectMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    width: "100%",
    marginBottom: 10,
  },

  projectManagerLabel: {
    color: "#64748B",
    fontSize: 12,
    fontWeight: "500",
  },

  projectManagerContent: {
    color: "#334155",
    fontSize: 12,
    fontWeight: "600",
  },

  projectDescription: {
    width: "100%",
    minHeight: 50,
    borderRadius: 10,
    backgroundColor: "#F7FAFC",
    borderWidth: 1,
    borderColor: "#E9EEF4",
    padding: 10,
  },

  projectDescriptionText: {
    color: "#475569",
    fontSize: 12.5,
    lineHeight: 18,
  },

  sectionTitle: {
    width: "100%",
    marginTop: 4,
  },

  sectionTitleText: {
    color: "#2B3856",
    fontSize: 15,
    fontWeight: "700",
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
  statusPill: {
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },

  statusPillText: {
    fontSize: 10.5,
    fontWeight: "700",
    textAlign: "center",
  },

  moneyText: {
    fontWeight: "700",
    color: "#2B3856",
  },

  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E3EAF1",
    borderRadius: 16,
  },

  emptyStateLarge: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E3EAF1",
    borderRadius: 16,
  },

  emptyStateText: {
    color: "#64748B",
    fontSize: 14,
    fontWeight: "600",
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

export default ProjectScreen;
