import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Dimensions,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import api from "./api";

type SparePart = {
  part_number?: string;
  name?: string;
  description?: string;
  initial_quantity?: number;
  unit_cost?: number;
  current_quantity?: number;
  manufacturer?: {
    name?: string;
    id?: number;
  };
  id?: number;
};

type SparePartsStats = {
  total_spare_parts?: number;
  total_used_quantity?: number;
  total_used_cost?: number;
  total_current_quantity?: number;
  total_current_cost?: number;
  total_stock_percentage?: number;
};

const dimensions = Dimensions.get("window");
const screenWidth = dimensions.width;
const MIN_TABLE_WIDTH = 1095;
const TABLE_WIDTH = Math.max(
  MIN_TABLE_WIDTH,
  Math.min(screenWidth * 0.9, 1500) - 40,
);
const TABLE_SCALE = TABLE_WIDTH / MIN_TABLE_WIDTH;

const formatNumber = (value?: number) =>
  value == null ? "—" : value.toLocaleString();

const CollectionsScreen = () => {
  const router = useRouter();

  const [spareParts, setSpareParts] = useState<SparePart[]>([]);
  const [selectedSpareParts, setSelectedSpareParts] =
    useState<SparePart | null>(null);
  const [showAddUsedModal, setShowAddUsedModal] = useState(false);
  const [collectionStats, setCollectionStats] = useState<SparePartsStats>({});

  const [sparePartFormData, setSparePartFormData] = useState({
    spare_part_collection_id: 0,
    serial_number: "",
    part_number: "",
  });

  const getCollectionstats = async () => {
    try {
      const response = await api.get("/spare_part/spare_parts_inventory_total");
      setCollectionStats(response.data);
    } catch (error) {
      alert(`error trying to get collection stats: ${error}`);
    }
  };

  const getSpareParts = async () => {
    try {
      const response = await api.get("/spare_part/all_spare_parts");
      setSpareParts(response.data || []);
    } catch (error) {
      alert(`Error Fetching Collection: ${error}`);
    }
  };

  useEffect(() => {
    getSpareParts();
    getCollectionstats();
  }, []);

  const gotoCollection = (collectionId: number) => {
    router.push({
      pathname: "/(tabs)/(spare_parts)/collection/[id]",
      params: { id: collectionId },
    });
  };

  const selectSparePart = (id: number) => {
    const thisPart = spareParts.find(
      (collection) => Number(collection?.id) === id,
    );

    setSelectedSpareParts(thisPart || null);
    setSparePartFormData((prev) => ({
      ...prev,
      spare_part_collection_id: id,
      part_number: thisPart?.part_number || "",
    }));
  };

  const handleOnChange = (field: string, value: string) => {
    setSparePartFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async () => {
    if (!sparePartFormData.serial_number.trim()) {
      return alert("Please add serial number to create this record.");
    }

    if (!sparePartFormData.spare_part_collection_id) {
      return alert(
        "Failed to select spare part collection. Please retry or contact the developer.",
      );
    }

    try {
      await api.post("/spare_part_used/", {
        spare_part_collection_id: sparePartFormData.spare_part_collection_id,
        serial_number: sparePartFormData.serial_number,
        part_number: sparePartFormData.part_number,
      });

      setShowAddUsedModal(false);
      setSparePartFormData({
        spare_part_collection_id: 0,
        serial_number: "",
        part_number: "",
      });
      setSelectedSpareParts(null);

      getSpareParts();
    } catch (error) {
      alert(`Failed to record spare part used: ${error}`);
    }
  };

  const renderItem = ({ item }: { item: SparePart }) => {
    const initialQuantity = Number(item.initial_quantity ?? 0);
    const currentQuantity = Number(item.current_quantity ?? 0);
    const usedQuantity = Math.max(initialQuantity - currentQuantity, 0);
    const stockLevel =
      initialQuantity > 0
        ? (currentQuantity / initialQuantity) * 100
        : currentQuantity === 0
          ? 0
          : undefined;

    return (
      <View style={styles.itemRow}>
        <Text
          style={[styles.itemCell, styles.partNumberColumn]}
          numberOfLines={1}
        >
          {item.part_number || "—"}
        </Text>
        <Text
          style={[styles.itemCell, styles.nameColumn]}
          numberOfLines={1}
          onPress={() => gotoCollection(Number(item.id))}
        >
          {item.name || "—"}
        </Text>
        <Text
          style={[styles.itemCell, styles.descriptionColumn]}
          numberOfLines={2}
        >
          {item.description || "—"}
        </Text>
        <Text
          style={[styles.itemCell, styles.unitCostColumn]}
          numberOfLines={1}
        >
          {item.unit_cost == null ? "—" : item.unit_cost.toLocaleString()}
        </Text>
        <Text
          style={[styles.itemCell, styles.quantityColumn]}
          numberOfLines={1}
        >
          {usedQuantity.toLocaleString()}
        </Text>
        <Text
          style={[styles.itemCell, styles.quantityColumn]}
          numberOfLines={1}
        >
          {currentQuantity.toLocaleString()}
        </Text>
        <Text style={[styles.itemCell, styles.stockColumn]} numberOfLines={1}>
          {stockLevel == null ? "—" : `${stockLevel.toFixed(1)}%`}
        </Text>

        <View style={styles.actionCell}>
          <TouchableOpacity
            onPress={() => {
              selectSparePart(Number(item?.id));
              setShowAddUsedModal(true);
            }}
            style={styles.actionButtonPrimary}
          >
            <Feather name="link" size={14} color="#2563eb" />
            <Text style={styles.actionButtonText}>Used</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() => gotoCollection(Number(item?.id))}
            style={styles.actionButtonSecondary}
            accessibilityLabel="View collection"
          >
            <Feather name="arrow-right" size={14} color="#475569" />
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  return (
    <ScrollView
      style={styles.subContainer}
      contentContainerStyle={styles.subContainerContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.topBar}>
        <Text style={styles.pageTitle}>Spare Part Collections</Text>
      </View>

      <View style={styles.dashboardContainer}>
        <MetricCard
          icon="package"
          label="Spare parts"
          value={formatNumber(collectionStats.total_spare_parts)}
        />
        <MetricCard
          icon="trending-down"
          label="Used quantity"
          value={formatNumber(collectionStats.total_used_quantity)}
        />
        <MetricCard
          icon="credit-card"
          label="Used cost"
          value={`MWK ${formatNumber(collectionStats.total_used_cost)}`}
        />
        <MetricCard
          icon="package"
          label="Current quantity"
          value={formatNumber(collectionStats.total_current_quantity)}
        />
        <MetricCard
          icon="credit-card"
          label="Current cost"
          value={`MWK ${formatNumber(collectionStats.total_current_cost)}`}
        />
        <MetricCard
          icon="trending-up"
          label="Stock level"
          value={
            collectionStats.total_stock_percentage == null
              ? "—"
              : `${formatNumber(collectionStats.total_stock_percentage)}%`
          }
        />
      </View>

      <View style={styles.tablePanel}>
        <View style={styles.tableHeaderLine}>
          <View>
            <Text style={styles.tableTitle}>Collections</Text>
            <Text style={styles.tableSubtitle}>Spare part stock and usage</Text>
          </View>
          <View style={styles.countBadge}>
            <Text style={styles.countText}>
              {spareParts.length} {spareParts.length === 1 ? "item" : "items"}
            </Text>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator>
          <View style={styles.table}>
            <View style={styles.headerRow}>
              <Text style={[styles.headerCell, styles.partNumberColumn]}>
                Part number
              </Text>
              <Text style={[styles.headerCell, styles.nameColumn]}>Name</Text>
              <Text style={[styles.headerCell, styles.descriptionColumn]}>
                Description
              </Text>
              <Text style={[styles.headerCell, styles.unitCostColumn]}>
                Unit cost
              </Text>
              <Text style={[styles.headerCell, styles.quantityColumn]}>
                Used qnt
              </Text>
              <Text style={[styles.headerCell, styles.quantityColumn]}>
                Current qnt
              </Text>
              <Text style={[styles.headerCell, styles.stockColumn]}>
                Stock level
              </Text>
              <Text style={styles.actionCellHeader}>Actions</Text>
            </View>

            <FlatList
              data={spareParts}
              renderItem={renderItem}
              keyExtractor={(item, index) =>
                item.id?.toString() ?? index.toString()
              }
              scrollEnabled={false}
              nestedScrollEnabled
              contentContainerStyle={styles.listStyle}
              ListEmptyComponent={
                <Text style={styles.emptyText}>No collections found.</Text>
              }
            />
          </View>
        </ScrollView>
      </View>

      <Modal
        animationType="slide"
        transparent
        visible={showAddUsedModal}
        onRequestClose={() => setShowAddUsedModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Spare Part Used</Text>
            </View>

            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Collection</Text>
              <Text style={styles.collectionName}>
                {selectedSpareParts?.name || "Select a collection"}
              </Text>
            </View>

            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Part Number</Text>
              <TextInput
                value={sparePartFormData.part_number}
                onChangeText={(text) => handleOnChange("part_number", text)}
                placeholder="Enter part number"
                placeholderTextColor="#94a3b8"
                style={styles.textInput}
              />
            </View>

            <View style={styles.fieldContainer}>
              <Text style={styles.fieldLabel}>Serial Number</Text>
              <TextInput
                value={sparePartFormData.serial_number}
                onChangeText={(text) => handleOnChange("serial_number", text)}
                placeholder="Enter serial number"
                placeholderTextColor="#94a3b8"
                style={styles.textInput}
              />
            </View>

            <View style={styles.modalButtonRow}>
              <TouchableOpacity
                style={styles.secondaryButton}
                onPress={() => setShowAddUsedModal(false)}
              >
                <Text style={styles.secondaryText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.primaryButton}
                onPress={handleSubmit}
              >
                <Text style={styles.primaryButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const MetricCard = ({
  icon,
  label,
  value,
}: {
  icon: React.ComponentProps<typeof Feather>["name"];
  label: string;
  value: string;
}) => (
  <View style={styles.dashboardElement}>
    <View style={styles.statCardTop}>
      <View style={styles.statIcon}>
        <Feather name={icon} size={15} color="#2B3856" />
      </View>
      <Feather name="more-horizontal" size={17} color="#94A3B8" />
    </View>
    <Text style={styles.metricValue} numberOfLines={1}>
      {value}
    </Text>
    <Text style={styles.metricLabel} numberOfLines={1}>
      {label}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  subContainer: {
    flex: 1,
    width: screenWidth * 0.9,
    maxWidth: 1500,
    alignSelf: "center",
    padding: 10,
  },

  subContainerContent: {
    flexGrow: 1,
    paddingBottom: 10,
  },

  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
    gap: 12,
  },

  pageTitle: {
    color: "#2B3856",
    fontSize: 18,
    fontWeight: "700",
  },

  dashboardContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 12,
  },

  dashboardElement: {
    flexGrow: 1,
    flexBasis: screenWidth < 600 ? "45%" : 180,
    minWidth: 135,
    minHeight: 82,
    justifyContent: "center",
    backgroundColor: "#f8f9fa",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#DEE7F0",
    paddingVertical: 9,
    paddingHorizontal: 12,
  },

  statCardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 7,
  },

  statIcon: {
    width: 26,
    height: 26,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#F1F5F9",
    borderRadius: 8,
  },

  metricValue: {
    color: "#2B3856",
    fontSize: 17,
    fontWeight: "700",
  },

  metricLabel: {
    marginTop: 1,
    color: "#64748B",
    fontSize: 11,
    fontWeight: "500",
  },

  tablePanel: {
    flex: 1,
    minHeight: 300,
    backgroundColor: "#f8f9fa",
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#DEE7F0",
    padding: 10,
    marginBottom: 5,
  },

  tableHeaderLine: {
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

  countText: {
    color: "#475569",
    fontSize: 11,
    fontWeight: "600",
  },

  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#2B3856",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
  },

  primaryButtonText: {
    color: "#ffffff",
    fontSize: 12.5,
    fontWeight: "700",
  },

  table: {
    width: TABLE_WIDTH,
  },

  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 40,
    paddingHorizontal: 8,
    backgroundColor: "#e7ebee",
    borderRadius: 9,
  },

  headerCell: {
    color: "#334155",
    fontSize: 12,
    fontWeight: "700",
  },

  partNumberColumn: {
    width: 130 * TABLE_SCALE,
  },

  nameColumn: {
    width: 170 * TABLE_SCALE,
  },

  descriptionColumn: {
    width: 250 * TABLE_SCALE,
  },

  unitCostColumn: {
    width: 120 * TABLE_SCALE,
  },

  quantityColumn: {
    width: 100 * TABLE_SCALE,
  },

  stockColumn: {
    width: 120 * TABLE_SCALE,
  },

  actionCellHeader: {
    width: 105 * TABLE_SCALE,
    color: "#334155",
    fontSize: 12,
    fontWeight: "700",
  },

  listStyle: {
    backgroundColor: "#ffffff",
  },

  itemRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: 48,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF2F7",
  },

  itemCell: {
    color: "#475569",
    fontSize: 12,
    paddingRight: 10,
  },

  actionCell: {
    width: 105 * TABLE_SCALE,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 6,
  },

  actionButtonPrimary: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#eff6ff",
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 8,
  },

  emptyText: {
    padding: 16,
    color: "#64748B",
    fontSize: 13,
  },

  actionButtonText: {
    color: "#2563eb",
    fontSize: 12,
    fontWeight: "600",
  },

  actionButtonSecondary: {
    width: 28,
    height: 28,
    borderRadius: 8,
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    alignItems: "center",
    justifyContent: "center",
  },

  modalOverlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(15, 23, 42, 0.35)",
  },

  modalCard: {
    width: 420,
    backgroundColor: "#ffffff",
    borderRadius: 18,
    padding: 18,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  },

  modalHeader: {
    marginBottom: 12,
  },

  modalTitle: {
    color: "#14213d",
    fontSize: 22,
    fontWeight: "700",
  },

  fieldContainer: {
    marginBottom: 12,
  },

  fieldLabel: {
    color: "#334155",
    fontSize: 12.5,
    fontWeight: "600",
    marginBottom: 8,
  },

  collectionName: {
    color: "#0f172a",
    fontSize: 15,
    fontWeight: "600",
    backgroundColor: "#f8fafc",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    paddingVertical: 10,
    paddingHorizontal: 12,
  },

  textInput: {
    width: "100%",
    minHeight: 42,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#dfe7f2",
    backgroundColor: "#ffffff",
    paddingHorizontal: 12,
    color: "#0f172a",
  },

  modalButtonRow: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 8,
  },

  secondaryButton: {
    paddingVertical: 9,
    paddingHorizontal: 16,
    backgroundColor: "#eef2ff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#dfe7f2",
  },

  secondaryText: {
    color: "#1e3a8a",
    fontSize: 14,
    fontWeight: "700",
  },
});

export default CollectionsScreen;
