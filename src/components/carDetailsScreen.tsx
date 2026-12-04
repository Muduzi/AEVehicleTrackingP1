import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Dimensions,
  FlatList,
  Image,
  ScrollView,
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
const isCompact = screenWidth < 900;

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
  leader?: User;
  id?: number;
  created_at?: string;
  updated_at?: string;
};

type Driver = {
  user_id?: number;
  phone1?: string;
  phone2?: string;
  user?: User;
  created_at?: string;
};

type CarDriver = {
  car_details_id?: number;
  driver_id?: number;
  driver?: Driver;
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
  car?: Car;
  project?: Project;
  driver?: CarDriver;
  issues_count?: number;
  mileage_since_last_service?: number;
  cof_duration?: number;
  cof_days_remaining?: number;
  insurance_duration?: number;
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
  provider?: Provider;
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
  car_details?: CarDetails;
  service?: Service;
  id?: number;
  created_at?: string;
};

type image = {
  url: string;
  content_type: string;
  size: number;
  id: number;
  created_at: string;
};

type imageBatch = {
  car_details_id?: number;
  user_id?: number;
  user?: User;
  created_by?: User;
  car_details?: CarDetails;
  images: image[];
  id?: number;
  created_at?: string;
};

const CarDetailsScreen = ({ carId }: { carId: number }) => {
  const router = useRouter();

  const [carDetails, setCarDetails] = useState<CarDetails | null>(null);
  const [driver, setDriver] = useState<CarDriver | null>(null);
  const [issues, setIssues] = useState<Issue[]>([]);

  const [carImageList, setCarImageList] = useState<imageBatch[]>([]);
  const [viewBatch, setViewBatch] = useState<imageBatch | null>(null);
  const [viewImageCurrentImage, setViewImageCurrentImage] = useState<number>(0);
  const [addImageModal, setAddImageModal] = useState<boolean>(false);

  const viewImageScroll = useRef<FlatList>(null);
  const uriPath = "http://localhost:8000";

  const getCarDetails = async (id: number) => {
    try {
      const response = await api.get(`/car_details/this_car/${id}/`);
      const data = response.data as CarDetails;
      setCarDetails(data);

      if (data?.id) {
        getDriver(data.id);
      }
    } catch (error) {
      alert(`Error fetching car details:, ${error}`);
    }
  };

  const getDriver = async (id: number) => {
    try {
      const response = await api.get(`/driver/by_car_details/${id}`);
      setDriver(response.data || null);
    } catch (error) {
      console.log(`failed to get the driver: ${error}`);
    }
  };

  const getCarsIssues = async (id: number) => {
    try {
      const response = await api.get(`/reported_issue/by_car/${id}`);
      setIssues(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      alert(`Error fetching car issues:", ${error}`);
      setIssues([]);
    }
  };

  const viewImageScrollLeft = () => {
    setViewImageCurrentImage((currentIndex) => Math.max(currentIndex - 1, 0));
  };

  const viewImageScrollRight = () => {
    const lastImageIndex = (viewBatch?.images?.length ?? 0) - 1;
    setViewImageCurrentImage((currentIndex) =>
      Math.min(currentIndex + 1, Math.max(lastImageIndex, 0)),
    );
  };

  const currentMainImage =
    viewBatch?.images?.[viewImageCurrentImage]?.url || null;

  const getCarImages = async (id: number) => {
    try {
      const response = await api.get(
        `/car_details/car_image_library/details_id/`,
        {
          params: { details_id: id },
        },
      );

      const batches = response.data || [];
      setCarImageList(batches);
      setViewBatch(batches[0] || null);

      setViewImageCurrentImage(0);
    } catch (error) {
      alert(`Failed to get images: ${error}`);
    }
  };

  useEffect(() => {
    if (!carId) return;

    getCarDetails(carId);
    getCarsIssues(carId);
    getCarImages(carId);
  }, [carId]);

  const issuesStats = useMemo(() => {
    const pending_issues = issues.filter((issue) => !issue.service).length;
    const closed_issues = issues.length - pending_issues;

    return {
      total_issues: issues.length,
      pending_issues,
      closed_issues,
    };
  }, [issues]);

  const issueChartData = useMemo(
    () => [
      {
        value: issuesStats.pending_issues || 0,
        label: "Pending",
        color: "#64748b",
      },
      {
        value: issuesStats.closed_issues || 0,
        label: "Closed",
        color: "#22c55e",
      },
    ],
    [issuesStats],
  );

  const cofDaysLeft = Math.max(
    Number(carDetails?.cof_days_remaining || 0),
    0,
  );
  const insuranceDaysLeft = Math.max(
    Number(carDetails?.insurance_days_remaining || 0),
    0,
  );
  const cofDaysUsed = Math.max(
    Number(carDetails?.cof_duration || 0) - cofDaysLeft,
    0,
  );
  const insuranceDaysUsed = Math.max(
    Number(carDetails?.insurance_duration || 0) - insuranceDaysLeft,
    0,
  );

  const cofDaysLeftPieChart = [
    {
      value: cofDaysLeft,
      color: "#e2e8f0",
      label: "Remaining",
    },
    {
      value: Math.max(cofDaysUsed, 0),
      color: "#2B3856",
      label: "Used",
    },
  ];

  const insuranceDaysLeftPieChart = [
    {
      value: insuranceDaysLeft,
      color: "#e2e8f0",
      label: "Remaining",
    },
    {
      value: Math.max(insuranceDaysUsed, 0),
      color: "#2B3856",
      label: "Used",
    },
  ];

  const gotoCarDetailsForm = () => {
    router.push({
      pathname: "../editCarDetails/[id]",
      params: { id: carId },
    });
  };

  const renderIssueRow = ({ item }: { item: Issue }) => {
    const getPriorityStyle = (score?: number) => {
      if (score === 3) return { backgroundColor: "#7c3aed" };
      if (score === 2) return { backgroundColor: "#f59e0b" };
      if (score === 1) return { backgroundColor: "#ef4444" };
      return { backgroundColor: "#64748b" };
    };

    return (
      <View style={styles.itemRow}>
        <Text style={[styles.itemCell, styles.dateCell]}>
          {item.created_at?.split("T")[0] || "N/A"}
        </Text>

        <Text style={[styles.itemCell, styles.issueCell]}>
          {item.issue || "N/A"}
        </Text>

        <Text style={[styles.itemCell, styles.descriptionCell]}>
          {item.description || "N/A"}
        </Text>

        <Text
          style={[
            styles.itemCell,
            styles.scoreCell,
            styles.priorityCell,
            getPriorityStyle(item.score),
          ]}
        >
          {item.score ?? 0}
        </Text>

        <Text style={[styles.itemCell, styles.statusCell]}>
          {item.service ? "Closed" : "Pending"}
        </Text>
      </View>
    );
  };

  return (
    <ScrollView
      style={styles.subContainer}
      contentContainerStyle={styles.contentContainer}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.layout, isCompact && styles.layoutCompact]}>
        <View style={styles.leftPanel}>
          <View style={styles.imageCard}>
            <View style={styles.imageWrap}>
              {currentMainImage ? (
                <Image
                  source={{ uri: `${uriPath}${currentMainImage}` }}
                  style={styles.image}
                  resizeMode="cover"
                />
              ) : (
                <Image
                  source={require("../assets/toyotaHilux.jpeg")}
                  style={styles.image}
                  resizeMode="cover"
                />
              )}
            </View>

            <View style={styles.imageControls}>
              <TouchableOpacity
                onPress={viewImageScrollLeft}
                style={styles.controlButton}
              >
                <Feather name="chevron-left" size={18} color="#0f172a" />
              </TouchableOpacity>

              <View style={styles.imageCounter}>
                <Text style={styles.imageCounterText}>
                  {viewBatch?.images?.length ? viewImageCurrentImage + 1 : 0} /{" "}
                  {viewBatch?.images?.length ?? 0}
                </Text>
              </View>

              <TouchableOpacity
                onPress={viewImageScrollRight}
                style={styles.controlButton}
              >
                <Feather name="chevron-right" size={18} color="#0f172a" />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.cardTitle}>Vehicle Snapshot</Text>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Reg No</Text>
              <Text style={styles.infoValue}>
                {carDetails?.registration_number || "N/A"}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Project</Text>
              <Text style={styles.infoValue}>
                {carDetails?.project?.name || "N/A"}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Driver</Text>
              <Text style={styles.infoValue}>
                {carDetails?.driver?.driver?.user?.user_name ||
                  driver?.driver?.user?.user_name ||
                  "N/A"}
              </Text>
            </View>

            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Status</Text>
              <Text style={styles.infoValue}>
                {carDetails?.status ? "Active" : "Inactive"}
              </Text>
            </View>

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={gotoCarDetailsForm}
            >
              <Feather name="edit-2" size={14} color="#ffffff" />
              <Text style={styles.primaryButtonText}>Edit Details</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.metricGrid}>
            <View style={styles.metricCard}>
              <View style={styles.metricHeader}>
                <Text style={styles.metricTitle}>COF</Text>
                <Text style={styles.metricMeta}>{cofDaysLeft || 0} days</Text>
              </View>

              <View style={styles.metricBody}>
                <View style={styles.metricValueWrap}>
                  <Text style={styles.metricValue}>{cofDaysLeft || 0}</Text>
                  <Text style={styles.metricDelta}>-{cofDaysUsed || 0}</Text>
                </View>

                <PieChart
                  donut
                  data={cofDaysLeftPieChart}
                  radius={30}
                  innerRadius={18}
                  innerCircleColor="#f8fafc"
                  innerCircleBorderWidth={1}
                  innerCircleBorderColor="#dfe7f2"
                />
              </View>
            </View>

            <View style={styles.metricCard}>
              <View style={styles.metricHeader}>
                <Text style={styles.metricTitle}>Insurance</Text>
                <Text style={styles.metricMeta}>
                  {insuranceDaysLeft || 0} days
                </Text>
              </View>

              <View style={styles.metricBody}>
                <View style={styles.metricValueWrap}>
                  <Text style={styles.metricValue}>
                    {insuranceDaysLeft || 0}
                  </Text>
                  <Text style={styles.metricDelta}>
                    -{insuranceDaysUsed || 0}
                  </Text>
                </View>

                <PieChart
                  donut
                  data={insuranceDaysLeftPieChart}
                  radius={30}
                  innerRadius={18}
                  innerCircleColor="#f8fafc"
                  innerCircleBorderWidth={1}
                  innerCircleBorderColor="#dfe7f2"
                />
              </View>
            </View>
          </View>

          <View style={styles.mileageCard}>
            <Text style={styles.cardTitle}>Mileage</Text>

            <View style={styles.mileageGrid}>
              <View style={styles.mileageItem}>
                <Text style={styles.mileageValue}>
                  {carDetails?.current_mileage || 0}{" "}
                  {carDetails?.mileage_unit || ""}
                </Text>
                <Text style={styles.mileageLabel}>Current mileage</Text>
              </View>

              <View style={styles.mileageItem}>
                <Text style={styles.mileageValue}>
                  {carDetails?.mileage_since_last_service || 0}{" "}
                  {carDetails?.mileage_unit || ""}
                </Text>
                <Text style={styles.mileageLabel}>Since last service</Text>
              </View>

              <View style={styles.mileageItem}>
                <Text style={styles.mileageValue}>
                  {carDetails?.service_interval || 0}{" "}
                  {carDetails?.mileage_unit || ""}
                </Text>
                <Text style={styles.mileageLabel}>Service interval</Text>
              </View>
            </View>
          </View>
        </View>

        <View style={styles.rightPanel}>
          <View style={styles.detailsCard}>
            <Text style={styles.cardTitle}>Car Details</Text>

            <View style={styles.detailsGrid}>
              <View style={styles.detailsColumn}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Brand</Text>
                  <Text style={styles.detailValue}>
                    {carDetails?.car?.brand_name || "N/A"}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Model</Text>
                  <Text style={styles.detailValue}>
                    {carDetails?.car?.model_name || "N/A"}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Year</Text>
                  <Text style={styles.detailValue}>
                    {carDetails?.car?.year_of_make?.split("T")[0] || "N/A"}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Chassis</Text>
                  <Text style={styles.detailValue}>
                    {carDetails?.car?.chassis_number || "N/A"}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Engine</Text>
                  <Text style={styles.detailValue}>
                    {carDetails?.car?.engine_version || "N/A"}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Engine No.</Text>
                  <Text style={styles.detailValue}>
                    {carDetails?.car?.engine_number || "N/A"}
                  </Text>
                </View>
              </View>

              <View style={styles.detailsColumn}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Fuel</Text>
                  <Text style={styles.detailValue}>
                    {carDetails?.car?.fuel_type || "N/A"}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Transmission</Text>
                  <Text style={styles.detailValue}>
                    {carDetails?.car?.transmission || "N/A"}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Drive</Text>
                  <Text style={styles.detailValue}>
                    {carDetails?.car?.drive_system || "N/A"}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Seats</Text>
                  <Text style={styles.detailValue}>
                    {carDetails?.car?.seats || "N/A"}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Engine Size</Text>
                  <Text style={styles.detailValue}>
                    {carDetails?.car?.engine_size || "N/A"}{" "}
                    {carDetails?.car?.weight_unit || ""}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Carry Cap.</Text>
                  <Text style={styles.detailValue}>
                    {carDetails?.car?.carrying_capacity || "N/A"}{" "}
                    {carDetails?.car?.weight_unit || ""}
                  </Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>Tow Cap.</Text>
                  <Text style={styles.detailValue}>
                    {carDetails?.car?.towing_capacity || "N/A"}{" "}
                    {carDetails?.car?.weight_unit || ""}
                  </Text>
                </View>
              </View>
            </View>
          </View>

          <View style={styles.issuesCard}>
            <Text style={styles.cardTitle}>
              Reported Issues ({issuesStats.total_issues || 0})
            </Text>

            <View style={styles.chartWrap}>
              <View style={styles.legend}>
                <View style={styles.legendItem}>
                  <View
                    style={[styles.legendColor, { backgroundColor: "#64748b" }]}
                  />
                  <Text style={styles.legendText}>
                    Pending ({issuesStats.pending_issues || 0})
                  </Text>
                </View>
                <View style={styles.legendItem}>
                  <View
                    style={[styles.legendColor, { backgroundColor: "#22c55e" }]}
                  />
                  <Text style={styles.legendText}>
                    Closed ({issuesStats.closed_issues || 0})
                  </Text>
                </View>
              </View>

              <PieChart
                data={issueChartData}
                radius={62}
                innerRadius={30}
                donut
                innerCircleColor="#f8fafc"
                innerCircleBorderWidth={1}
                innerCircleBorderColor="#dfe7f2"
              />
            </View>

            <View style={styles.table}>
              <View style={styles.headerRow}>
                <Text style={[styles.headerCell, styles.dateCell]}>Date</Text>
                <Text style={[styles.headerCell, styles.issueCell]}>Issue</Text>
                <Text style={[styles.headerCell, styles.descriptionCell]}>
                  Description
                </Text>
                <Text style={[styles.headerCell, styles.scoreCell]}>Score</Text>
                <Text style={[styles.headerCell, styles.statusCell]}>
                  Status
                </Text>
              </View>

              <FlatList
                data={issues}
                renderItem={renderIssueRow}
                keyExtractor={(item, index) =>
                  item.id?.toString() || index.toString()
                }
                scrollEnabled={false}
                nestedScrollEnabled
              />
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flex: 1,
    width: screenWidth * 0.8,
    // backgroundColor: "#f4f7fb",
  },

  contentContainer: {
    padding: 16,
    paddingBottom: 32,
  },

  layout: {
    flexDirection: "row",
    gap: 16,
    alignItems: "flex-start",
  },

  layoutCompact: {
    flexDirection: "column",
  },

  leftPanel: {
    flex: 0.8,
    gap: 16,
    minWidth: 320,
  },

  rightPanel: {
    flex: 1.2,
    gap: 16,
    minWidth: 320,
  },

  imageCard: {
    backgroundColor: "#f8f9fa",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#edf2f7",
    padding: 12,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },

  imageWrap: {
    width: "100%",
    height: 300,
    borderRadius: 14,
    overflow: "hidden",
    backgroundColor: "#e2e8f0",
  },

  image: {
    width: "100%",
    height: "100%",
  },

  imageControls: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#f8fafc",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    paddingHorizontal: 12,
    paddingVertical: 8,
  },

  controlButton: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#e2e8f0",
  },

  imageCounter: {
    flex: 1,
    alignItems: "center",
  },

  imageCounterText: {
    color: "#334155",
    fontSize: 12,
    fontWeight: "600",
  },

  infoCard: {
    backgroundColor: "#f8f9fa",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#edf2f7",
    padding: 14,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },

  cardTitle: {
    color: "#14213d",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 12,
  },

  infoRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },

  infoLabel: {
    color: "#64748b",
    fontSize: 12,
    fontWeight: "600",
  },

  infoValue: {
    flex: 1,
    color: "#0f172a",
    fontSize: 13,
    fontWeight: "600",
    textAlign: "right",
  },

  primaryButton: {
    marginTop: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#0f172a",
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },

  primaryButtonText: {
    color: "#ffffff",
    fontSize: 12.5,
    fontWeight: "700",
  },

  metricGrid: {
    flexDirection: "row",
    gap: 12,
  },

  metricCard: {
    flex: 1,
    backgroundColor: "#f8f9fa",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#edf2f7",
    padding: 12,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },

  metricHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },

  metricTitle: {
    color: "#14213d",
    fontSize: 16,
    fontWeight: "700",
  },

  metricMeta: {
    color: "#64748b",
    fontSize: 11,
    fontWeight: "600",
  },

  metricBody: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  metricValueWrap: {
    flex: 1,
    alignItems: "flex-start",
  },

  metricValue: {
    color: "#0f172a",
    fontSize: 26,
    fontWeight: "700",
  },

  metricDelta: {
    color: "#ef4444",
    fontSize: 12,
    fontWeight: "600",
    marginTop: 4,
  },

  mileageCard: {
    backgroundColor: "#f8f9fa",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#edf2f7",
    padding: 14,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },

  mileageGrid: {
    flexDirection: "row",
    gap: 12,
  },

  mileageItem: {
    flex: 1,
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    paddingVertical: 12,
    paddingHorizontal: 10,
  },

  mileageValue: {
    color: "#0f172a",
    fontSize: 18,
    fontWeight: "700",
  },

  mileageLabel: {
    color: "#64748b",
    fontSize: 11,
    fontWeight: "600",
    marginTop: 4,
  },

  detailsCard: {
    backgroundColor: "#f8f9fa",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#edf2f7",
    padding: 14,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },

  detailsGrid: {
    flexDirection: "row",
    gap: 12,
  },

  detailsColumn: {
    flex: 1,
    gap: 8,
  },

  detailRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#f8fafc",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    paddingHorizontal: 10,
    paddingVertical: 8,
  },

  detailLabel: {
    color: "#64748b",
    fontSize: 12,
    fontWeight: "600",
    flex: 1,
  },

  detailValue: {
    color: "#0f172a",
    fontSize: 12.5,
    fontWeight: "600",
    textAlign: "right",
    flex: 1.2,
  },

  issuesCard: {
    backgroundColor: "#f8f9fa",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "#edf2f7",
    padding: 14,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },

  chartWrap: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#f8fafc",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    padding: 12,
    marginBottom: 12,
  },

  legend: {
    flex: 1,
    gap: 8,
  },

  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },

  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },

  legendText: {
    color: "#475569",
    fontSize: 12,
    fontWeight: "600",
  },

  table: {
    backgroundColor: "#f8fafc",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    overflow: "hidden",
  },

  headerRow: {
    flexDirection: "row",
    backgroundColor: "#f1f5f9",
    paddingVertical: 8,
    paddingHorizontal: 8,
  },

  headerCell: {
    color: "#334155",
    fontSize: 12.5,
    fontWeight: "700",
  },

  dateCell: {
    flex: 0.9,
  },

  issueCell: {
    flex: 1.8,
  },

  descriptionCell: {
    flex: 1.8,
  },

  scoreCell: {
    flex: 0.7,
  },

  statusCell: {
    flex: 0.9,
    textAlign: "right",
  },

  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderTopWidth: 1,
    borderTopColor: "#edf2f7",
    backgroundColor: "#ffffff",
  },

  itemCell: {
    color: "#475569",
    fontSize: 12.5,
    lineHeight: 18,
  },

  priorityCell: {
    color: "#ffffff",
    fontWeight: "700",
    textAlign: "center",
    paddingVertical: 4,
    paddingHorizontal: 6,
    borderRadius: 8,
    overflow: "hidden",
  },
});

export default CarDetailsScreen;
