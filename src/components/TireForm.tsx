import { Feather } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useEffect, useState } from "react";
import {
    FlatList,
    Modal,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { removeEmptyFormValues } from "../utils/formPayload";
import api from "./api";
import { FormTextInput as TextInput } from "./formTextInput";

type TireFormData = {
  manufacturer_id: number;
  brand: string;
  model: string;
  tire_size: string;
  ply_rating: string;
  purchase_date: string;
  cost: number;
};

type Manufacturer = {
  name?: string;
  id?: number;
  created_at?: string;
};

const TireForm = ({ Id, Purpose }: { Id: number; Purpose: string }) => {
  const [formData, setFormData] = useState<TireFormData>({
    manufacturer_id: 0,
    brand: "",
    model: "",
    tire_size: "",
    ply_rating: "",
    purchase_date: "",
    cost: 0,
  });
  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
  const [selectedManufacturer, setSelectedManufacturer] =
    useState<Manufacturer | null>(null);
  const [isCreatingManufacturer, setIsCreatingManufacturer] = useState(false);
  const [manufacturerName, setManufacturerName] = useState("");
  const [showManufacturerPicker, setShowManufacturerPicker] = useState(false);
  const [manufacturerSearch, setManufacturerSearch] = useState("");
  const [date, setDate] = useState(new Date());
  const [isLoading, setIsLoading] = useState(Id ? true : false);

  useEffect(() => {
    const loadForm = async () => {
      let availableManufacturers: Manufacturer[] = [];
      try {
        const response = await api.get("/manufacturer/all_manufacturers");
        availableManufacturers = Array.isArray(response.data)
          ? response.data
          : [];
        setManufacturers(availableManufacturers);
      } catch {
        setManufacturers([]);
      }

      if (Purpose === "edit") {
        try {
          const response = await api.get(`/tires/by_id/${Id}`);
          const data = response.data;
          const manufacturerId = Number(
            data?.manufacturer?.id ?? data?.manufacturer_id ?? 0,
          );
          setFormData({
            manufacturer_id: manufacturerId,
            brand: data?.brand ?? "",
            model: data?.model ?? "",
            tire_size: data?.tire_size ?? "",
            ply_rating: data?.ply_rating ?? "",
            purchase_date: data?.purchase_date ?? "",
            cost: Number(data?.cost ?? 0),
          });
          setSelectedManufacturer(
            data?.manufacturer ??
              availableManufacturers.find(
                (manufacturer) => manufacturer.id === manufacturerId,
              ) ??
              null,
          );
          if (data?.purchase_date) setDate(new Date(data.purchase_date));
        } catch (error) {
          console.error("Error fetching tire data:", error);
        }
      }

      setIsLoading(false);
    };

    loadForm();
  }, [Id, Purpose]);

  const handleOnchange = (name: keyof TireFormData, value: string) => {
    const nextValue = name === "cost" ? Number(value) || 0 : value;
    setFormData((prev) => ({ ...prev, [name]: nextValue }));
  };

  const handleManufacturerChange = (value: number | string) => {
    const manufacturerId = Number(value);
    setFormData((previous) => ({
      ...previous,
      manufacturer_id: manufacturerId,
    }));
    setSelectedManufacturer(
      manufacturers.find(
        (manufacturer) => manufacturer.id === manufacturerId,
      ) ?? null,
    );
  };

  const submitNewManufacturer = async () => {
    const response = await api.post("/manufacturer", {
      name: manufacturerName.trim(),
    });
    const manufacturer = response.data as Manufacturer;
    if (manufacturer.id == null) {
      throw new Error("Manufacturer response did not include an ID.");
    }
    setManufacturers((previous) => [...previous, manufacturer]);
    setSelectedManufacturer(manufacturer);
    return manufacturer.id;
  };

  const handleDateOnchange = (_event: any, selectedDate?: Date) => {
    const currentDate = selectedDate || date;
    if (!currentDate) {
      return;
    }

    setDate(currentDate);
    const formattedDate = currentDate.toISOString().split("T")[0];

    setFormData((prev) => ({
      ...prev,
      purchase_date: formattedDate,
    }));
  };

  const filteredManufacturers = manufacturers.filter((manufacturer) =>
    manufacturer.name
      ?.toLowerCase()
      .includes(manufacturerSearch.trim().toLowerCase()),
  );

  const closeManufacturerPicker = () => {
    setShowManufacturerPicker(false);
    setManufacturerSearch("");
  };

  const selectManufacturer = (manufacturer: Manufacturer) => {
    if (manufacturer.id != null) handleManufacturerChange(manufacturer.id);
    closeManufacturerPicker();
  };

  const handleSubmit = async () => {
    try {
      let manufacturerId = selectedManufacturer?.id;
      if (isCreatingManufacturer && manufacturerName.trim()) {
        manufacturerId = await submitNewManufacturer();
      }
      if (!manufacturerId) {
        alert("Select an existing manufacturer or enter a new one.");
        return;
      }

      const dataToSubmit = removeEmptyFormValues({
        ...formData,
        manufacturer_id: manufacturerId,
        cost: Number(formData.cost) || 0,
      });
      if (Purpose === "edit") {
        await api.patch(`/tires/${Id}/`, dataToSubmit);
        alert("Tire updated successfully!");
      } else {
        await api.post("/tires", dataToSubmit);
        alert("Tire created successfully!");
      }
    } catch (error) {
      console.error("Error submitting tire data:", error);
      alert("An error occurred while submitting the form. Please try again.");
    }
  };
  const {
    subContainer,
    sectionContainer,
    fieldContainer,
    fieldText,
    textInput,
    formButton,
  } = styles;

  const renderManufacturer = ({ item }: { item: Manufacturer }) => (
    <Pressable
      onPress={() => selectManufacturer(item)}
      style={styles.manufacturerItem}
      accessibilityRole="button"
      accessibilityLabel={`Select ${item.name ?? "manufacturer"}`}
    >
      <Text style={styles.manufacturerItemText}>{item.name}</Text>
      {selectedManufacturer?.id === item.id ? (
        <Feather name="check" size={17} color="#2B3856" />
      ) : null}
    </Pressable>
  );

  if (isLoading) {
    return (
      <View
        style={[
          subContainer,
          { justifyContent: "center", alignItems: "center" },
        ]}
      >
        <Text style={fieldText}>Loading...</Text>
      </View>
    );
  }

  return (
    <View style={subContainer}>
      <View style={sectionContainer}>
        <View style={fieldContainer}>
          <Text style={fieldText}>Manufacturer</Text>
          <View style={styles.sectionRow}>
            <TouchableOpacity
              onPress={() => {
                setIsCreatingManufacturer(false);
                setManufacturerName("");
              }}
              style={[
                styles.manufacturerModeButton,
                !isCreatingManufacturer &&
                  styles.manufacturerModeButtonSelected,
              ]}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.manufacturerModeText,
                  !isCreatingManufacturer &&
                    styles.manufacturerModeTextSelected,
                ]}
              >
                Select existing
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => {
                setIsCreatingManufacturer(true);
                setSelectedManufacturer(null);
                setFormData((previous) => ({
                  ...previous,
                  manufacturer_id: 0,
                }));
              }}
              style={[
                styles.manufacturerModeButton,
                isCreatingManufacturer && styles.manufacturerModeButtonSelected,
              ]}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.manufacturerModeText,
                  isCreatingManufacturer && styles.manufacturerModeTextSelected,
                ]}
              >
                Create new
              </Text>
            </TouchableOpacity>
          </View>
          {isCreatingManufacturer ? (
            <TextInput
              style={textInput}
              value={manufacturerName}
              onChangeText={setManufacturerName}
              placeholder="New manufacturer name"
            />
          ) : (
            <TouchableOpacity
              onPress={() => setShowManufacturerPicker(true)}
              style={styles.manufacturerSelect}
              activeOpacity={0.8}
              accessibilityRole="button"
              accessibilityLabel="Choose a manufacturer"
            >
              <Text
                style={[
                  styles.manufacturerSelectText,
                  !selectedManufacturer && styles.manufacturerPlaceholder,
                ]}
                numberOfLines={1}
              >
                {selectedManufacturer?.name ?? "Choose a manufacturer"}
              </Text>
              <Feather name="chevron-down" size={18} color="#64748B" />
            </TouchableOpacity>
          )}
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Brand</Text>
          <TextInput
            style={textInput}
            value={formData.brand}
            onChangeText={(text) => handleOnchange("brand", text)}
            placeholder=""
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Model</Text>
          <TextInput
            style={textInput}
            value={formData.model}
            onChangeText={(text) => handleOnchange("model", text)}
            placeholder=""
          />
        </View>
      </View>
      <View style={sectionContainer}>
        <View style={fieldContainer}>
          <Text style={fieldText}>Tire Size</Text>
          <TextInput
            style={textInput}
            value={formData.tire_size}
            onChangeText={(text) => handleOnchange("tire_size", text)}
            placeholder=""
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Ply Rating</Text>
          <TextInput
            style={textInput}
            value={formData?.ply_rating}
            onChangeText={(text) => handleOnchange("ply_rating", text)}
            placeholder=""
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Purchase Date</Text>

          {Platform.OS === "web" ? (
            <input
              style={textInput}
              type="date"
              value={date.toISOString().split("T")[0]}
              onChange={(e) =>
                handleDateOnchange(undefined, new Date(e.target.value))
              }
            />
          ) : (
            <DateTimePicker
              style={textInput}
              value={date}
              mode="date"
              is24Hour={true}
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={(event, selectedDate) =>
                handleDateOnchange(event, selectedDate)
              }
            />
          )}
        </View>
      </View>
      <View style={sectionContainer}>
        <View style={fieldContainer}>
          <Text style={fieldText}>Cost</Text>
          <TextInput
            style={textInput}
            value={formData?.cost?.toString()}
            onChangeText={(text) => handleOnchange("cost", text)}
            placeholder="Cost"
            keyboardType="numeric"
          />
        </View>
      </View>

      <Modal
        visible={showManufacturerPicker}
        transparent
        animationType="fade"
        onRequestClose={closeManufacturerPicker}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.manufacturerModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select manufacturer</Text>
              <Pressable
                onPress={closeManufacturerPicker}
                accessibilityRole="button"
                accessibilityLabel="Close manufacturer list"
              >
                <Feather name="x" size={20} color="#475569" />
              </Pressable>
            </View>
            <View style={styles.manufacturerSearch}>
              <Feather name="search" size={17} color="#64748B" />
              <TextInput
                style={styles.manufacturerSearchInput}
                value={manufacturerSearch}
                onChangeText={setManufacturerSearch}
                placeholder="Search manufacturers"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
            <FlatList
              style={styles.manufacturerList}
              data={filteredManufacturers}
              renderItem={renderManufacturer}
              keyExtractor={(item, index) =>
                item.id?.toString() ?? item.name ?? index.toString()
              }
              keyboardShouldPersistTaps="handled"
              ListEmptyComponent={
                <Text style={styles.emptyText}>No manufacturers found.</Text>
              }
            />
          </View>
        </View>
      </Modal>

      <TouchableOpacity
        style={[formButton, styles.submitButton]}
        onPress={handleSubmit}
      >
        <Text style={{ color: "white", fontSize: 15 }}>Submit</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flexGrow: 1,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: 12,
    width: "100%",
    maxWidth: 700,
    padding: 12,
    backgroundColor: "#E4E6EB",
  },

  sectionContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    width: "95%",
    padding: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
  },

  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    width: "100%",
  },

  fieldContainer: {
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "center",
    gap: 6,
    width: "48%",
    minHeight: 72,
    padding: 2,
  },
  fieldText: {
    color: "#334155",
    fontSize: 13,
    fontWeight: "600",
    width: "100%",
  },
  textInput: {
    width: "100%",
    minHeight: 40,
    color: "#334155",
    fontSize: 13,
    backgroundColor: "#F8F9FA",
    borderColor: "#D3DBE0",
    paddingHorizontal: 8,
    borderWidth: 1,
    borderRadius: 8,
  },

  formButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minHeight: 42,
    paddingHorizontal: 18,
    backgroundColor: "#2B3856",
    borderRadius: 8,
  },
  manufacturerModeButton: {
    flex: 1,
    minHeight: 36,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
    backgroundColor: "#F1F5F9",
    borderRadius: 8,
  },
  manufacturerModeButtonSelected: { backgroundColor: "#2B3856" },
  manufacturerModeText: {
    color: "#2B3856",
    fontSize: 12,
    fontWeight: "600",
  },
  manufacturerModeTextSelected: { color: "#FFFFFF" },
  manufacturerSelect: {
    minHeight: 40,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    backgroundColor: "#F8F9FA",
    borderWidth: 1,
    borderColor: "#D3DBE0",
    borderRadius: 8,
  },
  manufacturerSelectText: { flex: 1, color: "#334155", fontSize: 13 },
  manufacturerPlaceholder: { color: "#94A3B8" },
  modalOverlay: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
    backgroundColor: "rgba(15, 23, 42, 0.45)",
  },
  manufacturerModal: {
    width: "100%",
    maxWidth: 440,
    maxHeight: 560,
    padding: 14,
    gap: 10,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 28,
  },
  modalTitle: { color: "#2B3856", fontSize: 16, fontWeight: "700" },
  manufacturerSearch: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 10,
    backgroundColor: "#F8F9FA",
    borderWidth: 1,
    borderColor: "#D3DBE0",
    borderRadius: 8,
  },
  manufacturerSearchInput: {
    flex: 1,
    minHeight: 40,
    color: "#334155",
    fontSize: 13,
    backgroundColor: "transparent",
  },
  manufacturerList: { minHeight: 80, maxHeight: 430 },
  manufacturerItem: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF2F7",
  },
  manufacturerItemText: { color: "#334155", fontSize: 13 },
  emptyText: { paddingVertical: 16, color: "#64748B", fontSize: 13 },
  submitButton: {
    alignSelf: "center",
    marginTop: 4,
    marginBottom: 8,
  },
});

export default TireForm;
