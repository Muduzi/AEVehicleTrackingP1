import { Feather } from "@expo/vector-icons";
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
import DropDownList from "./dropDownList";
import { FormTextInput as TextInput } from "./formTextInput";

type BatteryFormData = {
  manufacturer_id: number;
  serial_number: string;
  model: string;
  currency: string;
  cost: number;
  voltage_unit: string;
  voltage: number;
  capacity_unit: string;
  capacity: number;
  status: string;
};

type Manufacturer = {
  name?: string;
  id?: number;
  created_at?: string;
};

const BatteryForm = ({ Id, Purpose }: { Id: number; Purpose: string }) => {
  const [selectedManufacturer, setSelectedManufacturer] =
    useState<Manufacturer | null>(null);

  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
  const [formData, setFormData] = useState<BatteryFormData>({
    serial_number: "",
    manufacturer_id: 0,
    model: "",
    currency: "",
    cost: 0,
    voltage_unit: "",
    voltage: 0,
    capacity_unit: "",
    capacity: 0,
    status: "",
  });
  const [existingModal, setExistingModal] = useState<boolean>(false);
  const [addNewModal, setAddNewModal] = useState<boolean>(false);
  const [searchItem, setSearchItem] = useState("");

  useEffect(() => {
    const loadData = async () => {
      let availableManufacturers: Manufacturer[] = [];
      try {
        const response = await api.get("/manufacturers/all_manufacturers");
        availableManufacturers = Array.isArray(response.data)
          ? response.data
          : [];
        setManufacturers(availableManufacturers);
      } catch (error) {
        alert(`Error fetching manufacturers: ${error}`);
      }

      if (!Id) return;

      try {
        const response = await api.get(`/batteries/by_id/${Id}`);
        const battery = response.data;
        const manufacturerId = Number(
          battery?.manufacturer?.id ?? battery?.manufacturer_id ?? 0,
        );
        setFormData({
          serial_number: battery?.serial_number ?? "",
          manufacturer_id: manufacturerId,
          model: battery?.model ?? "",
          currency: battery?.currency ?? "",
          cost: battery?.cost ?? 0,
          voltage_unit: battery?.voltage_unit ?? "",
          voltage: battery?.voltage ?? 0,
          capacity_unit: battery?.capacity_unit ?? "",
          capacity: battery?.capacity ?? 0,
          status: battery?.status ?? "In-Stock",
        });
        setSelectedManufacturer(
          battery?.manufacturer ??
            availableManufacturers.find(
              (manufacturer) => manufacturer.id === manufacturerId,
            ) ??
            null,
        );
      } catch (error) {
        alert(`Error fetching battery data: ${error}`);
      }
    };

    loadData();
  }, [Id]);

  const handleManufacturerChange = (value: number | string) => {
    const manufacturerId = Number(value);
    setFormData((prev) => ({ ...prev, manufacturer_id: manufacturerId }));
    const selected =
      manufacturers.find(
        (manufacturer) => manufacturer.id === manufacturerId,
      ) || null;
    setSelectedManufacturer(selected);
  };

  const handleManufacturerNameChange = (name: string) => {
    setSelectedManufacturer((previous) => {
      if (previous) {
        return { ...previous, name };
      }
      return { name };
    });
  };

  const submitNewManufacturer = async (manufacturerName: string) => {
    try {
      const response = await api.post("/manufacturer", {
        name: manufacturerName,
      });
      const manufacturer = response.data as Manufacturer;
      if (manufacturer.id == null) {
        throw new Error("Manufacturer response did not include an ID.");
      }
      setManufacturers((previous) => [...previous, manufacturer]);
      setSelectedManufacturer(manufacturer);
      setFormData((previous) => ({
        ...previous,
        manufacturer_id: manufacturer.id ?? 0,
      }));
      return manufacturer.id;
    } catch (error) {
      alert(`Error submitting manufacturer: ${error}`);
      throw error;
    }
  };

  const handleOnchange = (name: keyof BatteryFormData, value: string) => {
    const numericFields = ["cost", "voltage", "capacity"];
    const convertedValue = numericFields.includes(name)
      ? Number(value) || 0
      : value;

    setFormData((prev) => ({ ...prev, [name]: convertedValue }));
  };

  const handleSubmit = async () => {
    try {
      let manufacturerId = selectedManufacturer?.id;
      if (!manufacturerId && selectedManufacturer?.name?.trim()) {
        manufacturerId = await submitNewManufacturer(
          selectedManufacturer.name.trim(),
        );
      }
      if (!manufacturerId) {
        alert("Select an existing manufacturer or enter a new one.");
        return;
      }
      const dataToSubmit = {
        ...formData,
        manufacturer_id: manufacturerId,
      };

      if (Purpose === "edit") {
        await api.patch(`/batteries/${Id}/`, dataToSubmit);
        alert("Battery updated successfully!");
      }
      if (Purpose === "create") {
        await api.post("/batteries", dataToSubmit);
        alert("Battery created successfully!");
      }
    } catch (error) {
      alert(`Error submitting battery data:" ${error}`);
      alert("An error occurred while submitting the form. Please try again.");
    }
  };

  const filteredManufacturers = manufacturers.filter((manufacturer) =>
    manufacturer.name?.toLowerCase().includes(searchItem.trim().toLowerCase()),
  );
  const setExisting = (status: boolean) => {
    setExistingModal(status);
    if (!status) setSearchItem("");
  };
  const setAddNew = (status: boolean) => {
    setAddNewModal(status);
    if (status) {
      setSelectedManufacturer({ name: "" });
      setFormData((previous) => ({ ...previous, manufacturer_id: 0 }));
    }
  };

  const statusOptions = [
    { label: "In-Stock", value: "In-Stock" },
    { label: "Mounted", value: "Mounted" },
    { label: "Dis-Mounted", value: "Dis-Mounted" },
  ];

  const {
    subContainer,
    sectionContainer,
    fieldContainer,
    fieldText,
    textInput,
    sectionRow,
    formButton,
    submitButton,
    submitButtonText,
    normalButton,
    normalButtonText,
    existingOverlay,
    selectExestingContainer,
    closeButton,
    modalHeader,
    modalTitle,
    emptyText,
    searchInputContainer,
    searchInput,
    existingListContainer,
    existingListItem,
  } = styles;

  const renderItem = ({ item }: { item: Manufacturer }) => {
    return (
      <Pressable
        onPress={() => {
          if (item.id != null) handleManufacturerChange(item.id);
          setExisting(false);
        }}
        style={existingListItem}
        accessibilityRole="button"
        accessibilityLabel={`Select ${item.name ?? "manufacturer"}`}
      >
        <Text>{item.name}</Text>
        {selectedManufacturer?.id === item.id ? (
          <Feather name="check" size={17} color="#2B3856" />
        ) : null}
      </Pressable>
    );
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={subContainer}
      keyboardShouldPersistTaps="handled"
    >
      <View style={sectionContainer}>
        <View style={fieldContainer}>
          <Text style={fieldText}>Serial Number</Text>
          <TextInput
            style={textInput}
            value={formData.serial_number}
            onChangeText={(text) => handleOnchange("serial_number", text)}
            placeholder="Enter serial number"
          />
        </View>
        <View style={fieldContainer}>
          <View style={sectionRow}>
            <Text style={fieldText}>Manufacturer</Text>
            {addNewModal ? (
              <Pressable onPress={() => setAddNew(false)} style={closeButton}>
                <Feather name="x" size={18} color={"#2B3856"} />
              </Pressable>
            ) : (
              ""
            )}
          </View>
          {addNewModal ? (
            <View style={sectionRow}>
              <TextInput
                style={textInput}
                value={selectedManufacturer?.name}
                onChangeText={handleManufacturerNameChange}
                placeholder="manufacturer name_"
              />
            </View>
          ) : (
            <View style={sectionRow}>
              <TouchableOpacity
                onPress={() => setExisting(true)}
                style={[formButton, normalButton]}
              >
                <Feather name="search" size={17} color={"#2B3856"} />
                <Text style={normalButtonText} numberOfLines={1}>
                  {selectedManufacturer?.name || "Existing"}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => setAddNew(true)}
                style={[formButton, normalButton]}
              >
                <Feather name="plus" size={17} color={"#2B3856"} />
                <Text style={normalButtonText}>Add New</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </View>
      <View style={sectionContainer}>
        <View style={fieldContainer}>
          <Text style={fieldText}>Model</Text>
          <TextInput
            style={textInput}
            value={formData.model}
            onChangeText={(text) => handleOnchange("model", text)}
            placeholder="Enter model"
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Status</Text>
          <DropDownList
            title="Status"
            items={statusOptions}
            selectedValue={formData?.status}
            onSelectItem={(value) => handleOnchange("status", value)}
            style={[textInput, { width: "100%", minHeight: 30, zIndex: 20 }]}
          />
        </View>
      </View>
      <View style={sectionContainer}>
        <View style={fieldContainer}>
          <Text style={fieldText}>Currency</Text>
          <TextInput
            style={textInput}
            value={formData?.currency}
            onChangeText={(text) => handleOnchange("currency", text)}
            placeholder="Enter currency"
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Cost</Text>
          <TextInput
            style={textInput}
            value={formData.cost ? formData.cost.toString() : "0"}
            onChangeText={(text) => handleOnchange("cost", text)}
            placeholder="Cost"
          />
        </View>
      </View>
      <View style={sectionContainer}>
        <View style={fieldContainer}>
          <Text style={fieldText}>Capacity Units</Text>
          <TextInput
            style={textInput}
            value={formData?.capacity_unit}
            onChangeText={(text) => handleOnchange("capacity_unit", text)}
            placeholder="Enter capacity units"
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Capacity</Text>
          <TextInput
            style={textInput}
            value={formData.capacity ? formData.capacity.toString() : "0"}
            onChangeText={(text) => handleOnchange("capacity", text)}
            placeholder="Capacity"
          />
        </View>
      </View>

      <View style={sectionContainer}>
        <View style={fieldContainer}>
          <Text style={fieldText}>Voltage Units</Text>
          <TextInput
            style={textInput}
            value={formData?.voltage_unit}
            onChangeText={(text) => handleOnchange("voltage_unit", text)}
            placeholder="Enter voltage units"
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Voltage</Text>
          <TextInput
            style={textInput}
            value={formData.voltage ? formData.voltage.toString() : "0"}
            onChangeText={(text) => handleOnchange("voltage", text)}
            placeholder="Voltage"
          />
        </View>
      </View>
      <Modal
        animationType="fade"
        transparent
        visible={existingModal}
        onRequestClose={() => setExisting(false)}
      >
        <View style={existingOverlay}>
          <View style={selectExestingContainer}>
            <View style={modalHeader}>
              <Text style={modalTitle}>Select manufacturer</Text>
              <Pressable
                onPress={() => setExisting(false)}
                style={closeButton}
                accessibilityRole="button"
                accessibilityLabel="Close manufacturer list"
              >
                <Feather name="x" size={20} color="#475569" />
              </Pressable>
            </View>
            <View style={searchInputContainer}>
              <Feather name="search" size={17} color="#64748B" />
              <TextInput
                value={searchItem}
                style={searchInput}
                onChangeText={setSearchItem}
                placeholder="Search manufacturers"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>
            <View style={existingListContainer}>
              <FlatList
                data={filteredManufacturers}
                renderItem={renderItem}
                keyExtractor={(item, index) =>
                  item.id?.toString() ?? item.name ?? index.toString()
                }
                keyboardShouldPersistTaps="handled"
                ListEmptyComponent={
                  <Text style={emptyText}>No manufacturers found.</Text>
                }
              />
            </View>
          </View>
        </View>
      </Modal>
      <TouchableOpacity
        onPress={() => handleSubmit()}
        style={[formButton, submitButton]}
      >
        <Text style={submitButtonText}>
          {Purpose === "edit" ? "update" : "add battery"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flexGrow: 1,
    flexDirection: "column",
    alignSelf: "center",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    rowGap: 12,
    width: "100%",
    maxWidth: 700,
    padding: 12,
    backgroundColor: "transparent",
  },

  sectionContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    width: "100%",
    padding: 12,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    backgroundColor: "#FFFFFF",
  },

  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    minHeight: 40,
    gap: 8,
  },

  fieldContainer: {
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "center",
    gap: 6,
    width: "48%",
    minHeight: 72,
    padding: 2,
    backgroundColor: "#FFFFFF",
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
    paddingHorizontal: 8,
    backgroundColor: "#F8F9FA",
    borderColor: "#D3DBE0",
    borderWidth: 1,
    borderRadius: 8,
  },

  formButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 8,
  },

  submitButton: {
    alignSelf: "center",
    minHeight: 42,
    marginTop: 6,
    marginBottom: 8,
    paddingHorizontal: 18,
    backgroundColor: "#2B3856",
  },

  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },

  normalButton: {
    flex: 1,
    minHeight: 36,
    paddingHorizontal: 10,
    backgroundColor: "#F8F9FA",
    borderWidth: 1,
    borderColor: "#D3DBE0",
    borderRadius: 8,
  },

  normalButtonText: {
    color: "#2B3856",
    fontSize: 12,
    fontWeight: "600",
  },

  existingOverlay: {
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-start",
    padding: 16,
    backgroundColor: "rgba(15, 23, 42, 0.45)",
  },

  selectExestingContainer: {
    flexDirection: "column",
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
  emptyText: { paddingVertical: 16, color: "#64748B", fontSize: 13 },
  addNewContainer: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-start",
    width: 450,
    height: 500,
    marginTop: 50,
    backgroundColor: "white",
    borderRadius: 10,
  },

  closeButtonContainer: {
    alignItems: "flex-end",
    position: "relative",
    width: "98%",
    height: "auto",
    marginTop: 5,
    backgroundColor: "transparent",
  },
  closeButton: {
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    width: "auto",
    height: "auto",
    paddingHorizontal: 7,
    paddingVertical: 3,
    marginLeft: 10,
    backgroundColor: "transprent",
    borderRadius: 10,
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    width: "100%",
    minHeight: 44,
    paddingHorizontal: 10,
    backgroundColor: "#F8F9FA",
    borderWidth: 1,
    borderColor: "#D3DBE0",
    borderRadius: 8,
  },

  searchInput: {
    flex: 1,
    minHeight: 40,
    fontSize: 13,
    color: "#334155",
    backgroundColor: "transparent",
  },

  existingListContainer: {
    minHeight: 80,
    maxHeight: 430,
    width: "100%",
  },
  existingListItem: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF2F7",
  },

  addImageOverlay: {},
});
export default BatteryForm;
