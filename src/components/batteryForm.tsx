import { Feather } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import api from "./api";
import DropDownList from "./dropDownList";

type BatteryFormData = {
  serial_number?: string;
  manufacturer_id?: number;
  model?: string;
  currency?: string;
  cost?: number;
  voltage_unit?: string;
  voltage?: number;
  capacity_unit?: string;
  capacity?: number;
  status?: string;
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
  const [date, setDate] = useState(new Date());
  const [isLoading, setIsLoading] = useState(true);
  const [existingManufacturers] = useState<Manufacturer[]>([]);
  const [existingModal, setExistingModal] = useState<boolean>(false);
  const [addNewModal, setAddNewModal] = useState<boolean>(false);
  const [searchItem, setSearchItem] = useState("");
  const [searchInputOnFocus, setSearchInputOnFocus] = useState(false);

  const getBattery = async () => {
    try {
      const response = await api.get(`/battery/${Id}`);
      setFormData({
        serial_number: response.data?.serial_number,
        manufacturer_id: response.data?.manufacturer?.id,
        model: response.data?.model,
        currency: response.data?.currency,
        cost: response.data?.cost,
        voltage_unit: response.data?.voltage_unit,
        voltage: response.data?.voltage,
        capacity_unit: response.data?.capacity_unit,
        capacity: response.data?.capacity,
        status: response.data?.status,
      });
      if (response.data?.manufacturer) {
        setSelectedManufacturer(response.data.manufacturer);
      }
      setIsLoading(false);
    } catch (error) {
      console.error("Error fetching battery data:", error);
      setIsLoading(false);
    }
  };
  const thisManufacture = (id: number) => {
    const selected = manufacturers.find(
      (manufacturer) => manufacturer.id === id,
    );
  };

  const getManufacturers = async () => {
    try {
      const response = await api.get("/manufacturers/all_manufacturers");
      setManufacturers(response.data);
    } catch (error) {
      console.error("Error fetching manufacturers:", error);
    }
  };

  useEffect(() => {
    getManufacturers();
    if (Id) {
      getBattery();
    }
  }, [Id]);

  const lookUpManufacturer = async (manufacturer: string) => {
    try {
      const response = await api.post(`/manufacturer/${manufacturer}/`);
    } catch (error) {
      console.log(`error ::::: ${error}`);
    }
  };

  const manufacturerOptions = manufacturers.map((manufacturer) => ({
    label: manufacturer.name || "",
    value: manufacturer.id || 0,
  }));

  const handleManufacturerChange = (value: any) => {
    setFormData((prev) => ({ ...prev, manufacturer_id: value }));
    const selected =
      manufacturers.find((manufacturer) => manufacturer.id === value) || null;
    setSelectedManufacturer(selected);
  };

  const submitNewManufacturer = async (manufaturerName: string) => {
    try {
      const response = await api.post("/manufacturer", {
        name: manufaturerName,
      });
      setSelectedManufacturer(response.data);
      setFormData((prev) => ({ ...prev, manufacturer_id: response.data.id }));
      alert("new manufacturer recorded");
      return response.data.id;
    } catch (error) {
      alert(`error submitting manufacturer${error}`);
      throw error; // Re-throw to handle in caller
    }
  };

  const handleOnchange = (name: string, value: string) => {
    if (name === "manufacturer") {
      setSelectedManufacturer((prev) => ({ ...prev, name: value }));
      return;
    }

    // Convert numeric fields to numbers
    const numericFields = ["cost", "voltage", "capacity"];
    const convertedValue = numericFields.includes(name)
      ? Number(value) || 0
      : value;

    setFormData((prev) => ({ ...prev, [name]: convertedValue }));
  };

  const handleDateOnchange = (event: any, selectedDate?: Date) => {
    const currentDate = selectedDate || date;
    setDate(currentDate);
    setFormData((prev) => ({
      ...prev,
      installation_date: currentDate.toISOString().split("T")[0],
    }));
  };

  const handleSubmit = async () => {
    let manufacturerId = selectedManufacturer?.id;
    if (!manufacturerId && selectedManufacturer?.name) {
      manufacturerId = await submitNewManufacturer(selectedManufacturer.name);
    }
    const dataToSubmit = {
      ...formData,
      manufacturer_id: manufacturerId,
    };
    console.log("Submitting form with data:", JSON.stringify(dataToSubmit));
    try {
      if (Purpose === "edit") {
        await api.patch(`/batteries/${Id}/`, dataToSubmit);
        alert("Battery updated successfully!");
      }
      if (Purpose === "add") {
        await api.post("/batteries", dataToSubmit);
        alert("Battery created successfully!");
      }
    } catch (error) {
      console.error("Error submitting battery data:", error);
      alert("An error occurred while submitting the form. Please try again.");
    }
  };

  const handleSearch = () => {
    console.log(`search key: ${searchItem}`);
  };
  const setExisting = (status: boolean) => {
    setExistingModal(status);
  };
  const setAddNew = (status: boolean) => {
    setAddNewModal(status);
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
    largeSectionContainer,
    smallFieldContainer,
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
    closeButtonContainer,
    closeButton,
    searchInputContainer,
    searchInput,
    focusedSearchInput,
    searchButton,
    existingListContainer,
    existingListItem,
    addNewContainer,
  } = styles;

  const renderItem = ({ item }: { item: any }) => {
    return (
      <Pressable
        onPress={() => {
          handleManufacturerChange(item.id);
          setExisting(false);
        }}
        style={existingListItem}
      >
        <Text>{item.name}</Text>
      </Pressable>
    );
  };

  return (
    <View style={subContainer}>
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
                // multiline={true}
                // numberOfLines={5}
                onChangeText={(text) => handleOnchange("manufacturer", text)}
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
                <Text style={normalButtonText}>Existing</Text>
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
            style={[textInput, { width: "auto", minHeight: 30, zIndex: 20 }]}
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
        animationType="slide"
        transparent={true}
        visible={existingModal}
        onRequestClose={() => setExisting(false)}
      >
        <View style={existingOverlay}>
          <View style={closeButtonContainer}>
            <Pressable onPress={() => setExisting(false)} style={closeButton}>
              <Feather name="x" size={18} color={"#2B3856"} />
            </Pressable>
          </View>

          <View style={selectExestingContainer}>
            <View style={searchInputContainer}>
              <TextInput
                value={searchItem}
                style={[
                  searchInput,
                  searchInputOnFocus
                    ? focusedSearchInput
                    : { borderColor: "gray" },
                ]}
                onChangeText={(text) => {
                  setSearchItem(text);
                }}
                onFocus={() => {
                  setSearchInputOnFocus(true);
                  console.log("carsDrawer: search input focused");
                }}
                onBlur={() => {
                  setSearchInputOnFocus(false);
                  console.log("carsDrawer: search input blurred");
                }}
                placeholder="search"
                onEndEditing={() => {
                  lookUpManufacturer(searchItem);
                }}
              />
              <TouchableOpacity
                onPress={() => lookUpManufacturer(searchItem)}
                style={searchButton}
              >
                <Feather name="search" size={18} color="#2B3856" />
              </TouchableOpacity>
            </View>
            <View style={existingListContainer}>
              <FlatList
                data={existingManufacturers}
                renderItem={renderItem}
                keyExtractor={(item) =>
                  item.id?.toString() || String(Math.random())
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
    </View>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flex: 1,
    flexDirection: "column",
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "flex-start",
    position: "relative",
    rowGap: 15,
    width: 450,
    marginTop: 15,
    marginBottom: 25,
    paddingVertical: 10,
    paddingHorizontal: 0,
    backgroundColor: "transparent",
  },

  sectionContainer: {
    flex: 0.37,
    flexDirection: "column",
    justifyContent: "space-evenly",
    rowGap: 5,
    width: "100%",
    height: "auto",
    paddingHorizontal: 5,
    paddingVertical: 0,
    borderRadius: 10,
    backgroundColor: "white",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  sectionRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    width: "100%",
    height: 28,
    borderRadius: 10,
    padding: 0,
  },

  fieldContainer: {
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "space-between",
    width: "100%",
    height: 80,
    padding: 5,
    borderRadius: 10,
    backgroundColor: "white",
  },

  largeSectionContainer: {
    flex: 0.2,
    flexDirection: "row",
    flexWrap: "wrap",
    backgroundColor: "white",
  },
  smallFieldContainer: {
    width: "49%",
  },

  fieldText: {
    flex: 1,
    color: "#060c1aff",
    fontSize: 14,
    fontWeight: 400,
    width: "100%",
    height: 20,
  },

  titleText: {
    fontSize: 14,
    fontWeight: 400,
  },

  textInput: {
    textAlign: "left",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    width: "100%",
    minHeight: 30,
    maxHeight: "auto",
    color: "#3d474eff",
    fontSize: 13,
    backgroundColor: "#f8f9fa",
    borderColor: "transparent",
    borderWidth: 1,
    borderRadius: 10,
  },

  formButton: {
    flexDirection: "row",
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    textAlignVertical: "center",
    borderRadius: 15,
  },

  submitButton: {
    width: "auto",
    paddingVertical: 5,
    paddingHorizontal: 30,
    backgroundColor: "black",
    marginTop: 5,
    marginBottom: 15,
  },

  submitButtonText: {
    color: "white",
    fontSize: 13,
    marginBottom: 2,
  },

  normalButton: {
    width: "40%",
    height: "100%",
    paddingVertical: 5,
    paddingHorizontal: 5,
    backgroundColor: "#E4E6EB",
    borderColor: "#2B3856",
  },

  normalButtonText: {
    color: "#2B3856",
    fontSize: 13,
    fontWeight: 400,
    marginBottom: 2,
  },

  existingOverlay: {
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-start",
    backgroundColor: "#eceff5",
  },

  selectExestingContainer: {
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-start",
    width: 450,
    height: 500,
    marginTop: 50,
    backgroundColor: "white",
    borderRadius: 10,
  },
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
    justifyContent: "space-between",
    columnGap: 5,
    width: "90%",
    height: 40,
    padding: 5,
    marginTop: 10,
    backgroundColor: "#f8f9fa",
    borderRadius: 10,
  },

  searchInput: {
    flex: 0.9,
    height: 25,
    fontSize: 15,
    color: "#2B3856",
    backgroundColor: "transparent",
    borderColor: "#c6c8cc",
    borderWidth: 0,
    marginLeft: 10,
    borderTopLeftRadius: 5,
    borderBottomLeftRadius: 5,
  },

  focusedSearchInput: {
    borderColor: "#2B3856",
    borderWidth: 2,
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 5,
    borderBottomLeftRadius: 5,
    paddingHorizontal: 6,
  },

  searchButton: {
    flex: 0.1,
    alignItems: "center",
    justifyContent: "center",
    height: 25,
    backgroundColor: "transparent",
    padding: 2,
    borderRadius: 40,
  },

  existingListContainer: {
    flex: 1,
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    rowGap: 5,
    width: "100%",
    // backgroundColor: "green",
  },
  existingListItem: {
    alignItems: "center",
    justifyContent: "flex-start",
    columnGap: 5,
    width: "100%",
    height: 20,
    marginVertical: 2,
  },
  existingListItemText: {
    width: "auto",
    height: "auto",
    color: "#2B3856",
  },
});
export default BatteryForm;
