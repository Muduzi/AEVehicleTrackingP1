import { useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { BarChart, LineChart, PieChart } from "react-native-gifted-charts";
import { SafeAreaView } from "react-native-safe-area-context";
import api from "../api";

type FleetHealth = {
  cars_count?: number;
  breakdown_count?: number;
  close_to_service?: number;
  overdue_for_service?: number;
};

type ServiceCostPerProject = {
  name?: string;
  total_service_cost?: number;
  total_service_count?: number;
  id?: number;
};

type VehicleRunningCost = {
  car_details_id?: number;
  registration_number?: string;
  project_name?: string;
  spare_part_cost?: number;
  service_labor_cost?: number;
  other_costs_cost?: number;
  tire_cost?: number;
  battery_cost?: number;
  total_cost?: number;
};

type TireStats = {
  total_tires?: number;
  total_used_quantity?: number;
  total_used_cost?: number;
  total_current_quantity?: number;
  total_current_cost?: number;
  total_stock_percentage?: number;
};

type BatteryStats = {
  total_batteries?: number;
  total_used_quantity?: number;
  total_used_cost?: number;
  total_current_quantity?: number;
  total_current_cost?: number;
  total_stock_percentage?: number;
};

type SparePartStats = {
  total_spare_parts?: number;
  total_used_quantity?: number;
  total_used_cost?: number;
  total_current_quantity?: number;
  total_current_cost?: number;
  total_stock_percentage?: number;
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

type DriverStats = {
  drivers_count?: number;
  assigned_drivers_count?: number;
  expired_licences_count?: number;
  active_licences_count?: number;
  licences_close_to_expiry_count?: number;
};

type TireTransaction = {
  id?: number;
  notes?: string;
  mounting_mileage?: number;
  mileage_unit?: string;
  created_at?: string;
  car_details?: {
    registration_number?: string;
    current_mileage?: number;
    mileage_unit?: string;
  };
};

type BatteryTransaction = {
  id?: number;
  notes?: string;
  mounting_mileage?: number;
  mileage_unit?: string;
  created_at?: string;
  car_details?: {
    registration_number?: string;
    current_mileage?: number;
    mileage_unit?: string;
  };
};

type ServiceDueItem = {
  id?: number;
  registration_number?: string;
  project_name?: string;
  current_mileage?: number;
  last_service_mileage?: number;
  mileage_after_last_service?: number;
  next_service_mileage?: number;
  service_type_id?: number;
  service_type_name?: string;
  priority?: string;
  mileage_interval?: number;
};

type ScheduledServiceItem = {
  id?: number;
  mileage?: number;
  date?: string;
  location?: string;
  car_details?: {
    registration_number?: string;
    current_mileage?: number;
    project?: {
      name?: string;
    };
  };
  service_type?: {
    name?: string;
    priority?: string;
  }[];
};

type CompletedServiceItem = {
  id?: number;
  total_cost?: number;
  mileage_on_delivery?: number;
  service_type?: {
    name?: string;
    priority?: string;
  }[];
  car_details?: {
    registration_number?: string;
    project?: {
      name?: string;
    };
  };
  mechanic?: {
    user?: {
      user_name?: string;
    };
  }[];
};

type SparePartStockLevel = {
  name?: string;
  part_number?: string;
  current_quantity?: number;
  total_cost?: number;
  used_quantity?: number;
  used_cost?: number;
  stock_percentage?: number;
};

const safeNumber = (value: number | string | null | undefined) => {
  const numeric = Number(value ?? 0);
  return Number.isFinite(numeric) ? numeric : 0;
};

const formatCurrency = (value: number | string | null | undefined) =>
  `MWK ${safeNumber(value).toLocaleString("en-US")}`;

const getPriorityColor = (priority?: string) => {
  const value = (priority ?? "").toLowerCase();
  if (value === "p1") return { background: "#FDE68A", text: "#92400E" };
  if (value === "p2") return { background: "#FBBF24", text: "#78350F" };
  if (value === "p3") return { background: "#FCA5A5", text: "#7F1D1D" };
  return { background: "#E2E8F0", text: "#334155" };
};

const countPriority = (values: (string | undefined)[], priority: string) =>
  values.filter((value) => value?.toLowerCase() === priority.toLowerCase())
    .length;

const MainDashboard = () => {
  const [fleetHealth, setFleetHealth] = useState<FleetHealth>({
    cars_count: 0,
    breakdown_count: 0,
    close_to_service: 0,
    overdue_for_service: 0,
  });
  const [serviceCostPerProject, setServiceCostPerProject] = useState<
    ServiceCostPerProject[]
  >([]);
  const [vehicleRunningCost, setVehicleRunningCost] = useState<
    VehicleRunningCost[]
  >([]);
  const [dueServices, setDueServices] = useState<ServiceDueItem[]>([]);
  const [scheduledServices, setScheduledServices] = useState<
    ScheduledServiceItem[]
  >([]);
  const [completedServices, setCompletedServices] = useState<
    CompletedServiceItem[]
  >([]);
  const [tireStats, setTireStats] = useState<TireStats | null>(null);
  const [tireTransactions, setTireTransactions] = useState<TireTransaction[]>(
    [],
  );
  const [batteryStats, setBatteryStats] = useState<BatteryStats | null>(null);
  const [batteryTransactions, setBatteryTransactions] = useState<
    BatteryTransaction[]
  >([]);
  const [sparePartStats, setSparePartStats] = useState<SparePartStats | null>(
    null,
  );
  const [sparePartStockLevels, setSparePartStockLevels] = useState<
    SparePartStockLevel[]
  >([]);
  const [cofStats, setCofStats] = useState<COFStats>({
    active_cofs_count: 0,
    expired_cofs_count: 0,
    cofs_close_to_expiry_count: 0,
  });
  const [insuranceStats, setInsuranceStats] = useState<InsuranceStats>({
    active_insurances_count: 0,
    expired_insurances_count: 0,
    insurances_close_to_expiry_count: 0,
  });
  const [driverStats, setDriverStats] = useState<DriverStats>({
    drivers_count: 0,
    assigned_drivers_count: 0,
    expired_licences_count: 0,
    active_licences_count: 0,
    licences_close_to_expiry_count: 0,
  });
  const [isProjectCostMode, setIsProjectCostMode] = useState(true);
  const [isLoading, setIsLoading] = useState(true);

  const getFleetHealth = async () => {
    try {
      const response = await api.get("/statistics/fleet_health");
      setFleetHealth(response.data ?? {});
    } catch (error) {
      console.log("Error fetching fleet health:", error);
    }
  };

  const getServiceCostPerProject = async () => {
    try {
      const response = await api.get("/service/service_cost_per_project");
      setServiceCostPerProject(
        Array.isArray(response.data) ? response.data : [],
      );
    } catch (error) {
      console.log("Error fetching service cost per project:", error);
    }
  };

  const getVehicleRunningCost = async () => {
    try {
      const response = await api.get("/car_details/cost_per_vehicle");
      setVehicleRunningCost(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.log("Error fetching vehicle cost summary:", error);
    }
  };

  const getDueServices = async () => {
    try {
      const response = await api.get("/service/due_for_service/");
      setDueServices(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.log("Error fetching due services:", error);
    }
  };

  const getScheduledServices = async () => {
    try {
      const response = await api.get("/service_schedule/all_schedules");
      setScheduledServices(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.log("Error fetching scheduled services:", error);
    }
  };

  const getCompletedServices = async () => {
    try {
      const response = await api.get("/service/all_services_this_year");
      setCompletedServices(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.log("Error fetching completed services:", error);
    }
  };

  const getTireStats = async () => {
    try {
      const response = await api.get("/tires/tire_statistics");
      setTireStats(response.data ?? null);
    } catch (error) {
      console.log("Error fetching tire stats:", error);
    }
  };

  const getTireTransactions = async () => {
    try {
      const response = await api.get("/tire_transaction/all_transactions");
      setTireTransactions(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.log("Error fetching tire transactions:", error);
    }
  };

  const getBatteryStats = async () => {
    try {
      const response = await api.get("/batteries/battery_statistics");
      setBatteryStats(response.data ?? null);
    } catch (error) {
      console.log("Error fetching battery stats:", error);
    }
  };

  const getBatteryTransactions = async () => {
    try {
      const response = await api.get("/battery_transaction/all_transactions");
      setBatteryTransactions(Array.isArray(response.data) ? response.data : []);
    } catch (error) {
      console.log("Error fetching battery transactions:", error);
    }
  };

  const getSparePartStats = async () => {
    try {
      const response = await api.get("/spare_part/spare_part_inventory_total");
      setSparePartStats(response.data ?? null);
    } catch (error) {
      console.log("Error fetching spare part stats:", error);
    }
  };

  const getSpareParts = async () => {
    try {
      const response = await api.get(
        "/spare_part/all_spare_parts_stock_levels",
      );
      setSparePartStockLevels(
        Array.isArray(response.data) ? response.data : [],
      );
    } catch (error) {
      console.log("Error fetching spare-part stock levels:", error);
    }
  };

  const getCofStats = async () => {
    try {
      const response = await api.get("/statistics/cof_stats");
      setCofStats(response.data ?? {});
    } catch (error) {
      console.log("Error fetching COF stats:", error);
    }
  };

  const getInsuranceStats = async () => {
    try {
      const response = await api.get("/statistics/insurance_stats");
      setInsuranceStats(response.data ?? {});
    } catch (error) {
      console.log("Error fetching insurance stats:", error);
    }
  };

  const getDriverStats = async () => {
    try {
      const response = await api.get("/statistics/driver_stats");
      setDriverStats(response.data ?? {});
    } catch (error) {
      console.log("Error fetching driver stats:", error);
    }
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      setIsLoading(true);
      await Promise.all([
        getFleetHealth(),
        getServiceCostPerProject(),
        getVehicleRunningCost(),
        getDueServices(),
        getScheduledServices(),
        getCompletedServices(),
        getTireStats(),
        getTireTransactions(),
        getBatteryStats(),
        getBatteryTransactions(),
        getSparePartStats(),
        getSpareParts(),
        getCofStats(),
        getInsuranceStats(),
        getDriverStats(),
      ]);
      setIsLoading(false);
    };

    fetchDashboardData();
  }, []);

  const operationalCars =
    (fleetHealth.cars_count ?? 0) - (fleetHealth.breakdown_count ?? 0);

  const pieChartData = [
    {
      value: fleetHealth.breakdown_count ?? 0,
      color: "#E2E8F0",
      label: "Breakdown",
    },
    { value: operationalCars, color: "#2B3856", label: "Operational" },
  ];

  const serviceChartData = useMemo(
    () =>
      serviceCostPerProject.slice(0, 6).map((item) => ({
        value: isProjectCostMode
          ? safeNumber(item.total_service_cost)
          : safeNumber(item.total_service_count),
        label: (item.name ?? "Project").slice(0, 8),
      })),
    [isProjectCostMode, serviceCostPerProject],
  );

  const topVehicleChartData = useMemo(
    () =>
      [...vehicleRunningCost]
        .sort((a, b) => safeNumber(b.total_cost) - safeNumber(a.total_cost))
        .slice(0, 5)
        .map((item) => ({
          value: safeNumber(item.total_cost),
          label: (item.registration_number ?? "Vehicle").slice(0, 6),
        })),
    [vehicleRunningCost],
  );

  const otherCostTotal = vehicleRunningCost.reduce(
    (sum, item) => sum + safeNumber(item.other_costs_cost),
    0,
  );

  const duePriorityValues = dueServices.map((item) => item.priority);
  const scheduledPriorityValues = scheduledServices.flatMap(
    (item) => item.service_type?.map((type) => type.priority) ?? [],
  );
  const completedPriorityValues = completedServices.flatMap(
    (item) => item.service_type?.map((type) => type.priority) ?? [],
  );

  const totalServiceCost = serviceCostPerProject.reduce(
    (total, project) => total + safeNumber(project.total_service_cost),
    0,
  );

  const formatChartAxisLabel = (value: string) => {
    const rounded = Math.round(safeNumber(value));
    if (isProjectCostMode) {
      return `MWK ${rounded.toLocaleString("en-US")}`;
    }
    return `${rounded}`;
  };

  const fleetComplianceCards = [
    {
      label: "COF Active",
      value: cofStats.active_cofs_count ?? 0,
    },
    {
      label: "COF Expired",
      value: cofStats.expired_cofs_count ?? 0,
    },
    {
      label: "Insurance Active",
      value: insuranceStats.active_insurances_count ?? 0,
    },
    {
      label: "Insurance Expired",
      value: insuranceStats.expired_insurances_count ?? 0,
    },
    {
      label: "Current Drivers",
      value: driverStats.drivers_count ?? 0,
    },
    {
      label: "Assigned Drivers",
      value: driverStats.assigned_drivers_count ?? 0,
    },
  ];

  const serviceStatusCards = [
    {
      label: "Due",
      count: dueServices.length,
      p1: countPriority(duePriorityValues, "p1"),
      p2: countPriority(duePriorityValues, "p2"),
      p3: countPriority(duePriorityValues, "p3"),
    },
    {
      label: "Scheduled",
      count: scheduledServices.length,
      p1: countPriority(scheduledPriorityValues, "p1"),
      p2: countPriority(scheduledPriorityValues, "p2"),
      p3: countPriority(scheduledPriorityValues, "p3"),
    },
    {
      label: "Completed",
      count: completedServices.length,
      p1: countPriority(completedPriorityValues, "p1"),
      p2: countPriority(completedPriorityValues, "p2"),
      p3: countPriority(completedPriorityValues, "p3"),
    },
  ];

  const summaryCards = [
    {
      title: "Tires",
      total: formatCurrency(tireStats?.total_current_cost ?? 0),
      totalLabel: "Current stock value",
      subtitle: "Overall inventory",
      metrics: [
        {
          label: "Stock Level",
          value: `${safeNumber(tireStats?.total_stock_percentage)}%`,
          progress: Math.min(
            Math.max(safeNumber(tireStats?.total_stock_percentage), 0),
            100,
          ),
        },
        {
          label: "Used Value",
          value: formatCurrency(tireStats?.total_used_cost ?? 0),
          progress: undefined,
        },
        {
          label: "Used Qnt",
          value: `${safeNumber(tireStats?.total_used_quantity)}`,
          progress: undefined,
        },
        {
          label: "Current Qnt",
          value: `${safeNumber(tireStats?.total_current_quantity)}`,
          progress: undefined,
        },
      ],
      transactionColumns: ["Date", "Vehicle", "Installation Mileage", "Notes"],
      rows: tireTransactions.slice(0, 5).map((transaction) => ({
        date: transaction.created_at?.split("T")[0] ?? "—",
        vehicle: transaction.car_details?.registration_number ?? "N/A",
        mileage:
          transaction.mounting_mileage == null
            ? "—"
            : `${safeNumber(transaction.mounting_mileage)} ${transaction.car_details?.mileage_unit ?? transaction.mileage_unit ?? "km"}`,
        notes: transaction.notes ?? "—",
      })),
    },
    {
      title: "Batteries",
      total: formatCurrency(batteryStats?.total_current_cost ?? 0),
      totalLabel: "Current stock value",
      subtitle: "Overall inventory",
      metrics: [
        {
          label: "Stock Level",
          value: `${safeNumber(batteryStats?.total_stock_percentage)}%`,
          progress: Math.min(
            Math.max(safeNumber(batteryStats?.total_stock_percentage), 0),
            100,
          ),
        },
        {
          label: "Used Value",
          value: formatCurrency(batteryStats?.total_used_cost ?? 0),
          progress: undefined,
        },
        {
          label: "Used Qnt",
          value: `${safeNumber(batteryStats?.total_used_quantity)}`,
          progress: undefined,
        },
        {
          label: "Current Qnt",
          value: `${safeNumber(batteryStats?.total_current_quantity)}`,
          progress: undefined,
        },
      ],
      transactionColumns: ["Date", "Vehicle", "Installation Mileage", "Notes"],
      rows: batteryTransactions.slice(0, 5).map((transaction) => ({
        date: transaction.created_at?.split("T")[0] ?? "—",
        vehicle: transaction.car_details?.registration_number ?? "N/A",
        mileage:
          transaction.mounting_mileage == null
            ? "—"
            : `${safeNumber(transaction.mounting_mileage)} ${transaction.car_details?.mileage_unit ?? transaction.mileage_unit ?? "km"}`,
        notes: transaction.notes ?? "—",
      })),
    },
    {
      title: "Other Cost",
      total: formatCurrency(otherCostTotal),
      totalLabel: "Vehicle other costs",
      subtitle: "Running cost summary",
      metrics: [
        {
          label: "Vehicles",
          value: `${vehicleRunningCost.length}`,
          progress: undefined,
        },
      ],
      transactionColumns: [],
      rows: [],
      note: "Vehicle cost details are shown above.",
    },
    {
      title: "Spare Parts",
      total: formatCurrency(sparePartStats?.total_current_cost ?? 0),
      totalLabel: "Current stock value",
      subtitle: "Overall inventory",
      metrics: [
        {
          label: "Stock Level",
          value: `${safeNumber(sparePartStats?.total_stock_percentage)}%`,
          progress: Math.min(
            Math.max(safeNumber(sparePartStats?.total_stock_percentage), 0),
            100,
          ),
        },
        {
          label: "Used Value",
          value: formatCurrency(sparePartStats?.total_used_cost ?? 0),
          progress: undefined,
        },
        {
          label: "Used Qnt",
          value: `${safeNumber(sparePartStats?.total_used_quantity)}`,
          progress: undefined,
        },
        {
          label: "Current Qnt",
          value: `${safeNumber(sparePartStats?.total_current_quantity)}`,
          progress: undefined,
        },
      ],
      transactionColumns: [],
      rows: [],
      note: "Spare-part transaction details are not available here.",
    },
  ];

  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <Text style={styles.loadingText}>Loading dashboard...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.footerCard}>
          <Text style={styles.sectionTitle}>Fleet status</Text>
          <View style={styles.pieRow}>
            <View style={styles.pieContainer}>
              <PieChart
                data={pieChartData}
                donut
                radius={55}
                innerRadius={32}
                innerCircleColor="#F8FAFC"
                innerCircleBorderWidth={1}
                innerCircleBorderColor="#CBD5E1"
              />
            </View>
            <View style={styles.legendWrap}>
              <Text style={styles.legendRow}>
                Breakdown: {fleetHealth.breakdown_count ?? 0}
              </Text>
              <Text style={styles.legendRow}>
                Operational: {operationalCars}
              </Text>
              <Text style={styles.legendRow}>
                Total service cost: {formatCurrency(totalServiceCost)}
              </Text>
            </View>
          </View>

          <View style={styles.fleetStatsGrid}>
            {fleetComplianceCards.map((item) => (
              <View key={item.label} style={styles.fleetStatItem}>
                <Text style={styles.fleetStatLabel}>{item.label}</Text>
                <Text style={styles.fleetStatValue}>{item.value}</Text>
              </View>
            ))}
          </View>
        </View>

        <View style={styles.serviceStatusRow}>
          {serviceStatusCards.map((item) => (
            <View key={item.label} style={styles.statusCard}>
              <View style={styles.statusHeader}>
                <Text style={styles.statusLabel}>{item.label}</Text>
                <Text style={styles.statusCount}>{item.count}</Text>
              </View>
              <View style={styles.priorityRow}>
                <Text
                  style={[styles.priorityPill, styles.p1]}
                >{`P1: ${item.p1}`}</Text>
                <Text
                  style={[styles.priorityPill, styles.p2]}
                >{`P2: ${item.p2}`}</Text>
                <Text
                  style={[styles.priorityPill, styles.p3]}
                >{`P3: ${item.p3}`}</Text>
              </View>
            </View>
          ))}
        </View>

        <View style={styles.dashboardGrid}>
          <View style={styles.cardLarge}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.sectionTitle}>Service overview</Text>
              <View style={styles.toggleWrap}>
                <Text style={styles.toggleLabel}>Total cost</Text>
                <Switch
                  value={isProjectCostMode}
                  onValueChange={(value) => setIsProjectCostMode(value)}
                  trackColor={{ false: "#CBD5E1", true: "#2B3856" }}
                  thumbColor="#FFFFFF"
                />
              </View>
            </View>

            <View style={styles.metricRow}>
              <View style={styles.metricBlock}>
                <Text style={styles.metricValue}>
                  {fleetHealth.cars_count ?? 0}
                </Text>
                <Text style={styles.metricLabel}>Fleet</Text>
              </View>
              <View style={styles.metricBlock}>
                <Text style={styles.metricValue}>
                  {fleetHealth.breakdown_count ?? 0}
                </Text>
                <Text style={styles.metricLabel}>Breakdowns</Text>
              </View>
              <View style={styles.metricBlock}>
                <Text style={styles.metricValue}>
                  {fleetHealth.close_to_service ?? 0}
                </Text>
                <Text style={styles.metricLabel}>Due soon</Text>
              </View>
              <View style={styles.metricBlock}>
                <Text style={styles.metricValue}>
                  {fleetHealth.overdue_for_service ?? 0}
                </Text>
                <Text style={styles.metricLabel}>Overdue</Text>
              </View>
            </View>

            <View style={styles.chartContainer}>
              {serviceChartData.length > 0 ? (
                isProjectCostMode ? (
                  <BarChart
                    data={serviceChartData}
                    barWidth={26}
                    spacing={22}
                    width={300}
                    height={180}
                    noOfSections={5}
                    barBorderRadius={6}
                    frontColor="#2B3856"
                    yAxisThickness={0}
                    xAxisThickness={0}
                    yAxisTextStyle={{ color: "#475569", fontSize: 10 }}
                    xAxisLabelTextStyle={{ color: "#475569", fontSize: 10 }}
                    formatYLabel={formatChartAxisLabel}
                  />
                ) : (
                  <LineChart
                    data={serviceChartData}
                    width={300}
                    height={180}
                    thickness={3}
                    dataPointsColor="#2B3856"
                    color="#2B3856"
                    yAxisColor="#D1D5DB"
                    xAxisColor="#D1D5DB"
                    yAxisTextStyle={{ color: "#475569", fontSize: 10 }}
                    xAxisLabelTextStyle={{ color: "#475569", fontSize: 10 }}
                    formatYLabel={formatChartAxisLabel}
                    showValuesAsDataPointsText
                  />
                )
              ) : (
                <Text style={styles.emptyText}>
                  No service cost data available.
                </Text>
              )}
            </View>

            <View style={styles.tableWrap}>
              <View style={styles.tableHeader}>
                <Text style={styles.tableHeaderText}>Project</Text>
                <Text style={styles.tableHeaderText}>Count</Text>
                <Text style={styles.tableHeaderText}>Cost</Text>
              </View>
              {serviceCostPerProject.length > 0 ? (
                serviceCostPerProject.slice(0, 5).map((project) => (
                  <View
                    key={project.id ?? project.name}
                    style={styles.tableRow}
                  >
                    <Text style={styles.tableCell}>
                      {project.name ?? "Project"}
                    </Text>
                    <Text style={styles.tableCell}>
                      {safeNumber(project.total_service_count)}
                    </Text>
                    <Text style={styles.tableCell}>
                      {formatCurrency(project.total_service_cost ?? 0)}
                    </Text>
                  </View>
                ))
              ) : (
                <Text style={styles.emptyText}>
                  No project cost data available.
                </Text>
              )}
            </View>
          </View>

          <View style={styles.cardLarge}>
            <View style={styles.cardHeaderRow}>
              <Text style={styles.sectionTitle}>Running cost per vehicle</Text>
            </View>

            <View style={styles.vehicleTableWrap}>
              <View style={styles.tableHeader}>
                <Text style={styles.tableHeaderText}>Vehicle</Text>
                <Text style={styles.tableHeaderText}>Project</Text>
                <Text style={styles.tableHeaderText}>Cost</Text>
              </View>
              {vehicleRunningCost.length > 0 ? (
                vehicleRunningCost.slice(0, 8).map((vehicle) => (
                  <View
                    key={vehicle.car_details_id ?? vehicle.registration_number}
                    style={styles.tableRow}
                  >
                    <Text style={styles.tableCell}>
                      {vehicle.registration_number ?? "Vehicle"}
                    </Text>
                    <Text style={styles.tableCell}>
                      {vehicle.project_name ?? "N/A"}
                    </Text>
                    <Text style={styles.tableCell}>
                      {formatCurrency(vehicle.total_cost ?? 0)}
                    </Text>
                  </View>
                ))
              ) : (
                <Text style={styles.emptyText}>
                  No vehicle cost data available.
                </Text>
              )}
            </View>

            <View style={styles.chartContainerSmall}>
              <Text style={styles.chartLabel}>Top vehicles</Text>
              {topVehicleChartData.length > 0 ? (
                <BarChart
                  data={topVehicleChartData}
                  barWidth={20}
                  spacing={18}
                  width={260}
                  height={170}
                  noOfSections={4}
                  barBorderRadius={6}
                  frontColor="#2B3856"
                  yAxisThickness={0}
                  xAxisThickness={0}
                  yAxisTextStyle={{ color: "#475569", fontSize: 10 }}
                  xAxisLabelTextStyle={{ color: "#475569", fontSize: 9 }}
                />
              ) : (
                <Text style={styles.emptyText}>No vehicle graph data.</Text>
              )}
            </View>
          </View>
        </View>

        <View style={styles.summaryGrid}>
          {summaryCards.map((card) => (
            <View key={card.title} style={styles.summaryCard}>
              <View style={styles.summaryHeader}>
                <View style={styles.summaryTitleGroup}>
                  <Text style={styles.summaryTitle}>{card.title}</Text>
                  <Text style={styles.summaryTotalLabel}>
                    {card.totalLabel}
                  </Text>
                </View>
                <Text style={styles.summaryValue} numberOfLines={1}>
                  {card.total}
                </Text>
              </View>
              <Text style={styles.summarySubtitle}>{card.subtitle}</Text>

              {card.metrics.length > 0 && (
                <View style={styles.summaryMetrics}>
                  {card.metrics.map((metric) => (
                    <View key={metric.label} style={styles.summaryMetric}>
                      <View style={styles.summaryMetricText}>
                        <Text style={styles.summaryMetricLabel}>
                          {metric.label}
                        </Text>
                        <Text style={styles.summaryMetricValue}>
                          {metric.value}
                        </Text>
                      </View>
                      {metric.progress != null && (
                        <View style={styles.stockLevelTrack}>
                          <View
                            style={[
                              styles.stockLevelFill,
                              { width: `${metric.progress}%` },
                            ]}
                          />
                        </View>
                      )}
                    </View>
                  ))}
                </View>
              )}

              {card.transactionColumns.length > 0 ? (
                <View style={styles.transactionSection}>
                  <View style={styles.transactionHeading}>
                    <Text style={styles.transactionTitle}>
                      Recent transactions
                    </Text>
                    <Text style={styles.transactionCount}>
                      {card.title === "Tires"
                        ? tireTransactions.length
                        : batteryTransactions.length}
                    </Text>
                  </View>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={styles.transactionTable}>
                      <View style={styles.tableHeader}>
                        {card.transactionColumns.map((column) => (
                          <Text key={column} style={styles.tableHeaderText}>
                            {column}
                          </Text>
                        ))}
                      </View>
                      {card.rows.length > 0 ? (
                        card.rows.map((row, index) => (
                          <View
                            key={`${card.title}-${index}`}
                            style={styles.tableRow}
                          >
                            <Text style={styles.tableCell}>{row.date}</Text>
                            <Text style={styles.tableCell}>{row.vehicle}</Text>
                            <Text style={styles.tableCell}>{row.mileage}</Text>
                            <Text style={styles.tableCell}>{row.notes}</Text>
                          </View>
                        ))
                      ) : (
                        <Text style={styles.emptyText}>
                          No recent transactions.
                        </Text>
                      )}
                    </View>
                  </ScrollView>
                </View>
              ) : (
                <Text style={styles.summaryNote}>{card.note}</Text>
              )}
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    // backgroundColor: "#F8FAFC",
  },
  scrollContainer: {
    padding: 12,
    gap: 12,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#F8FAFC",
  },
  loadingText: {
    fontSize: 16,
    color: "#2B3856",
    fontWeight: "600",
  },
  serviceStatusRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    justifyContent: "space-between",
  },
  statusCard: {
    flex: 1,
    minWidth: 170,
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 12,
    padding: 12,
    gap: 8,
  },
  statusHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  statusLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: "#2B3856",
  },
  statusCount: {
    fontSize: 20,
    fontWeight: "700",
    color: "#2B3856",
  },
  priorityRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
  },
  priorityPill: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
    fontSize: 10,
    fontWeight: "700",
  },
  p1: { backgroundColor: "#FDE68A", color: "#92400E" },
  p2: { backgroundColor: "#FBBF24", color: "#78350F" },
  p3: { backgroundColor: "#FCA5A5", color: "#7F1D1D" },
  dashboardGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    justifyContent: "space-between",
  },
  cardLarge: {
    flexBasis: "48%",
    minWidth: 300,
    backgroundColor: "#f8f9fa",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 14,
    gap: 12,
  },
  cardHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2B3856",
  },
  toggleWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  toggleLabel: {
    fontSize: 12,
    color: "#475569",
    fontWeight: "600",
  },
  metricRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    justifyContent: "space-between",
  },
  metricBlock: {
    flex: 1,
    minWidth: 80,
    backgroundColor: "#F8FAFC",
    borderRadius: 10,
    padding: 10,
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#E2E8F0",
  },
  metricValue: {
    fontSize: 22,
    fontWeight: "700",
    color: "#2B3856",
  },
  metricLabel: {
    fontSize: 11,
    color: "#64748B",
    marginTop: 2,
  },
  chartContainer: {
    width: "100%",
    minHeight: 180,
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 10,
  },
  chartContainerSmall: {
    width: "100%",
    minHeight: 210,
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 12,
    marginTop: 12,
  },
  chartLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: "#2B3856",
    marginBottom: 8,
  },
  vehicleTableWrap: {
    width: "100%",
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
  },
  tableWrap: {
    flex: 1,
    backgroundColor: "#F8FAFC",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    overflow: "hidden",
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#E2E8F0",
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#CBD5E1",
  },
  tableHeaderText: {
    flex: 1,
    fontSize: 10,
    fontWeight: "700",
    color: "#334155",
    textTransform: "uppercase",
    minWidth: 60,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF2F7",
  },
  tableCell: {
    flex: 1,
    minWidth: 60,
    fontSize: 11,
    color: "#475569",
  },
  emptyText: {
    padding: 12,
    color: "#64748B",
    fontSize: 12,
  },
  summaryGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
    justifyContent: "space-between",
  },
  summaryCard: {
    flexBasis: "48%",
    minWidth: 280,
    backgroundColor: "#f8f9fa",
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 14,
    gap: 10,
  },
  summaryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  summaryTitleGroup: {
    flex: 1,
    gap: 3,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2B3856",
  },
  summaryValue: {
    flexShrink: 1,
    fontSize: 14,
    fontWeight: "700",
    color: "#2B3856",
    textAlign: "right",
  },
  summaryTotalLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: "#64748B",
  },
  summarySubtitle: {
    fontSize: 12,
    color: "#64748B",
  },
  summaryMetrics: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  summaryMetric: {
    flexBasis: "47%",
    minWidth: 104,
    flexGrow: 1,
    minHeight: 58,
    justifyContent: "center",
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 7,
  },
  summaryMetricText: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  summaryMetricLabel: {
    flexShrink: 1,
    fontSize: 10,
    fontWeight: "600",
    color: "#64748B",
  },
  summaryMetricValue: {
    flexShrink: 0,
    fontSize: 12,
    fontWeight: "700",
    color: "#2B3856",
  },
  stockLevelTrack: {
    height: 5,
    overflow: "hidden",
    backgroundColor: "#DCE4ED",
    borderRadius: 3,
  },
  stockLevelFill: {
    height: "100%",
    backgroundColor: "#2B3856",
    borderRadius: 3,
  },
  transactionSection: {
    gap: 8,
  },
  transactionHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  transactionTitle: {
    fontSize: 12,
    fontWeight: "700",
    color: "#334155",
  },
  transactionCount: {
    minWidth: 24,
    paddingHorizontal: 7,
    paddingVertical: 3,
    overflow: "hidden",
    borderRadius: 10,
    backgroundColor: "#E2E8F0",
    color: "#334155",
    fontSize: 10,
    fontWeight: "700",
    textAlign: "center",
  },
  transactionTable: {
    minWidth: 530,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    overflow: "hidden",
  },
  summaryNote: {
    padding: 10,
    borderRadius: 8,
    backgroundColor: "#F8FAFC",
    color: "#64748B",
    fontSize: 11,
  },
  footerCard: {
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 14,
    padding: 14,
    gap: 16,
  },
  fleetStatsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    justifyContent: "space-between",
  },
  fleetStatItem: {
    minWidth: 140,
    flex: 1,
    backgroundColor: "#F8FAFC",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 10,
  },
  fleetStatLabel: {
    fontSize: 11,
    color: "#64748B",
    marginBottom: 4,
  },
  fleetStatValue: {
    fontSize: 18,
    fontWeight: "700",
    color: "#2B3856",
  },
  pieRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  pieContainer: {
    width: 180,
    height: 180,
    alignItems: "center",
    justifyContent: "center",
  },
  legendWrap: {
    flex: 1,
    gap: 10,
  },
  legendRow: {
    color: "#334155",
    fontSize: 13,
    fontWeight: "600",
  },
});

export default MainDashboard;
