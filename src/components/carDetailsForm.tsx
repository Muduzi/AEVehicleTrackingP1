import api from "@/src/components/api";
import DropDownList from "@/src/components/dropDownList";
import DateTimePicker from "@react-native-community/datetimepicker";
import { AxiosError } from "axios";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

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
    leader_id: number;
    status?: boolean;
    start?: string;
    end?: string;
    leader: {
      user_name?: string;
      email?: string;
      is_active?: boolean;
      id?: number;
      created_at?: string;
    };
    sub_project?: [];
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
    last_used?: string;
    id?: number;
    user: {
      user_name?: string;
      email?: string;
      is_active?: boolean;
      id?: number;
      created_at?: string;
    };
    created_at?: string;
  };
  issues_count?: number;
  mileage_since_last_service?: number;
  cof_days_remaining?: number;
  insurance_days_remaining?: number;
  id?: number;
  created_at?: number;
};

type CarDetailsForm = {
  id: number;
  year_of_purchase: string;
  registration_date: string;
  registration_number: string;
  document_control_number: string;
  car_type: string;
  car_category: string;
  mileage_unit: string;
  purchase_mileage: number;
  current_mileage: number;
  status: boolean;
  service_interval: number;
  car_id: number;
};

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
  weight_unit: string;
  carrying_capacity?: number;
  towing_capacity?: number;
  id?: number;
  created_at?: string;
};

