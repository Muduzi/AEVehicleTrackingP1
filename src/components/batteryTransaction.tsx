import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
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

type TransactionBody = {
  battery_id?: number;
  car_details_id?: number;
  notes?: string;
};

type Car_Details = {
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
    status: true;
    start?: string;
    end?: string;
    leader: {
      user_name?: string;
      email?: string;
      is_active: true;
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
    cars_driven?: number;
    service_count?: number;
    service_cost?: number;
    id?: number;
    created_at?: string;
    user: {
      user_name?: string;
      email?: string;
      is_active: boolean;
      id?: number;
      created_at?: string;
    };
  };
  issues_count?: number;
  mileage_since_last_service?: number;
  cof_days_remaining?: number;
  insurance_days_remaining?: number;
  id?: number;
  created_at?: string;
};

type Battery = {
  model?: string;
  cost?: number;
  voltage?: number;
  capacity?: number;
  status?: string;
  updated_at?: string;
  manufacturer_id?: number;
  serial_number?: string;
  currency?: string;
  voltage_unit?: string;
  capacity_unit?: string;
  installation_date: null;

  id?: number;
  created_at?: string;
};

// type BatteryTransaction = {
//   mileage_unit?: string;
//   mounting_mileage?: number;
//   dismounting_mileage?: number;
//   notes?: string;
//   battery_id?: number;
//   car_details_id?: number;
//   battery: Battery;
//   car_details: {
//     year_of_purchase?: string;
//     registration_date?: string;
//     registration_number?: string;
//     document_control_number?: string;
//     car_type?: string;
//     car_category?: string;
//     mileage_unit?: string;
//     purchase_mileage?: number;
//     current_mileage?: number;
//     status?: boolean;
//     service_interval?: number;
//     project_id?: number;
//     car: {
//       brand_name?: string;
//       model_name?: string;
//       model_code?: string;
//       year_of_make?: string;
//       chassis_number?: string;
//       engine_version?: string;
//       engine_number?: string;
//       engine_size?: number;
//       transmission?: string;
//       drive_system?: string;
//       fuel_type?: string;
//       seats?: number;
//       color?: string;
//       weight_unit?: string;
//       carrying_capacity?: number;
//       towing_capacity?: number;
//       id?: number;
//       created_at?: string;
//     };
//     id?: number;
//     created_at?: string;
//   };
//   id?: number;
//   created_at?: string;
//   updated_at?: string;
// };

type formProps = {
  Id: number;
  Purpose: string;
};

