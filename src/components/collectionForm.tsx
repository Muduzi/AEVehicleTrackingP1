import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    FlatList,
    Modal,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import api from "./api";
import { FormTextInput as TextInput } from "./formTextInput";

interface CollectionFormProps {
  ID: number;
  Purpose: string;
}

type Manufacturer = {
  id: number;
  name: string;
};

type SparePartFields = {
  part_number: string;
  name: string;
  description: string;
  initial_quantity: number;
  unit_cost: number;
  measuring_unit?: string;
  location?: string;
  reorder_level?: number;
};

type FormValues = {
  part_number: string;
  name: string;
  description: string;
  initial_quantity: string;
  unit_cost: string;
  measuring_unit: string;
  location: string;
  reorder_level: string;
};

const CollectionForm = ({ Purpose }: CollectionFormProps) => {
  const router = useRouter();
  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
  const [selectedManufacturer, setSelectedManufacturer] =
    useState<Manufacturer | null>(null);
  const [manufacturerMode, setManufacturerMode] = useState<"existing" | "new">(
    "existing",
  );
  const [manufacturerName, setManufacturerName] = useState("");
  const [searchText, setSearchText] = useState("");
  const [showManufacturerPicker, setShowManufacturerPicker] = useState(false);
  const [isLoadingManufacturers, setIsLoadingManufacturers] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [form, setForm] = useState<FormValues>({
    part_number: "",
    name: "",
    description: "",
    initial_quantity: "0",
    unit_cost: "0",
    measuring_unit: "",
    location: "",
    reorder_level: "",
  });

  useEffect(() => {
    const loadManufacturers = async () => {
      try {
        const response = await api.get("/manufacturer/all_manufacturers/");
        setManufacturers(Array.isArray(response.data) ? response.data : []);
      } catch {
        setManufacturers([]);
      } finally {
        setIsLoadingManufacturers(false);
      }
    };

    loadManufacturers();
  }, []);

  const updateField = (field: keyof FormValues, value: string) => {
    setForm((previous) => ({ ...previous, [field]: value }));
  };

  const filteredManufacturers = manufacturers.filter((manufacturer) =>
    manufacturer.name.toLowerCase().includes(searchText.trim().toLowerCase()),
  );

  const selectManufacturer = (manufacturer: Manufacturer) => {
    setSelectedManufacturer(manufacturer);
    setShowManufacturerPicker(false);
    setSearchText("");
  };

  const handleSubmit = async () => {
    if (!form.part_number.trim() || !form.name.trim()) {
      alert("Enter a part number and spare part name.");
      return;
    }

    if (manufacturerMode === "existing" && !selectedManufacturer?.id) {
      alert("Select a manufacturer.");
      return;
    }

    if (manufacturerMode === "new" && !manufacturerName.trim()) {
      alert("Enter a manufacturer name.");
      return;
    }

    const sparePart: SparePartFields = {
      part_number: form.part_number.trim(),
      name: form.name.trim(),
      description: form.description.trim(),
      initial_quantity: Number(form.initial_quantity) || 0,
      unit_cost: Number(form.unit_cost) || 0,
      ...(form.measuring_unit.trim()
        ? { measuring_unit: form.measuring_unit.trim() }
        : {}),
      ...(form.location.trim() ? { location: form.location.trim() } : {}),
      ...(form.reorder_level.trim()
        ? { reorder_level: Number(form.reorder_level) }
        : {}),
    };

    setIsSaving(true);
    try {
      if (manufacturerMode === "existing") {
        await api.post("/spare_part/", {
          ...sparePart,
          manufacturer_id: selectedManufacturer!.id,
        });
      } else {
        await api.post("/spare_part/manufacturer_and_spare_part", {
          ...sparePart,
          manufacturer: { name: manufacturerName.trim() },
        });
      }

      router.push("/(tabs)/(spare_parts)/collections");
    } catch (error) {
      alert(`Failed to save this spare part: ${error}`);
    } finally {
      setIsSaving(false);
    }
  };

  const renderManufacturer = ({ item }: { item: Manufacturer }) => (
    <Pressable
      onPress={() => selectManufacturer(item)}
      style={styles.manufacturerItem}
    >
      <Text style={styles.manufacturerName}>{item.name}</Text>
      {selectedManufacturer?.id === item.id ? (
        <Feather name="check" size={17} color="#2B3856" />
      ) : null}
    </Pressable>
  );

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.pageContent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.title}>
            {Purpose === "edit" ? "Edit Spare Part" : "Add Spare Part"}
          </Text>
          <Text style={styles.subtitle}>
            Add a part under an existing or new manufacturer.
          </Text>
        </View>

        <Text style={styles.label}>Manufacturer</Text>
        <View style={styles.modeRow}>
          <TouchableOpacity
            onPress={() => setManufacturerMode("existing")}
            style={[
              styles.modeButton,
              manufacturerMode === "existing" && styles.modeButtonSelected,
            ]}
            activeOpacity={0.8}
          >
            <Feather
              name="search"
              size={15}
              color={manufacturerMode === "existing" ? "#FFFFFF" : "#2B3856"}
            />
            <Text
              style={[
                styles.modeButtonText,
                manufacturerMode === "existing" &&
                  styles.modeButtonTextSelected,
              ]}
            >
              Select existing
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setManufacturerMode("new")}
            style={[
              styles.modeButton,
              manufacturerMode === "new" && styles.modeButtonSelected,
            ]}
            activeOpacity={0.8}
          >
            <Feather
              name="plus"
              size={15}
              color={manufacturerMode === "new" ? "#FFFFFF" : "#2B3856"}
            />
            <Text
              style={[
                styles.modeButtonText,
                manufacturerMode === "new" && styles.modeButtonTextSelected,
              ]}
            >
              Create new
            </Text>
          </TouchableOpacity>
        </View>

        {manufacturerMode === "existing" ? (
          <TouchableOpacity
            onPress={() => setShowManufacturerPicker(true)}
            style={styles.manufacturerSelect}
            activeOpacity={0.8}
          >
            <Text
              style={[
                styles.manufacturerSelectText,
                !selectedManufacturer && styles.placeholder,
              ]}
              numberOfLines={1}
            >
              {selectedManufacturer?.name ?? "Choose a manufacturer"}
            </Text>
            <Feather name="chevron-down" size={18} color="#64748B" />
          </TouchableOpacity>
        ) : (
          <TextInput
            style={styles.input}
            value={manufacturerName}
            onChangeText={setManufacturerName}
            placeholder="New manufacturer name"
          />
        )}

        <View style={styles.fields}>
          <View style={styles.field}>
            <Text style={styles.label}>Part number</Text>
            <TextInput
              style={styles.input}
              value={form.part_number}
              onChangeText={(value) => updateField("part_number", value)}
              placeholder="Enter part number"
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Spare part name</Text>
            <TextInput
              style={styles.input}
              value={form.name}
              onChangeText={(value) => updateField("name", value)}
              placeholder="Enter spare part name"
            />
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Description</Text>
            <TextInput
              style={[styles.input, styles.descriptionInput]}
              value={form.description}
              onChangeText={(value) => updateField("description", value)}
              placeholder="Optional description"
              multiline
              textAlignVertical="top"
            />
          </View>
          <View style={[styles.fieldRow, styles.quantityRow]}>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Initial quantity</Text>
              <TextInput
                style={styles.input}
                value={form.initial_quantity}
                onChangeText={(value) => updateField("initial_quantity", value)}
                placeholder="0"
                keyboardType="numeric"
              />
            </View>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Unit cost</Text>
              <TextInput
                style={styles.input}
                value={form.unit_cost}
                onChangeText={(value) => updateField("unit_cost", value)}
                placeholder="0"
                keyboardType="numeric"
              />
            </View>
          </View>
          <View style={styles.fieldRow}>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Measuring unit (optional)</Text>
              <TextInput
                style={styles.input}
                value={form.measuring_unit}
                onChangeText={(value) => updateField("measuring_unit", value)}
                placeholder="e.g. piece"
              />
            </View>
            <View style={styles.fieldHalf}>
              <Text style={styles.label}>Reorder level (optional)</Text>
              <TextInput
                style={styles.input}
                value={form.reorder_level}
                onChangeText={(value) => updateField("reorder_level", value)}
                placeholder="0"
                keyboardType="numeric"
              />
            </View>
          </View>
          <View style={styles.field}>
            <Text style={styles.label}>Location (optional)</Text>
            <TextInput
              style={styles.input}
              value={form.location}
              onChangeText={(value) => updateField("location", value)}
              placeholder="Storage location"
            />
          </View>
        </View>

        <TouchableOpacity
          onPress={handleSubmit}
          style={styles.submitButton}
          activeOpacity={0.85}
          disabled={isSaving}
        >
          <Text style={styles.submitButtonText}>
            {isSaving ? "Saving..." : "Save spare part"}
          </Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={showManufacturerPicker}
        transparent
        animationType="fade"
        onRequestClose={() => setShowManufacturerPicker(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.manufacturerModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select manufacturer</Text>
              <TouchableOpacity
                onPress={() => setShowManufacturerPicker(false)}
                accessibilityLabel="Close manufacturer list"
              >
                <Feather name="x" size={20} color="#475569" />
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.input}
              value={searchText}
              onChangeText={setSearchText}
              placeholder="Search manufacturers"
            />
            {isLoadingManufacturers ? (
              <Text style={styles.emptyText}>Loading manufacturers...</Text>
            ) : (
              <FlatList
                data={filteredManufacturers}
                renderItem={renderManufacturer}
                keyExtractor={(item) => item.id.toString()}
                keyboardShouldPersistTaps="handled"
                ListEmptyComponent={
                  <Text style={styles.emptyText}>No manufacturers found.</Text>
                }
              />
            )}
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  page: {
    flex: 1,
    width: "100%",
    backgroundColor: "transparent",
  },
  pageContent: { alignItems: "center", padding: 12 },
  card: {
    width: "100%",
    maxWidth: 560,
    padding: 16,
    gap: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
  },
  header: {
    paddingBottom: 12,
    marginBottom: 4,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF2F7",
  },
  title: { color: "#2B3856", fontSize: 19, fontWeight: "700" },
  subtitle: { marginTop: 4, color: "#64748B", fontSize: 12 },
  label: {
    marginBottom: 8,
    color: "#334155",
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "600",
  },
  modeRow: { flexDirection: "row", gap: 8, marginBottom: 4 },
  modeButton: {
    flex: 1,
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 8,
    backgroundColor: "#F1F5F9",
    borderRadius: 8,
  },
  modeButtonSelected: { backgroundColor: "#2B3856" },
  modeButtonText: { color: "#2B3856", fontSize: 12, fontWeight: "600" },
  modeButtonTextSelected: { color: "#FFFFFF" },
  manufacturerSelect: {
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10,
    backgroundColor: "#F8F9FA",
    borderWidth: 1,
    borderColor: "#D3DBE0",
    borderRadius: 8,
  },
  manufacturerSelectText: { flex: 1, color: "#334155", fontSize: 13 },
  placeholder: { color: "#94A3B8" },
  fields: { gap: 14, marginTop: 8 },
  field: { flex: 1 },
  fieldRow: { flexDirection: "row", gap: 12, marginBottom: 4 },
  quantityRow: { marginTop: 10 },
  fieldHalf: { flex: 1, minWidth: 0 },
  input: {
    width: "100%",
    minHeight: 44,
    paddingHorizontal: 10,
    color: "#334155",
    fontSize: 13,
    backgroundColor: "#F8F9FA",
    borderWidth: 1,
    borderColor: "#D3DBE0",
    borderRadius: 8,
  },
  descriptionInput: { minHeight: 72, paddingVertical: 8 },
  submitButton: {
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    marginTop: 6,
    paddingHorizontal: 20,
    backgroundColor: "#2B3856",
    borderRadius: 8,
  },
  submitButtonText: { color: "#FFFFFF", fontSize: 13, fontWeight: "600" },
  modalOverlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    backgroundColor: "rgba(15, 23, 42, 0.45)",
  },
  manufacturerModal: {
    width: "100%",
    maxWidth: 420,
    maxHeight: 560,
    padding: 14,
    gap: 10,
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  modalTitle: { color: "#2B3856", fontSize: 16, fontWeight: "700" },
  manufacturerItem: {
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF2F7",
  },
  manufacturerName: { color: "#334155", fontSize: 13 },
  emptyText: { paddingVertical: 16, color: "#64748B", fontSize: 13 },
});

export default CollectionForm;
