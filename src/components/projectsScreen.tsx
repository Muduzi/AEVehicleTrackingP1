import { Feather } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  Dimensions,
  FlatList,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  View
} from "react-native";
import { Text } from "react-native-gesture-handler";
import api from "./api";

const diemensions = Dimensions.get("screen");
const screenWidth = diemensions.width;
const screenHeight = diemensions.height;

type Leader = {
  user_name?: string;
  email?: string;
  is_active?: boolean;
  id?: number;
  created_at?: string;
};

type SubProject = {
  name?: string;
  description?: string;
  leader_id?: number;
  status?: boolean;
  start?: string;
  end?: string;
  parent_id?: number;
  leader?: Leader;
  id?: number;
  created_at?: string;
  updated_at?: string;
};

type Project = {
  name?: string;
  description?: string;
  leader_id?: number;
  status?: boolean;
  start?: string;
  end?: string;
  leader: Leader;
  sub_project?: SubProject[];
  id?: number;
  created_at?: string;
  updated_at?: string;
};

type ProjectStat = {
  name?: string;
  description?: string;
  leader_id: 0;
  status: true;
  start?: string;
  end?: string;
  leader: Leader;
  sub_project: [
    {
      name?: string;
      description?: string;
      leader_id: 0;
      status: true;
      start?: string;
      end?: string;
      leader: {
        user_name?: string;
        email?: string;
        is_active: true;
        id: 0;
        created_at?: string;
      };
      sub_project: [];
      id: 0;
      created_at?: string;
      updated_at?: string;
    },
  ];
  id: 0;
  created_at?: string;
  updated_at?: string;
  total_cars?: number;
  cars_on_breakdown?: number;
};

type ProjectVehicles = {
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
  service_expenditure_month?: number;
  service_expenditure_year?: number;
  total_breakdowns_month?: number;
  total_breakdowns_year?: number;
};