const CarDetailsForm = ({ Id, Purpose }: { Id: number; Purpose: string }) => {
  const [carDetailsForm, setCarDetailsForm] = useState<CarDetailsForm | null>(
    null,
  );
  const [car, setCar] = useState<Car | null>(null);
  const [carDetails, setCarDetails] = useState<CarDetails | null>(null);
  const [purchaseDate, setPurchaseDate] = useState<Date>(new Date());
  const [registrationDate, setRegistrationDate] = useState<Date>(new Date());

  const getCar = async (id: number) => {
    try {
      const response = await api.get(`/cars/get_car/${id}`);
      setCar(response.data);
    } catch (error) {
      console.error("Error fetching car:", error);
      alert(`Error fetching car: ${error}`);
    }
  };

  const getCarDetails = async (id: number) => {
    try {
      const response = await api.get(`/car_details/this_car/${id}`);
      setCarDetailsForm(response.data);
      setCarDetails(response.data);
    } catch (error) {
      console.error("Error fetching car details:", error);
      alert(`Error fetching car details: ${error}`);
    }
  };

  useEffect(() => {
    if (Purpose == "create") {
      getCar(Id);
    } else if (Purpose == "edit") {
      getCarDetails(Id);
    }
  }, [Id]);

  const router = useRouter();

  const carTypes = [
    { label: "Sedan", value: "sedan" },
    { label: "SUV", value: "suv" },
    { label: "Truck", value: "truck" },
    { label: "Van", value: "van" },
  ];

  const carCategories = [
    { label: "Tanker", value: "Tanker" },
    { label: "Flatbed", value: "Flatbed" },
    { label: "Pickup", value: "Pickup" },
    { label: "Box Truck", value: "Box Truck" },
  ];

  const handleOnchange = (name: string, value: string) => {
    setCarDetailsForm((prev) => ({ ...prev, [name]: value }) as CarDetailsForm);
    setCarDetails((prev) => prev && ({ ...prev, [name]: value } as CarDetails));
  };

  const handleDateOnchange = (field: string, selectedDate?: Date) => {
    const currentDate = selectedDate || new Date();
    if (!currentDate) {
      return;
    }

    if (field == "registration_date") {
      setRegistrationDate(currentDate);
    } else if (field == "year_of_purchase") {
      setPurchaseDate(currentDate);
    }
    // setDate(currentDate);
    const formattedDate = currentDate.toISOString().split("T")[0];

    setCarDetailsForm(
      (prev) =>
        ({
          ...prev,
          [field]: formattedDate,
        }) as CarDetailsForm,
    );
    setCarDetails(
      (prev) =>
        ({
          ...prev,
          [field]: formattedDate,
        }) as CarDetails,
    );
  };

  const handleCarTypeChange = (value: any) => {
    setCarDetailsForm(
      (prev) => ({ ...prev, car_type: value }) as CarDetailsForm,
    );
    setCarDetails(
      (prev) => prev && ({ ...prev, car_type: value } as CarDetails),
    );
  };

  const handleCarCategoryChange = (value: any) => {
    setCarDetailsForm(
      (prev) => ({ ...prev, car_category: value }) as CarDetailsForm,
    );
    setCarDetails((prev) =>
      prev ? ({ ...prev, car_category: value } as CarDetails) : null,
    );
  };

  const handleSubmit = async () => {
    const carDetailsData = {
      ...carDetailsForm,
      ["car_id"]: car?.id,
    };
    alert(`car_deatils form: ${JSON.stringify(carDetailsData)}`);
    try {
      console.log("Submitting car details:", carDetailsData);
      if (Purpose == "edit") {
        const response = await api.patch(`/car_details/${Id}/`, carDetailsData);
        alert(
          `Car details patch submitted successfully: ${JSON.stringify(response.data)}`,
        );
      } else if (Purpose == "create") {
        const response = await api.post("/car_details/", carDetailsData);
        alert(
          `Car details create submitted successfully: ${JSON.stringify(response.data)}`,
        );
      }
      router.push("/cars");
    } catch (error) {
      console.error("Error submitting car details:", error);
      if (error instanceof AxiosError) {
        Alert.alert(`Error: ${error.response?.data?.detail || error.message}`);
      } else {
        Alert.alert(
          `Error: ${error instanceof Error ? error.message : "Unknown error"}`,
        );
      }
    }
  };

  const {
    sectionContainer,
    fieldContainer,
    lastFiledContainer,
    textInput,
    fieldText,
    formButton,
  } = styles;

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      indicatorStyle="white"
      contentContainerStyle={[styles.subContainer, {}]}
    >
      <View style={sectionContainer}>
        <View style={fieldContainer}>
          <Text style={fieldText}>Registration Number</Text>
          <TextInput
            style={textInput}
            value={carDetails?.registration_number?.split("T")[0]}
            onChangeText={(text) => handleOnchange("registration_number", text)}
            placeholder="registration number"
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Purchase Date</Text>

          {Platform.OS === "web" ? (
            <input
              style={textInput}
              type="date"
              value={purchaseDate.toISOString().split("T")[0]}
              onChange={(e) =>
                handleDateOnchange("year_of_purchase", new Date(e.target.value))
              }
            />
          ) : (
            <DateTimePicker
              style={textInput}
              value={purchaseDate}
              mode="date"
              is24Hour={true}
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={(event, selectedDate) =>
                handleDateOnchange("year_of_purchase", selectedDate)
              }
            />
          )}
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Registration Date</Text>

          {Platform.OS === "web" ? (
            <input
              style={textInput}
              type="date"
              value={registrationDate.toISOString().split("T")[0]}
              onChange={(e) =>
                handleDateOnchange(
                  "registration_date",
                  new Date(e.target.value),
                )
              }
            />
          ) : (
            <DateTimePicker
              style={textInput}
              value={registrationDate}
              mode="date"
              is24Hour={true}
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={(event, selectedDate) =>
                handleDateOnchange("registration_date", selectedDate)
              }
            />
          )}
        </View>
        <View style={[fieldContainer, { width: "49%" }]}>
          <Text style={fieldText}>Document Control Number</Text>
          <TextInput
            style={textInput}
            value={carDetails?.document_control_number || ""}
            onChangeText={(text) =>
              handleOnchange("document_control_number", text)
            }
            placeholder="document control number"
          />
        </View>
      </View>
      <View style={sectionContainer}>
        <View style={[fieldContainer, { width: "49%" }]}>
          <Text style={fieldText}>Car Type</Text>
          <DropDownList
            title="Car Type"
            items={carTypes}
            selectedValue={carDetails?.car_type}
            onSelectItem={handleCarTypeChange}
            style={[textInput, { width: "auto", minHeight: 30, zIndex: 20 }]}
          />
        </View>
        <View style={[fieldContainer, { width: "49%" }]}>
          <Text style={fieldText}>Car Category</Text>
          <DropDownList
            title="Car Category"
            items={carCategories}
            selectedValue={carDetails?.car_category}
            onSelectItem={handleCarCategoryChange}
            style={[textInput, { width: "auto", minHeight: 30, zIndex: 20 }]}
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Purchase Mileage</Text>
          <TextInput
            style={textInput}
            value={carDetails?.purchase_mileage?.toString() || ""}
            onChangeText={(text) => handleOnchange("purchase_mileage", text)}
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Current Mileage</Text>
          <TextInput
            style={textInput}
            value={carDetails?.current_mileage?.toString() || ""}
            onChangeText={(text) => handleOnchange("current_mileage", text)}
          />
        </View>
      </View>
      <View style={[fieldContainer, lastFiledContainer]}>
        <Text style={fieldText}>Service Interval</Text>
        <TextInput
          style={textInput}
          value={carDetails?.service_interval?.toString() || ""}
          onChangeText={(text) => handleOnchange("service_interval", text)}
        />
      </View>

      <TouchableOpacity style={formButton} onPress={handleSubmit}>
        <Text style={{ color: "white", fontSize: 15 }}>Submit</Text>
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
    position: "relative",
    rowGap: 10,
    width: 700,
    marginTop: 15,
    marginBottom: 25,
    padding: 0,
    backgroundColor: "transparent",
  },

  sectionContainer: {
    flex: 0.5,
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    rowGap: 10,
    columnGap: 2,
    width: "100%",
    paddingHorizontal: 5,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: "white",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  fieldContainer: {
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "space-between",
    width: "49%",
    height: 80,
    padding: 5,
    borderRadius: 10,
    backgroundColor: "white",
  },

  lastFiledContainer: {
    paddingVertical: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  fieldText: {
    color: "#060c1aff",
    fontSize: 14,
    width: "100%",
    height: 20,
  },

  titleText: {
    fontSize: 14,
  },

  textInput: {
    width: "100%",
    height: 30,
    color: "#3d474eff",
    fontSize: 13,
    backgroundColor: "#f8f9fa",
    borderColor: "transparent",
    borderWidth: 1,
    borderRadius: 10,
  },

  formButton: {
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    color: "white",
    paddingVertical: 5,
    paddingHorizontal: 40,
    backgroundColor: "#0b0c0eff",
    borderRadius: 15,
    marginTop: 5,
    marginBottom: 15,
  },
});

export default CarDetailsForm;
