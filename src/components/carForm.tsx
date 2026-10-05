import DateTimePicker from "@react-native-community/datetimepicker";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
    Alert,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import api from "./api";
import DropDownList from "./dropDownList";
import { FormTextInput as TextInput } from "./formTextInput";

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

const CreateCarForm = ({ Id, Purpose }: { Id?: number; Purpose?: string }) => {
  const [carData, setCarData] = useState<Car>({
    brand_name: "",
    model_name: "",
    model_code: "",
    year_of_make: "",
    chassis_number: "",
    engine_version: "",
    engine_number: "",
    engine_size: 0,
    transmission: "",
    drive_system: "",
    fuel_type: "",
    seats: 0,
    color: "",
    weight_unit: "",
    carrying_capacity: 0,
    towing_capacity: 0,
  });

  const transmissionOptions = [
    { label: "Automatic", value: "Automatic" },
    { label: "Manual", value: "Manual" },
    { label: "Semi-Automatic", value: "Semi-Automatic" },
    { label: "CVT", value: "CVT" },
  ];

  const fuelTypeOptions = [
    { label: "Petrol", value: "Petrol" },
    { label: "Diesel", value: "Diesel" },
    { label: "Electric", value: "Electric" },
    { label: "Hybrid", value: "Hybrid" },
  ];

  const driveSystemOptions = [
    { label: "FWD", value: "FWD" },
    { label: "RWD", value: "RWD" },
    { label: "AWD", value: "AWD" },
    { label: "4WD", value: "4WD" },
  ];

  const router = useRouter();

  const [date, setDate] = useState(new Date());
  const [activeField, setActiveField] = useState<string | null>(null);

  const getInputStyle = (fieldName: string) => [
    textInput,
    activeField === fieldName ? textInputFocused : undefined,
  ];

  const handleOnchange = (name: string, value: string) => {
    setCarData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    try {
      const Data = {
        ...carData,
        engine_size: carData.engine_size ? Number(carData.engine_size) : 0,
        seats: carData.seats ? Number(carData.seats) : 0,
        carrying_capacity: carData.carrying_capacity
          ? Number(carData.carrying_capacity)
          : 0,
        towing_capacity: carData.towing_capacity
          ? Number(carData.towing_capacity)
          : 0,

        weight_unit: "kg",
      };

      alert("Submitting Car Data: " + JSON.stringify(Data));
      if (Purpose == "create") {
        const response = await api.post("/cars/", Data);

        alert("Car Added Successfully");
        router.push({
          pathname: "/(tabs)/(fleet)/carDetailsScreens/createCarDetails/[id]",
          params: { id: response.data.id },
        });
      } else if (Purpose == "edit" && Id) {
        const response = await api.patch(`/cars/${Id}/`, Data);
        alert("Car Updated Successfully");
      }
    } catch (error) {
      console.error("Error adding car:", error);
      Alert.alert("Failed to add car. Please try again.");
    }
  };

  const handleFuelTypeChange = (value: string) => {
    setCarData((prev) => ({ ...prev, fuel_type: value }));
    console.log("Selected Fuel Type:", value);
  };

  const handleTransmissionChange = (value: string) => {
    setCarData((prev) => ({ ...prev, transmission: value }));
    console.log("Selected Transmission:", value);
  };

  const handleDriveSystemChange = (value: string) => {
    setCarData((prev) => ({ ...prev, drive_system: value }));
    console.log("Selected Drive System:", value);
  };

  const handleDateOnchange = (event: any, selectedDate?: Date) => {
    const currentDate = selectedDate || date;
    setDate(currentDate);
    setCarData((prev) => ({
      ...prev,
      year_of_make: currentDate.toISOString().split("T")[0],
    }));
  };

  const {
    sectionContainer,
    fieldContainer,
    lastFiledContainer,
    textInput,
    textInputFocused,
    fieldText,
    formButton,
  } = styles;

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.subContainer}
      style={{ width: "100%" }}
    >
      <View style={sectionContainer}>
        <View style={fieldContainer}>
          <Text style={fieldText}>Brand Name</Text>
          <TextInput
            style={getInputStyle("brand_name")}
            value={carData.brand_name}
            onChangeText={(text) => handleOnchange("brand_name", text)}
            placeholder="brand name"
            onFocus={() => setActiveField("brand_name")}
            onBlur={() => setActiveField(null)}
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Model Name</Text>
          <TextInput
            style={getInputStyle("model_name")}
            value={carData.model_name}
            onChangeText={(text) => handleOnchange("model_name", text)}
            placeholder="model name"
            onFocus={() => setActiveField("model_name")}
            onBlur={() => setActiveField(null)}
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Model Code</Text>
          <TextInput
            style={getInputStyle("model_code")}
            value={carData.model_code}
            onChangeText={(text) => handleOnchange("model_code", text)}
            placeholder="model code"
            onFocus={() => setActiveField("model_code")}
            onBlur={() => setActiveField(null)}
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Year Of Make</Text>

          {Platform.OS === "web" ? (
            <input
              style={{
                ...textInput,
                ...(activeField === "year_of_make" ? textInputFocused : {}),
              }}
              type="date"
              value={carData.year_of_make || date.toISOString().split("T")[0]}
              onChange={(e) => handleDateOnchange(e, new Date(e.target.value))}
              onFocus={() => setActiveField("year_of_make")}
              onBlur={() => setActiveField(null)}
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
        <View style={[fieldContainer, { width: "49%" }]}>
          <Text style={fieldText}>Chassis Number</Text>
          <TextInput
            style={getInputStyle("chassis_number")}
            value={carData.chassis_number}
            onChangeText={(text) => handleOnchange("chassis_number", text)}
            placeholder="chassis number"
            onFocus={() => setActiveField("chassis_number")}
            onBlur={() => setActiveField(null)}
          />
        </View>
      </View>

      <View style={sectionContainer}>
        <View style={fieldContainer}>
          <Text style={fieldText}>Engine Version</Text>
          <TextInput
            style={getInputStyle("engine_version")}
            value={carData?.engine_version?.toString()}
            onChangeText={(text) => handleOnchange("engine_version", text)}
            placeholder="engine version"
            onFocus={() => setActiveField("engine_version")}
            onBlur={() => setActiveField(null)}
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Engine Number</Text>
          <TextInput
            style={getInputStyle("engine_number")}
            value={carData?.engine_number?.toString()}
            onChangeText={(text) => handleOnchange("engine_number", text)}
            placeholder="engine number"
            onFocus={() => setActiveField("engine_number")}
            onBlur={() => setActiveField(null)}
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Engine Size</Text>
          <TextInput
            style={getInputStyle("engine_size")}
            value={carData?.engine_size?.toString()}
            onChangeText={(text) => handleOnchange("engine_size", text)}
            placeholder="engine size"
            onFocus={() => setActiveField("engine_size")}
            onBlur={() => setActiveField(null)}
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Fuel Type</Text>
          <DropDownList
            title="Fuel Type"
            selectedValue={carData?.fuel_type}
            items={fuelTypeOptions}
            onSelectItem={handleFuelTypeChange}
            style={[textInput, { width: "auto", minHeight: 30, zIndex: 20 }]}
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Transmission</Text>
          <DropDownList
            title="Transmission"
            selectedValue={carData?.transmission}
            items={transmissionOptions}
            onSelectItem={handleTransmissionChange}
            style={[textInput, { width: "auto", minHeight: 30, zIndex: 10 }]}
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Drive System</Text>
          <DropDownList
            title="Drive System"
            selectedValue={carData?.drive_system}
            items={driveSystemOptions}
            onSelectItem={handleDriveSystemChange}
            style={[textInput, { width: "auto", minHeight: 30, zIndex: 10 }]}
          />
        </View>
      </View>

      <View style={[fieldContainer, lastFiledContainer]}>
        <Text style={fieldText}>Color</Text>
        <TextInput
          style={getInputStyle("color")}
          value={carData.color}
          onChangeText={(text) => handleOnchange("color", text)}
          placeholder="Color"
          onFocus={() => setActiveField("color")}
          onBlur={() => setActiveField(null)}
        />
      </View>
      {/*<View style={[fieldContainer, lastFiledContainer]}>
          <Text style={fieldText}>Tire Size</Text>
          <TextInput
            style={textInput}
            value={carData.tire_size}
            onChangeText={(text) => handleOnchange("tire_size", text)}
            placeholder="tire size"
          />  
        </View>
      
        <View style={[fieldContainer, lastFiledContainer]}>
          <Text style={fieldText}>Seats</Text>
          <TextInput
            style={textInput}
            value={carData.seats.toString()}
            onChangeText={(text) => handleOnchange("seats", text)}
            placeholder="seats"
          />
        </View>
      */}
      <TouchableOpacity onPress={() => handleSubmit()} style={formButton}>
        <Text style={{ color: "white" }}>Add Car</Text>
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
    paddingHorizontal: 5,
    backgroundColor: "#f8f9fa",
    borderColor: "transparent",
    borderWidth: 1,
    borderRadius: 10,
    outlineWidth: 0,
  },

  textInputFocused: {
    borderColor: "#808080",
    outlineColor: "#808080",
    outlineStyle: "solid",
    outlineWidth: 1,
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
export default CreateCarForm;