const ProjectScreen = () => {
  const [projects, setProjects] = useState<Project[]>();
  const [projectStats, setProjectStats] = useState<ProjectStat[]>();
  const [selectedProject, setSelectedProject] = useState<ProjectStat>();
  const [projectVehicles, setProjectVehicles] = useState<ProjectVehicles[]>();
  const [loading, setLoading] = useState(true);
  const [loadingVehicles, setLoadingVehicles] = useState(false);

  const getProjects = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/statistics/all_project_stats`);
      const projectStatsData = Array.isArray(response.data)
        ? response.data
        : [];

      setProjectStats(projectStatsData);
      setSelectedProject(projectStatsData[0]);
    } catch (error) {
      console.log(`failed to load projects: ${error}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getProjects();
  }, []);

  useEffect(() => {
    if (selectedProject?.id) {
      getSelectedProject(selectedProject.id);
    }
  }, [selectedProject]);

  const getSelectedProject = async (id: number) => {
    const selectedProjectData = projectStats?.find(
      (projectStat) => projectStat.id === id,
    );
    setSelectedProject(selectedProjectData);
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
  };

  const renderProjectList = ({ item }: { item: ProjectStat }) => {
    const isSelected = selectedProject?.id === item.id;
    return (
      <TouchableOpacity
        style={[
          projectsListItem,
          isSelected && {
            backgroundColor: "#c9d4db",
            borderColor: "#d6dbe7",
            borderWidth: 2,
          },
        ]}
        onPress={() => getSelectedProject(item.id || 0)}
      >
        <View style={projectsListItemTitle}>
          <Text
            style={[
              projectsListItemTitleText,
              isSelected && { color: "#1976d2" },
            ]}
          >
            {item.name}
          </Text>
        </View>
        <View style={projectsListItemManager}>
          <Text style={projectsListItemManagerLabel}>
            <Feather name="user" size={12} color="gray" />
            Manager:
          </Text>
          <Text style={projectsListItemManagerContent}>
            {item.leader?.user_name}
          </Text>
        </View>
        <View style={projectsListItemOverview}>
          <View style={projectsListItemOverviewItem}>
            <View style={projectsListItemOverviewItemContent}>
              <Text style={projectsListItemOverviewItemContentText}>
                {item?.total_cars || 0}
              </Text>
              <Feather name="truck" size={17} color="#212529" />
            </View>
            <View style={projectsListItemOverviewItemLabel}>
              <Text style={projectsListItemOverviewItemLabelText}>
                Vehicles
              </Text>
            </View>
          </View>
          <View style={projectsListItemOverviewItem}>
            <View style={projectsListItemOverviewItemContent}>
              <Text style={projectsListItemOverviewItemContentText}>
                {projectVehicles?.filter((v) => v.driver?.user?.user_name)
                  .length || 0}
              </Text>
              <Feather name="users" size={17} color="#212529" />
            </View>
            <View style={projectsListItemOverviewItemLabel}>
              <Text style={projectsListItemOverviewItemLabelText}>
                Assigned
              </Text>
            </View>
          </View>
          <View style={projectsListItemOverviewItem}>
            <View style={projectsListItemOverviewItemContent}>
              <Text style={projectsListItemOverviewItemContentText}>
                {projectVehicles?.reduce(
                  (sum, v) => sum + (v.issues_count || 0),
                  0,
                ) || 0}
              </Text>
              <Feather name="tool" size={17} color="#212529" />
            </View>
            <View style={projectsListItemOverviewItemLabel}>
              <Text style={projectsListItemOverviewItemLabelText}>Issues</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderProjectVehicles = (item: ProjectVehicles) => {
    const getStatusColor = (status: boolean | undefined) => {
      return status ? "#28a745" : "#dc3545"; // green for active, red for inactive
    };

    const formatCurrency = (amount: number | undefined) => {
      return amount ? `MWK${amount.toLocaleString()}` : "MWK0";
    };

    return (
      <View style={vehiclesBodyRow}>
        <View style={vehiclesBodyCell}>
          <Text style={{ fontWeight: "500" }}>
            {item.registration_number || "N/A"}
          </Text>
        </View>
        <View style={vehiclesBodyCell}>
          <Text>{item.driver?.user?.user_name || "Unassigned"}</Text>
        </View>
        <View style={vehiclesBodyCell}>
          <View
            style={{
              backgroundColor: getStatusColor(item.status),
              paddingHorizontal: 8,
              paddingVertical: 4,
              borderRadius: 12,
              alignSelf: "flex-start",
            }}
          >
            <Text style={{ color: "white", fontSize: 12, fontWeight: "500" }}>
              {item.status ? "Active" : "Inactive"}
            </Text>
          </View>
        </View>
        <View style={vehiclesBodyCell}>
          <Text
            style={{
              color:
                item.issues_count && item.issues_count > 3
                  ? "#dc3545"
                  : "#212529",
            }}
          >
            {item.issues_count || 0}
          </Text>
        </View>
        <View style={vehiclesBodyCell}>
          <Text>{item.total_breakdowns_year || 0}</Text>
        </View>
        <View style={vehiclesBodyCell}>
          <Text style={{ fontWeight: "500" }}>
            {formatCurrency(item.service_expenditure_year)}
          </Text>
        </View>
      </View>
    );
  };

  const {
    subContainer,
    projectsList,
    projectsListItem,
    projectsListItemTitle,
    projectsListItemTitleText,
    projectsListItemManager,
    projectsListItemManagerLabel,
    projectsListItemManagerContent,
    projectsListItemOverview,
    projectsListItemOverviewItem,
    projectsListItemOverviewItemContent,
    projectsListItemOverviewItemContentText,
    projectsListItemOverviewItemLabel,
    projectsListItemOverviewItemLabelText,
    projectDetailsContainer,
    project,
    projectName,
    projectNameText,
    projectManager,
    projectManagerLabel,
    projectManagerContent,
    projectDescription,
    projectDescriptionText,
    sectionTitle,
    sectionTitleText,
    projectVehiclesList,
    vehiclesHeaderRow,
    vehiclesHeaderCell,
    vehiclesBody,
    vehiclesBodyRow,
    vehiclesBodyCell,
  } = styles;

  return (
    <View style={subContainer}>
      {loading ? (
        <View
          style={[
            projectsList,
            { justifyContent: "center", alignItems: "center" },
          ]}
        >
          <Text style={{ fontSize: 16, color: "#666" }}>
            Loading projects...
          </Text>
        </View>
      ) : (
        <FlatList
          data={projectStats}
          renderItem={renderProjectList}
          keyExtractor={(item, index) =>
            item?.id?.toString() || index.toString()
          }
          contentContainerStyle={projectsList}
        />
      )}

      {selectedProject ? (
        <ScrollView
          showsHorizontalScrollIndicator={false}
          showsVerticalScrollIndicator={false}
          nestedScrollEnabled={true}
          style={{
            flex: 2,
            height: Dimensions.get("window").height - 100,
          }}
          contentContainerStyle={project}
        >
          <View style={projectDetailsContainer}>
            <View style={projectName}>
              <Text style={projectNameText}>{selectedProject.name}</Text>
            </View>
            <View style={projectManager}>
              <Text style={projectManagerLabel}>
                <Feather name="user" size={12} color="gray" />
                Manager:
              </Text>
              <Text style={projectManagerContent}>
                {selectedProject.leader?.user_name || "Not assigned"}
              </Text>
            </View>
            <View style={projectDescription}>
              <Text style={[projectDescriptionText]}>
                {selectedProject.description || "No description available"}
              </Text>
            </View>
          </View>
          <View style={sectionTitle}>
            <Text style={sectionTitleText}>Fleet Overview</Text>
          </View>
          <View style={projectVehiclesList}>
            <View style={vehiclesHeaderRow}>
              <View style={vehiclesHeaderCell}>Registration</View>
              <View style={vehiclesHeaderCell}>Driver</View>
              <View style={vehiclesHeaderCell}>Status</View>
              <View style={vehiclesHeaderCell}>Issues</View>
              <View style={vehiclesHeaderCell}>Breakdowns</View>
              <View style={vehiclesHeaderCell}>Service Cost</View>
            </View>
            {loadingVehicles ? (
              <View style={vehiclesBodyRow}>
                <Text
                  style={[vehiclesBodyCell, { textAlign: "center", flex: 1 }]}
                >
                  Loading vehicle data...
                </Text>
              </View>
            ) : projectVehicles && projectVehicles.length > 0 ? (
              <FlatList
                data={projectVehicles}
                renderItem={({ item }) => renderProjectVehicles(item)}
                keyExtractor={(item, index) =>
                  item?.id?.toString() || index.toString()
                }
                style={{ width: "100%" }}
                contentContainerStyle={vehiclesBody}
              />
            ) : (
              <View style={vehiclesBodyRow}>
                <Text
                  style={[vehiclesBodyCell, { textAlign: "center", flex: 1 }]}
                >
                  No vehicles assigned to this project
                </Text>
              </View>
            )}
          </View>
        </ScrollView>
      ) : (
        <View
          style={[
            projectDetailsContainer,
            { justifyContent: "center", alignItems: "center" },
          ]}
        >
          <Text style={{ fontSize: 16, color: "#666" }}>
            Select a project to view details
          </Text>
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flexGrow: 1,
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "stretch",
    justifyContent: "flex-start",
    position: "relative",
    width: screenWidth - screenWidth * (8 / 100),
    // gap: 15,
    padding: 0,
    backgroundColor: "transparent",
    // borderWidth: 1,
  },

  projectsList: {
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    position: "relative",
    rowGap: 10,
    width: 360,
    height: 450,
    padding: 10,
    backgroundColor: "white",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  projectsListItem: {
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    rowGap: 20,
    position: "relative",
    width: 340,
    height: 120,
    paddingVertical: 5,
    paddingHorizontal: 5,
    borderRadius: 10,
    backgroundColor: "#f8f9fa",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  projectsListItemTitle: {
    flex: 0.3,
    alignItems: "flex-start",
    justifyContent: "center",
    width: "100%",
    // backgroundColor: "orange",
  },
  projectsListItemTitleText: {
    color: "#212529",
    fontSize: 20,
    fontWeight: 400,
    // fontFamily: "sans-serif",
  },

  projectsListItemManager: {
    flex: 0.2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    columnGap: 5,
    width: "100%",
    // backgroundColor: "purple",
  },
  projectsListItemManagerLabel: {
    color: "gray",
    fontSize: 13,
    fontWeight: 400,
    fontFamily: "sans-serif",
  },
  projectsListItemManagerContent: {
    color: "#212529",
    fontSize: 13,
    fontWeight: 400,
    fontFamily: "sans-serif",
  },
  projectsListItemOverview: {
    flex: 0.2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    width: "100%",
    // backgroundColor: "green",
  },
  projectsListItemOverviewItem: {
    flex: 0.32,
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "center",
    height: 40,
    paddingVertical: 5,
    backgroundColor: "#E4E6EB",
    borderRadius: 10,
  },
  projectsListItemOverviewItemContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    columnGap: 5,
    width: "auto",
    height: 23,
    borderRadius: 0,
    marginLeft: 10,
    // backgroundColor: "purple",
  },

  projectsListItemOverviewItemContentText: {
    color: "#212529",
    fontSize: 20,
  },
  projectsListItemOverviewItemLabel: {
    alignItems: "flex-start",
    justifyContent: "center",
    width: "auto",
    marginLeft: 10,
    // backgroundColor: "red",
  },
  projectsListItemOverviewItemLabelText: {
    color: "gray",
    fontSize: 10,
    fontWeight: 400,
    fontFamily: "sans-serif",
  },

  projectDetailsContainer: {
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    position: "relative",
    rowGap: 10,
    width: 850,
    height: 250,
    padding: 10,
    backgroundColor: "#f8f9fa",
    borderRadius: 10,
  },

  project: {
    flexGrow: 1,
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    position: "relative",
    rowGap: 20,
    padding: 10,
    marginLeft: 10,
    backgroundColor: "white",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderRadius: 10,
  },

  projectName: {
    flex: 0.2,
    alignItems: "flex-start",
    justifyContent: "center",
    width: "100%",
  },
  projectNameText: {
    color: "#2B3856",
    fontSize: 19,
    fontWeight: 500,
  },
  projectManager: {
    flex: 0.2,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    columnGap: 5,
    width: "100%",
  },
  projectManagerLabel: {
    color: "gray",
  },
  projectManagerContent: {
    color: "#2B3856",
  },
  projectDescription: {
    flex: 0.6,
    alignItems: "flex-start",
    justifyContent: "flex-start",
    width: "100%",
    padding: 2,
    borderRadius: 10,
  },
  projectDescriptionText: {
    color: "gray",
    fontSize: 13,
    fontWeight: 400,
    fontFamily: "sans-serif",
  },

  sectionTitle: {
    flex: 0.2,
    alignItems: "flex-start",
    justifyContent: "center",
    width: "100%",
    marginTop: 15,
    marginBottom: 6,
  },
  sectionTitleText: {
    color: "#2B3856",
    fontSize: 15,
    fontWeight: 500,
  },

  projectVehiclesList: {
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    position: "relative",
    width: "100%",
    height: 260,
    borderRadius: 10,
  },
  vehiclesHeaderRow: {
    flex: 0.1,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    columnGap: 5,
    width: "100%",
    backgroundColor: "#E4E6EB",
    borderRadius: 10,
    borderBottomStartRadius: 0,
    borderBottomEndRadius: 0,
    padding: 1,
    textAlignVertical: "center",
  },
  vehiclesHeaderCell: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    backgroundColor: "#E4E6EB",
    borderRadius: 12,
    fontSize: 14,
    fontWeight: 400,
    color: "#2B3856",
    marginLeft: 2,
  },
  vehiclesBody: {
    flex: 1,
    width: "100%",
    backgroundColor: "#f8f9fa",
    borderRadius: 10,
    borderTopStartRadius: 0,
    borderTopEndRadius: 0,
    padding: 5,
    overflowY: "auto",
  },
  vehiclesBodyRow: {
    flexDirection: "row",
    alignItems: "center",
    width: "100%",
    height: 30,
  },
  vehiclesBodyCell: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    width: "auto",
    height: "100%",
    color: "gray",
    fontSize: 13,
    paddingHorizontal: 5,
    paddingVertical: 5,
  },
});
export default ProjectScreen;
