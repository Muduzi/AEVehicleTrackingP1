import api from "@/src/components/api";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    Dimensions,
    FlatList,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const screenWidth = Dimensions.get("window").width;
const TABLE_WIDTH = 1070;

type Manufacturer = {
  name?: string;
  id?: number;
};

type Battery = {
  manufacturer_id?: number;
  model?: string;
  unit_cost?: number;
  initial_quantity?: number;
  current_quantity?: number;
  voltage_unit?: string;
  voltage?: number;
  capacity_unit?: string;
  capacity?: number;
  id?: number;
};

type BatteryStats = {
  total_batteries?: number;
  total_used_quantity?: number;
  total_used_cost?: number;
  total_current_quantity?: number;
  total_current_cost?: number;
  total_stock_percentage?: number;
};

const formatNumber = (value?: number) =>
  value == null ? "—" : value.toLocaleString();

const BatteriesScreen = () => {
  const [batteries, setBatteries] = useState<Battery[]>([]);
  const [batteryStats, setBatteryStats] = useState<BatteryStats>();
  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
  const router = useRouter();
  const tableWidth = Math.max(
    TABLE_WIDTH,
    Math.min(screenWidth * 0.9, 1500) - 60,
  );

  useEffect(() => {
    const loadData = async () => {
      try {
        const response = await api.get("/batteries/all_batteries");
        setBatteries(Array.isArray(response.data) ? response.data : []);
      } catch {
        alert("Error fetching batteries.");
      }

      try {
        const response = await api.get("/batteries/battery_statistics/");
        setBatteryStats(response.data);
      } catch {
        alert("Battery statistics are not available at the moment.");
      }
      try {
        const response = await api.get("/manufacturer/all_manufacturers/");
        setManufacturers(Array.isArray(response.data) ? response.data : []);
      } catch {
        setManufacturers([]);
      }
    };

    loadData();
  }, []);

  const editBattery = (batteryId: number) => {
    router.push({
      pathname: "/(tabs)/batteries/editBattery/[id]",
      params: { id: batteryId, Purpose: "edit" },
    });
  };

  const viewBatteryTransactions = (batteryId: number) => {
    router.push({
      pathname: "/(tabs)/batteries/transactions/[id]",
      params: { id: batteryId },
    });
  };

  const renderBattery = ({ item }: { item: Battery }) => {
    const stockLevel =
      item.initial_quantity && item.initial_quantity > 0
        ? (Number(item.current_quantity ?? 0) / item.initial_quantity) * 100
        : item.current_quantity === 0
          ? 0
          : undefined;
    const status =
      stockLevel == null
        ? "—"
        : stockLevel === 0
          ? "Out of stock"
          : stockLevel <= 10
            ? "Critical"
            : stockLevel <= 30
              ? "Low"
              : "Healthy";
    const currentCost =
      item.unit_cost != null && item.current_quantity != null
        ? item.unit_cost * item.current_quantity
        : undefined;
    const usedQuantity =
      item.initial_quantity != null && item.current_quantity != null
        ? Math.max(item.initial_quantity - item.current_quantity, 0)
        : undefined;

    return (
      <View style={styles.row}>
        <View style={[styles.cell, styles.modelColumn]}>
          <TouchableOpacity
            onPress={() => viewBatteryTransactions(Number(item.id))}
            accessibilityRole="button"
            accessibilityLabel={`View transactions for ${item.model || "battery"}`}
          >
            <Text style={styles.cellText} numberOfLines={1}>
              {item.model || "—"}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.cell, styles.brandColumn]}>
          <Text style={styles.cellText} numberOfLines={1}>
            {manufacturers.find(
              (manufacturer) => manufacturer.id === item.manufacturer_id,
            )?.name || "—"}
          </Text>
        </View>

        <View style={[styles.cell, styles.voltageColumn]}>
          <Text style={styles.cellText} numberOfLines={1}>
            {item.voltage != null
              ? `${item.voltage} ${item.voltage_unit ?? ""}`.trim()
              : "—"}
          </Text>
        </View>

        <View style={[styles.cell, styles.capacityColumn]}>
          <Text style={styles.cellText} numberOfLines={1}>
            {item.capacity != null
              ? `${item.capacity} ${item.capacity_unit ?? ""}`.trim()
              : "—"}
          </Text>
        </View>

        <View style={[styles.cell, styles.quantityColumn]}>
          <Text style={styles.cellText} numberOfLines={1}>
            {formatNumber(item.current_quantity)}
          </Text>
        </View>

        <View style={[styles.cell, styles.usedQuantityColumn]}>
          <Text style={styles.cellText} numberOfLines={1}>
            {formatNumber(usedQuantity)}
          </Text>
        </View>

        <View style={[styles.cell, styles.stockColumn]}>
          <Text style={styles.cellText} numberOfLines={1}>
            {stockLevel == null
              ? "—"
              : `${formatNumber(Number(stockLevel.toFixed(1)))}%`}
          </Text>
        </View>

        <View style={[styles.cell, styles.costColumn]}>
          <Text style={styles.cellText} numberOfLines={1}>
            {formatNumber(currentCost)}
          </Text>
        </View>

        <View style={[styles.cell, styles.statusColumn]}>
          <View
            style={[
              styles.statusBadge,
              status === "Out of stock"
                ? styles.statusOutOfStock
                : status === "Critical"
                  ? styles.statusCritical
                  : status === "Low"
                    ? styles.statusLow
                    : styles.statusHealthy,
            ]}
          >
            <Text
              style={[
                styles.statusText,
                status === "Out of stock"
                  ? styles.statusOutOfStockText
                  : status === "Critical"
                    ? styles.statusCriticalText
                    : status === "Low"
                      ? styles.statusLowText
                      : styles.statusHealthyText,
              ]}
            >
              {status}
            </Text>
          </View>
        </View>
        <View style={[styles.cell, styles.actionsColumn, styles.actions]}>
          <TouchableOpacity
            onPress={() => editBattery(Number(item.id))}
            style={styles.editButton}
            activeOpacity={0.8}
            accessibilityLabel="Edit battery"
          >
            <Feather name="edit-2" size={15} color="#2B3856" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.dashboardSection}>
        <View style={styles.dashboardHeading}>
          <View>
            <Text style={styles.dashboardTitle}>Battery overview</Text>
            <Text style={styles.dashboardSubtitle}>
              Inventory and mounting summary
            </Text>
          </View>
          <View style={styles.dashboardIcon}>
            <Feather name="battery" size={18} color="#2B3856" />
          </View>
        </View>

        <View style={styles.dashboard}>
          <StatCard
            icon="battery"
            label="Total batteries"
            value={formatNumber(batteryStats?.total_batteries)}
          />
          <StatCard
            icon="trending-down"
            label="Used quantity"
            value={formatNumber(batteryStats?.total_used_quantity)}
          />
          <StatCard
            icon="credit-card"
            label="Used cost"
            value={`MWK ${formatNumber(batteryStats?.total_used_cost)}`}
          />
          <StatCard
            icon="battery"
            label="Current quantity"
            value={formatNumber(batteryStats?.total_current_quantity)}
          />
          <StatCard
            icon="credit-card"
            label="Current cost"
            value={`MWK ${formatNumber(batteryStats?.total_current_cost)}`}
          />
          <StatCard
            icon="trending-up"
            label="Stock level"
            value={
              batteryStats?.total_stock_percentage == null
                ? "—"
                : `${formatNumber(batteryStats.total_stock_percentage)}%`
            }
          />
        </View>
      </View>

      <View style={styles.tableCard}>
        <View style={styles.tableHeading}>
          <View>
            <Text style={styles.tableTitle}>Batteries</Text>
            <Text style={styles.tableSubtitle}>
              Battery inventory and installation details
            </Text>
          </View>

          <View style={styles.countBadge}>
            <Text style={styles.tableCount}>
              {batteries.length} {batteries.length === 1 ? "item" : "items"}
            </Text>
          </View>
        </View>

        <ScrollView
          horizontal
          style={styles.horizontalTableScroll}
          contentContainerStyle={styles.horizontalTableContent}
          showsHorizontalScrollIndicator
        >
          <View style={[styles.table, { width: tableWidth }]}>
            <View style={styles.headerRow}>
              <Text style={[styles.headerText, styles.modelColumn]}>Model</Text>
              <Text style={[styles.headerText, styles.brandColumn]}>Brand</Text>
              <Text style={[styles.headerText, styles.voltageColumn]}>
                Voltage
              </Text>
              <Text style={[styles.headerText, styles.capacityColumn]}>
                Capacity
              </Text>
              <Text style={[styles.headerText, styles.quantityColumn]}>
                Current qnt
              </Text>
              <Text style={[styles.headerText, styles.usedQuantityColumn]}>
                Used qnt
              </Text>
              <Text style={[styles.headerText, styles.stockColumn]}>
                Stock level
              </Text>
              <Text style={[styles.headerText, styles.costColumn]}>
                Current cost
              </Text>
              <Text style={[styles.headerText, styles.statusColumn]}>
                Status
              </Text>
              <Text style={[styles.headerText, styles.actionsColumn]}>
                Actions
              </Text>
            </View>

            <FlatList
              style={styles.batteryList}
              data={batteries}
              renderItem={renderBattery}
              keyExtractor={(item, index) =>
                item.id?.toString() ?? index.toString()
              }
              nestedScrollEnabled
              showsVerticalScrollIndicator
              ListEmptyComponent={
                <View style={styles.emptyState}>
                  <Text style={styles.emptyText}>No batteries found.</Text>
                </View>
              }
            />
          </View>
        </ScrollView>
      </View>
    </View>
  );
};

