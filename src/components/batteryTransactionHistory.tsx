import api from "@/src/components/api";
import BatteryTransactionForm from "@/src/components/batteryTransaction";
import { Feather } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
    Alert,
    Dimensions,
    FlatList,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

const screenWidth = Dimensions.get("window").width;
const TABLE_WIDTH = 950;

type Transaction = {
  id?: number;
  notes?: string;
  created_at?: string;
  mounting_mileage?: number;
  mileage_unit?: string;
  car_details?: {
    registration_number?: string;
    current_mileage?: number;
    mileage_unit?: string;
  };
};

type Battery = {
  model?: string;
  voltage?: number;
  voltage_unit?: string;
  capacity?: number;
  capacity_unit?: string;
  unit_cost?: number;
  initial_quantity?: number;
  current_quantity?: number;
  transactions?: Transaction[];
};

const formatNumber = (value?: number) =>
  value == null ? "—" : value.toLocaleString();

const BatteryTransactionHistory = ({ batteryId }: { batteryId: number }) => {
  const [battery, setBattery] = useState<Battery>();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  const deleteTransaction = async (transactionId: number) => {
    try {
      await api.delete(`/battery_transaction/${transactionId}`);
      setRefreshKey((value) => value + 1);
    } catch {
      alert("Failed to delete battery transaction.");
    }
  };

  const confirmDelete = (transactionId?: number) => {
    if (transactionId == null) {
      return;
    }

    Alert.alert("Delete transaction?", "This action cannot be undone.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => void deleteTransaction(transactionId),
      },
    ]);
  };

  useEffect(() => {
    const loadBattery = async () => {
      try {
        const response = await api.get(`/batteries/by_id/${batteryId}`);
        const batteryData = response.data as Battery;
        setBattery(batteryData);
        setTransactions(
          Array.isArray(batteryData.transactions)
            ? batteryData.transactions
            : [],
        );
      } catch {
        alert("Error fetching battery transactions.");
      }
    };

    loadBattery();
  }, [batteryId, refreshKey]);

  const renderTransaction = ({ item }: { item: Transaction }) => {
    const currentMileage = item.car_details?.current_mileage;
    const mountingMileage = item.mounting_mileage;
    const mileageUnit =
      item.car_details?.mileage_unit ?? item.mileage_unit ?? "km";
    const postInstallationMileage =
      currentMileage == null || mountingMileage == null
        ? undefined
        : currentMileage - mountingMileage;

    return (
      <View style={styles.row}>
        <Text style={[styles.cellText, styles.dateColumn]} numberOfLines={1}>
          {item.created_at?.split("T")[0] ?? "—"}
        </Text>
        <Text
          style={[styles.cellText, styles.registrationColumn]}
          numberOfLines={1}
        >
          {item.car_details?.registration_number ?? "—"}
        </Text>
        <Text style={[styles.cellText, styles.mileageColumn]} numberOfLines={1}>
          {mountingMileage == null
            ? "—"
            : `${formatNumber(mountingMileage)} ${mileageUnit}`}
        </Text>
        <Text
          style={[styles.cellText, styles.postMileageColumn]}
          numberOfLines={1}
        >
          {postInstallationMileage == null
            ? "—"
            : `${formatNumber(postInstallationMileage)} ${mileageUnit}`}
        </Text>
        <Text style={[styles.cellText, styles.notesColumn]} numberOfLines={2}>
          {item.notes || "—"}
        </Text>
        <View style={styles.actionColumn}>
          <TouchableOpacity
            onPress={() => confirmDelete(item.id)}
            style={styles.deleteButton}
            activeOpacity={0.8}
            accessibilityLabel="Delete battery transaction"
          >
            <Feather name="trash-2" size={15} color="#B91C1C" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  const usedQuantity = Math.max(
    Number(battery?.initial_quantity ?? 0) -
      Number(battery?.current_quantity ?? 0),
    0,
  );

  return (
    <View style={styles.container}>
      <View style={styles.heading}>
        <View style={styles.titleGroup}>
          <Feather name="battery" size={19} color="#2B3856" />
          <View style={styles.titleText}>
            <Text style={styles.title}>
              {battery?.model || "Battery transactions"}
            </Text>
            <Text style={styles.subtitle}>
              {battery?.voltage == null
                ? "Transaction history"
                : `${battery.voltage} ${battery.voltage_unit ?? "V"} battery`}
            </Text>
          </View>
        </View>
        <TouchableOpacity
          onPress={() => setShowForm(true)}
          style={styles.addButton}
          activeOpacity={0.85}
        >
          <Feather name="plus" size={16} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Add transaction</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.dashboard}>
        <SummaryCard
          label="Capacity"
          value={
            battery?.capacity == null
              ? "—"
              : `${formatNumber(battery.capacity)} ${battery.capacity_unit ?? "Ah"}`
          }
        />
        <SummaryCard
          label="Unit cost"
          value={`MWK ${formatNumber(battery?.unit_cost)}`}
        />
        <SummaryCard
          label="Current stock"
          value={formatNumber(battery?.current_quantity)}
        />
        <SummaryCard label="Used quantity" value={formatNumber(usedQuantity)} />
        <SummaryCard
          label="Transactions"
          value={formatNumber(transactions.length)}
        />
      </View>

      <View style={styles.tableCard}>
        <View style={styles.tableHeading}>
          <Text style={styles.tableTitle}>Transaction history</Text>
          <Text style={styles.tableCount}>
            {transactions.length}{" "}
            {transactions.length === 1 ? "record" : "records"}
          </Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.table}>
            <View style={styles.headerRow}>
              <Text style={[styles.headerText, styles.dateColumn]}>Date</Text>
              <Text style={[styles.headerText, styles.registrationColumn]}>
                Reg No
              </Text>
              <Text style={[styles.headerText, styles.mileageColumn]}>
                Installation Mil
              </Text>
              <Text style={[styles.headerText, styles.postMileageColumn]}>
                Post-Installation Mil
              </Text>
              <Text style={[styles.headerText, styles.notesColumn]}>Notes</Text>
              <Text style={[styles.headerText, styles.actionColumn]}>
                Action
              </Text>
            </View>
            <FlatList
              data={transactions}
              renderItem={renderTransaction}
              keyExtractor={(item, index) =>
                item.id?.toString() ?? index.toString()
              }
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <View style={styles.emptyState}>
                  <Text style={styles.emptyText}>No transactions found.</Text>
                </View>
              }
            />
          </View>
        </ScrollView>
      </View>

      <Modal
        visible={showForm}
        transparent
        animationType="fade"
        onRequestClose={() => setShowForm(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalForm}>
            <BatteryTransactionForm
              Id={batteryId}
              Purpose="create"
              onCancel={() => setShowForm(false)}
              onSuccess={() => {
                setShowForm(false);
                setRefreshKey((value) => value + 1);
              }}
            />
          </View>
        </View>
      </Modal>
    </View>
  );
};