const BatteryTransactionForm = ({ Id, Purpose }: formProps) => {
  const [transactionForm, setTransactionForm] = useState<TransactionBody>();
  const [cars, setCars] = useState<Car_Details[]>([]);
  const [selectedCar, setSelectedCar] = useState<Car_Details>();
  const [battery, setBattery] = useState<Battery>();
  const [searchItem, setSearchItem] = useState<string>();
  const [searchSelectBattery, setSearchSelectBattery] = useState(false);

  const router = useRouter();

  const getCars = async () => {
    try {
      const response = await api.get("/car_details/all_cars/");
      setCars(response.data);
    } catch (error) {
      alert(`Error getting cars :::: ${error}`);
    }
  };

  const getBattery = async (id: number) => {
    try {
      const response = await api.get(`/batteries/by_id/${id}`);
      setBattery(response.data);
    } catch (error) {
      alert(`failed to get battery record; details: ${error}`);
    }
  };

  const getTransaction = async (id: number) => {
    try {
      const response = await api.get(`battery_transaction/by_id/${id}`);
      setTransactionForm(response.data);
    } catch (error) {
      alert(`failed to get transaction :::: ${error}`);
    }
  };

  const handleSearch = () => {
    console.log(`search key: ${searchItem}`);
  };

  const carsOptions = cars.map((car) => ({
    label: `Model: ${car?.car?.brand_name} Reg Number: ${car?.registration_number}`,
    value: car?.id,
  }));

  useEffect(() => {
    getCars();
    if (Id && !Number.isNaN(Id) && Id > 0) {
      if (Purpose == "create") {
        getBattery(Id);
        setTransactionForm((prev) => ({
          ...prev,
          battery_id: Id,
        }));
      } else if (Purpose == "edit") {
        getTransaction(Id);
        getBattery(Number(transactionForm?.battery_id));
      }
    }
  }, [Id]);

  const handleOnchange = (name: string, value: string | number) => {
    if (name === "manufacturer") {
      setTransactionForm((prev) => ({ ...prev, name: value }));
      return;
    }

    // Convert numeric fields to numbers
    const numericFields = ["mounting_mileage", "car_details_id", "battery_id"];
    const convertedValue = numericFields.includes(name)
      ? Number(value) || 0
      : value;

    setTransactionForm((prev) => ({ ...prev, [name]: convertedValue }));
  };

  const handleSubmit = async () => {
    try {
      alert(`${JSON.stringify(transactionForm)}`);
      const response = await api.post(`/battery_transaction/`, transactionForm);
      alert(`assigned battery to ${selectedCar?.registration_number}`);
      router.push("/(tabs)/batteries/batteries");
    } catch (error) {
      alert(`error assigning battery : details ; ${error}`);
    }
  };

  const selectThisBattery = (id: number) => {
    const car = cars.find((car) => car.id == id);
    if (car) {
      setSelectedCar(car);
    } else {
    }
  };

  const renderCarList = ({ item }: { item: Car_Details }) => {
    const isSelected = selectedCar?.id === item.id;
    return (
      <TouchableOpacity
        style={[
          batteryListItem,
          isSelected && {
            backgroundColor: "#c9d4db",
            borderColor: "#d6dbe7",
            borderWidth: 2,
          },
        ]}
        onPress={() => selectThisBattery(item.id || 0)}
      >
        <View style={batteryListItemTitle}>
          <Text
            style={[
              batteryListItemTitleText,
              isSelected && { color: "#1976d2" },
            ]}
          >
            {item?.registration_number}
          </Text>
        </View>
        <View style={batteryListItemOverview}>
          <View style={batteryListItemOverviewItem}>
            <View style={batteryListItemOverviewItemContent}>
              <Text style={batteryListItemOverviewItemContentText}>
                {item?.current_mileage}
                {item?.mileage_unit}
              </Text>
              {/* <Feather name="truck" size={17} color="#212529" /> */}
            </View>
            <View style={batteryListItemOverviewItemLabel}>
              <Text style={batteryListItemOverviewItemLabelText}>Mileage</Text>
            </View>
          </View>
          <View style={batteryListItemOverviewItem}>
            <View style={batteryListItemOverviewItemContent}>
              <Text style={batteryListItemOverviewItemContentText}>
                {item?.project?.name}
              </Text>
              {/* <Feather name="users" size={17} color="#212529" /> */}
            </View>
            <View style={batteryListItemOverviewItemLabel}>
              <Text style={batteryListItemOverviewItemLabelText}>Project</Text>
            </View>
          </View>
          <View style={batteryListItemOverviewItem}>
            <View style={batteryListItemOverviewItemContent}>
              <Text style={batteryListItemOverviewItemContentText}>
                {item?.driver?.user?.user_name || "Unassigned"}
              </Text>
              {/* <Feather name="tool" size={17} color="#212529" /> */}
            </View>
            <View style={batteryListItemOverviewItemLabel}>
              <Text style={batteryListItemOverviewItemLabelText}>Driver</Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const {
    subContainer,
    fieldContainer,
    largeSectionContainer,
    smallFieldContainer,
    formButton,
    submitButton,
    submitButtonText,
    normalButton,
    normalButtonText,
    closeButtonContainer,
    closeButton,
    fieldText,
    textInput,
    sectionRow,
    selectBatteryContainer,
    searchInputContainer,
    searchInput,
    focusedSearchInput,
    searchButton,
    batteryListWrapper,
    batteryList,
    batteryListItem,
    batteryListItemTitle,
    batteryListItemTitleText,
    batteryListItemOverview,
    batteryListItemOverviewItem,
    batteryListItemOverviewItemContent,
    batteryListItemOverviewItemContentText,
    batteryListItemOverviewItemLabel,
    batteryListItemOverviewItemLabelText,
    buttonContainer,
  } = styles;

  return (
    <View style={subContainer}>
      <View style={fieldContainer}>
        <Text style={[fieldText, { fontSize: 17 }]}>
          {battery?.model || "Not selected"}
        </Text>
        <View style={batteryListItemOverview}>
          <View style={batteryListItemOverviewItem}>
            <View style={batteryListItemOverviewItemContent}>
              <Text style={batteryListItemOverviewItemContentText}>
                {battery?.voltage ? battery?.voltage : 0}
                {battery?.voltage_unit ? battery?.voltage_unit : "V"}
              </Text>
              {/* <Feather name="truck" size={17} color="#212529" /> */}
            </View>
            <View style={batteryListItemOverviewItemLabel}>
              <Text style={batteryListItemOverviewItemLabelText}>Voltage</Text>
            </View>
          </View>
          <View style={batteryListItemOverviewItem}>
            <View style={batteryListItemOverviewItemContent}>
              <Text style={batteryListItemOverviewItemContentText}>
                {battery?.capacity ? battery?.capacity : 0}
                {battery?.capacity_unit ? battery?.capacity_unit : "Ah"}
              </Text>
              {/* <Feather name="users" size={17} color="#212529" /> */}
            </View>
            <View style={batteryListItemOverviewItemLabel}>
              <Text style={batteryListItemOverviewItemLabelText}>Capacity</Text>
            </View>
          </View>
          <View style={batteryListItemOverviewItem}>
            <View style={batteryListItemOverviewItemContent}>
              <Text style={batteryListItemOverviewItemContentText}>0</Text>
              <Feather name="truck" size={17} color="#212529" />
            </View>
            <View style={batteryListItemOverviewItemLabel}>
              <Text style={batteryListItemOverviewItemLabelText}>Usage</Text>
            </View>
          </View>
        </View>
      </View>
      <View style={fieldContainer}>
        <Text style={fieldText}>Select a Car</Text>
        <DropDownList
          title="Status"
          items={carsOptions}
          selectedValue={selectedCar?.id || transactionForm?.car_details_id}
          onSelectItem={(value) => {
            const car = cars.find((c) => c.id === value);
            if (car) setSelectedCar(car);
            handleOnchange("car_details_id", value);
          }}
          style={textInput}
        />
      </View>
      <View style={[fieldContainer, { height: 150 }]}>
        <Text style={fieldText}>Notes</Text>
        <TextInput
          style={[textInput, { height: 110 }]}
          multiline={true}
          numberOfLines={6}
          value={transactionForm?.notes || ""}
          onChangeText={(text) => handleOnchange("notes", text)}
          placeholder="Enter notes"
        />
      </View>
      <TouchableOpacity
        onPress={() => handleSubmit()}
        style={[formButton, submitButton]}
      >
        <Text style={submitButtonText}>Assign Battery</Text>
      </TouchableOpacity>

      <Modal
        animationType="slide"
        transparent={true}
        visible={searchSelectBattery}
        // onRequestClose={() => setSearchSelectBattery(false)}
      >
        <View style={selectBatteryContainer}>
          <Pressable
            onPress={() => setSearchSelectBattery(false)}
            style={[closeButton, { backgroundColor: "pink" }]}
          >
            <Feather name="x" size={18} color={"#2B3856"} />
          </Pressable>
          <View style={searchInputContainer}>
            <TextInput
              value={searchItem}
              style={[
                searchInput,
                searchSelectBattery ? focusedSearchInput : null,
              ]}
              onChangeText={(text) => {
                setSearchItem(text);
              }}
              onFocus={() => {
                setSearchSelectBattery(true);
                console.log("carsDrawer: search input focused");
              }}
              onBlur={() => {
                setSearchSelectBattery(false);
                console.log("carsDrawer: search input blurred");
              }}
              placeholder="search"
            />
            <TouchableOpacity
              onPress={() => handleSearch()}
              style={searchButton}
            >
              <Feather name="search" size={18} color="#2B3856" />
            </TouchableOpacity>
          </View>
          <FlatList
            showsVerticalScrollIndicator={false}
            data={cars}
            renderItem={renderCarList}
            keyExtractor={(item, index) =>
              item?.id?.toString() || index.toString()
            }
            style={batteryListWrapper}
            contentContainerStyle={batteryList}
          />
        </View>
      </Modal>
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
    width: 400,
    marginTop: 15,
    marginBottom: 25,
    paddingVertical: 10,
    paddingHorizontal: 0,
  },

  selectBatteryContainer: {
    flexDirection: "column",
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "space-between",
    position: "relative",
    rowGap: 3,
    width: 450,
    height: 500,
    marginTop: 50,
    marginBottom: 2,
    paddingVertical: 5,
    paddingHorizontal: 0,
    backgroundColor: "white",
    borderRadius: 15,
  },

  buttonContainer: {
    width: "100%",
    alignItems: "center",
    marginTop: 15,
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
    alignSelf: "flex-end",
    width: "auto",
    height: "auto",
    paddingHorizontal: 7,
    paddingVertical: 3,
    marginRight: 10,
    backgroundColor: "transprent",
    borderRadius: 10,
  },
  searchInputContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    columnGap: 5,
    width: "98%",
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

  batteryListWrapper: {
    width: "100%",
  },
  batteryList: {
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    position: "relative",
    rowGap: 10,
    height: 455,
    padding: 10,
    backgroundColor: "white",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  batteryListItem: {
    flex: 0.7,
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    rowGap: 5,
    position: "relative",
    width: 430,
    paddingVertical: 10,
    paddingHorizontal: 5,
    borderRadius: 10,
    backgroundColor: "#f8f9fa",
    borderColor: "",
    // shadowColor: "#000",
    // shadowOffset: { width: 0, height: 2 },
    // shadowOpacity: 0.1,
    // shadowRadius: 4,
    // elevation: 3,
  },
  batteryListItemTitle: {
    alignItems: "flex-start",
    justifyContent: "center",
    width: "100%",
    height: "40%",
  },
  batteryListItemTitleText: {
    color: "#212529",
    fontSize: 18,
    fontWeight: 400,
    // fontFamily: "sans-serif",
  },

  batteryListItemOverview: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-around",
    width: "100%",
    height: 40,
    // backgroundColor: "green",
  },
  batteryListItemOverviewItem: {
    flex: 0.32,
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "center",
    height: 40,
    paddingVertical: 5,
    backgroundColor: "#f8f9fa",
    borderRadius: 10,
  },
  batteryListItemOverviewItemContent: {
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

  batteryListItemOverviewItemContentText: {
    color: "#212529",
    fontSize: 20,
  },
  batteryListItemOverviewItemLabel: {
    alignItems: "flex-start",
    justifyContent: "center",
    width: "auto",
    marginLeft: 10,
    // backgroundColor: "red",
  },
  batteryListItemOverviewItemLabelText: {
    color: "gray",
    fontSize: 10,
    fontWeight: 400,
    fontFamily: "sans-serif",
  },
});
export default BatteryTransactionForm;