const StatCard = ({
  icon,
  label,
  value,
}: {
  icon: React.ComponentProps<typeof Feather>["name"];
  label: string;
  value: string;
}) => (
  <View style={styles.statCard}>
    <View style={styles.statCardTop}>
      <View style={styles.statIcon}>
        <Feather name={icon} size={15} color="#2B3856" />
      </View>
      <Feather name="more-horizontal" size={17} color="#94A3B8" />
    </View>
    <Text style={styles.statValue} numberOfLines={1}>
      {value}
    </Text>
    <Text style={styles.statLabel} numberOfLines={1}>
      {label}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: screenWidth * 0.9,
    maxWidth: 1500,
    alignSelf: "center",
    padding: 10,
    paddingBottom: 5,
    borderRadius: 15,
    // backgroundColor: "#EEF3F8",
    marginBottom: 5,
  },

  dashboardSection: {
    marginBottom: 12,
  },
  dashboardHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  dashboardTitle: {
    color: "#2B3856",
    fontSize: 18,
    fontWeight: "700",
  },
  dashboardSubtitle: {
    marginTop: 2,
    color: "#64748B",
    fontSize: 12,
  },
  dashboardIcon: {
    width: 34,
    height: 34,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
  },
  dashboard: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  statCard: {
    flexGrow: 1,
    flexBasis: screenWidth < 600 ? "45%" : 190,
    minWidth: 135,
    minHeight: 82,
    justifyContent: "center",
    paddingHorizontal: 12,
    paddingVertical: 9,
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#DEE7F0",
    borderLeftWidth: 1,
    borderLeftColor: "#2B3856",
    borderRadius: 12,
  },

  statCardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 9,
  },
  statIcon: {
    width: 26,
    height: 26,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 5,
    backgroundColor: "#F1F5F9",
    borderRadius: 8,
  },
  statValue: {
    color: "#2B3856",
    fontSize: 17,
    fontWeight: "700",
  },
  statLabel: {
    marginTop: 1,
    color: "#64748B",
    fontSize: 11,
    fontWeight: "500",
  },

  tableCard: {
    flex: 1,
    minHeight: 300,
    padding: 10,
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#DEE7F0",
    borderRadius: 16,
    overflow: "hidden",
    marginBottom: 5,
  },
  tableHeading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 6,
    paddingTop: 4,
    paddingBottom: 12,
  },
  tableTitle: {
    color: "#2B3856",
    fontSize: 16,
    fontWeight: "700",
  },
  tableSubtitle: {
    marginTop: 3,
    color: "#64748B",
    fontSize: 11,
  },
  countBadge: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: "#F1F5F9",
    borderRadius: 999,
  },
  tableCount: {
    color: "#475569",
    fontSize: 11,
    fontWeight: "600",
  },
  horizontalTableScroll: {
    flex: 1,
    minHeight: 0,
  },
  horizontalTableContent: {
    flexGrow: 1,
  },
  table: {
    width: TABLE_WIDTH,
    flex: 1,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 40,
    paddingHorizontal: 8,
    backgroundColor: "#e7ebee",
    borderRadius: 9,
  },
  headerText: {
    color: "#334155",
    fontSize: 12,
    fontWeight: "700",
  },
  batteryList: {
    flex: 1,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 48,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF2F7",
  },
  cell: {
    justifyContent: "center",
    paddingRight: 10,
  },
  cellText: {
    color: "#475569",
    fontSize: 12,
  },
  modelColumn: {
    width: 120,
  },
  brandColumn: {
    width: 140,
  },
  voltageColumn: {
    width: 90,
  },
  capacityColumn: {
    width: 95,
  },
  quantityColumn: {
    width: 100,
  },
  usedQuantityColumn: {
    width: 100,
  },
  stockColumn: {
    width: 100,
  },
  costColumn: {
    width: 120,
  },
  statusColumn: {
    width: 100,
  },
  actionsColumn: {
    width: 105,
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
  },
  statusBadge: {
    alignSelf: "flex-start",
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusOutOfStock: {
    backgroundColor: "#F1F5F9",
  },
  statusCritical: {
    backgroundColor: "#FEE2E2",
  },
  statusLow: {
    backgroundColor: "#FEF3C7",
  },
  statusHealthy: {
    backgroundColor: "#E8F7EE",
  },
  statusText: {
    fontSize: 10,
    fontWeight: "700",
  },
  statusOutOfStockText: {
    color: "#475569",
  },
  statusCriticalText: {
    color: "#B91C1C",
  },
  statusLowText: {
    color: "#A16207",
  },
  statusHealthyText: {
    color: "#15803D",
  },
  editButton: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 7,
    backgroundColor: "#F1F5F9",
    borderRadius: 8,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 120,
  },
  emptyText: {
    color: "#64748B",
    fontSize: 13,
  },
});

export default BatteriesScreen;