const SummaryCard = ({ label, value }: { label: string; value: string }) => (
  <View style={styles.summaryCard}>
    <Text style={styles.summaryValue} numberOfLines={1}>
      {value}
    </Text>
    <Text style={styles.summaryLabel}>{label}</Text>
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
    marginBottom: 5,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 12,
    backgroundColor: "rgba(15, 23, 42, 0.45)",
  },
  modalForm: { width: "100%", maxWidth: 400 },
  heading: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 12,
  },
  titleGroup: { flex: 1, flexDirection: "row", alignItems: "center", gap: 10 },
  titleText: { flex: 1 },
  title: { color: "#2B3856", fontSize: 18, fontWeight: "700" },
  subtitle: { marginTop: 3, color: "#64748B", fontSize: 12 },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    minHeight: 38,
    paddingHorizontal: 12,
    backgroundColor: "#2B3856",
    borderRadius: 8,
  },
  addButtonText: { color: "#FFFFFF", fontSize: 12, fontWeight: "600" },
  dashboard: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 9,
    marginBottom: 12,
  },
  summaryCard: {
    flexGrow: 1,
    flexBasis: 145,
    minWidth: 125,
    minHeight: 64,
    justifyContent: "center",
    padding: 10,
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
  },
  summaryValue: { color: "#2B3856", fontSize: 15, fontWeight: "700" },
  summaryLabel: { marginTop: 3, color: "#64748B", fontSize: 11 },
  tableCard: {
    flex: 1,
    minHeight: 240,
    padding: 10,
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#DEE7F0",
    borderRadius: 10,
    overflow: "hidden",
  },
  tableHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 4,
    paddingBottom: 10,
  },
  tableTitle: { color: "#2B3856", fontSize: 15, fontWeight: "700" },
  tableCount: { color: "#64748B", fontSize: 11 },
  table: {
    width: Math.max(TABLE_WIDTH, Math.min(screenWidth * 0.9, 1500) - 60),
    flex: 1,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 40,
    paddingHorizontal: 8,
    backgroundColor: "#E7EBEE",
    borderRadius: 7,
  },
  headerText: { color: "#334155", fontSize: 11, fontWeight: "700" },
  row: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 48,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF2F7",
  },
  cellText: {
    paddingVertical: 7,
    paddingRight: 10,
    color: "#475569",
    fontSize: 12,
  },
  dateColumn: { width: 125, flexShrink: 0 },
  registrationColumn: { width: 155, flexShrink: 0 },
  mileageColumn: { width: 155, flexShrink: 0 },
  postMileageColumn: { width: 175, flexShrink: 0 },
  actionColumn: {
    width: 60,
    flexShrink: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  notesColumn: { width: 260, flexShrink: 0 },
  deleteButton: {
    width: 30,
    height: 30,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FEF2F2",
    borderRadius: 7,
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    minHeight: 120,
  },
  emptyText: { color: "#64748B", fontSize: 13 },
});

export default BatteryTransactionHistory;
