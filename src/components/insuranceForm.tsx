import api from "@/src/components/api";
import DateTimePicker from "@react-native-community/datetimepicker";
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

type Insurance = {
  provider?: string;
  policy_number?: string;
  issue_date?: string;
  start_date?: string;
  expiry_date?: string;
  car_details_id?: number;
  car_details: {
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
    car_id?: number;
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
    id?: number;
    created_at?: string;
  };
  id?: number;
  created_at?: string;
};

type InsuranceForm = {
  provider?: string;
  policy_number?: string;
  issue_date?: string;
  start_date?: string;
  expiry_date?: string;
  car_details_id?: number;
};
const InsuranceFormScreen = ({
  carDetailsId,
  Purpose,
}: {
  carDetailsId: number;
  Purpose: string;
}) => {
  const [insurance, setInsurance] = useState<Insurance>();
  const [insuranceForm, setInsuranceForm] = useState<InsuranceForm>({
    provider: "",
    policy_number: "",
    issue_date: "",
    start_date: "",
    expiry_date: "",
    car_details_id: carDetailsId,
  }); //insurance form useState because i want to collect only the fields which have been changed

  const [date, setDate] = useState(new Date());

  const getCarDetails = async (id: number) => {
    try {
      const response = await api.get(`/car_details/this_car/${id}`);

      setInsurance((prev) => ({
        ...prev,
        car_details: {
          ...prev?.car_details,
          ...response.data,
        },
      }));
    } catch (error) {
      alert(`failed to get car details: ${error}`);
    }
  };

  const getInsurance = async (id: number) => {
    try {
      const response = await api.get(`/insurance/by_car/$${id}`);
      setInsurance(response.data);
    } catch (error) {
      console.log(`failed to fetch insurance::::${error}`);
    }
  };
  useEffect(() => {
    if (Purpose === "create") {
      getCarDetails(carDetailsId);
    } else if (Purpose === "edit") {
      getInsurance(carDetailsId);
    }
  }, [carDetailsId]);

  const handleOnChange = (label: string, value: any) => {
    setInsurance((prev) => ({ ...prev, [label]: value }) as Insurance);
    setInsuranceForm((prev) => ({ ...prev, [label]: value }));
  };

  const handleDateOnchange = (field: any, selectedDate?: Date) => {
    const currentDate = selectedDate || date;
    setDate(currentDate);
    setInsurance(
      (prev) =>
        ({
          ...prev,
          [field]: currentDate.toISOString().split("T")[0],
        }) as Insurance,
    );
    setInsuranceForm((prev) => ({
      ...prev,
      [field]: currentDate.toISOString().split("T")[0],
    }));
  };

  const handleSubmit = async () => {
    const data = {
      ...insuranceForm,
      certificate_number: insuranceForm.policy_number
        ? insuranceForm.policy_number
        : NaN,
      start_date: insuranceForm.start_date
        ? new Date(insuranceForm.start_date)
        : NaN,
      expiry_date: insuranceForm.expiry_date
        ? new Date(insuranceForm.expiry_date)
        : NaN,
      car_details_id: insuranceForm.car_details_id
        ? Number(insuranceForm.car_details_id)
        : NaN,
    };

    if (Purpose === "create") {
      try {
        alert(`:::::::::::::::::::::::${JSON.stringify(data)}}`);
        const response = await api.post("/insurance/", data);
        setInsurance(response.data);
        Alert.alert("insurance added succefully");
      } catch (error) {
        alert(
          `failed to create an insurance record:::::::::::::::::/n ${error}`,
        );
      }
    } else if (Purpose == "edit") {
      try {
        const response = await api.patch(`/insurance/${insurance?.id}`, data);
        setInsurance(response.data);
        setInsurance((prev) => ({
          ...prev,
          car_details: {
            ...prev?.car_details,
            ...response.data,
          },
        }));
        alert(`updated insurance successfully: detaisl; ${insurance}`);
      } catch (error) {
        alert(`failed to update insurance record; details:${error}`);
      }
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

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={subContainer}
    >
      <View style={sectionContainer}>
        <View style={[fieldContainer, { opacity: 0.5 }]}>
          <Text style={fieldText}>Registration Number</Text>
          <TextInput
            style={textInput}
            editable={false}
            placeholder="registration number"
            onChangeText={(text) => {
              handleOnChange("registration_number", text);
            }}
            value={insurance?.car_details?.registration_number}
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Insurance Provider</Text>
          <TextInput
            style={textInput}
            placeholder="enter the insurance providers name"
            onChangeText={(text) => {
              handleOnChange("provider", text);
            }}
            value={insurance?.provider}
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Policy Number</Text>
          <TextInput
            style={textInput}
            placeholder="enter the policy number"
            onChangeText={(text) => {
              handleOnChange("policy_number", text);
            }}
            value={insurance?.policy_number}
          />
        </View>
      </View>
      <View style={sectionContainer}>
        <View style={fieldContainer}>
          <Text style={fieldText}>Issue Date</Text>
          {Platform.OS === "web" ? (
            <input
              style={textInput}
              type="date"
              value={insurance?.issue_date?.split("T")[0] || ""}
              onChange={(e) =>
                handleDateOnchange("issue_date", new Date(e.target.value))
              }
            />
          ) : (
            <DateTimePicker
              style={textInput}
              value={new Date(insurance?.issue_date || new Date()) as any}
              mode="date"
              is24Hour={true}
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={(event, selectedDate) =>
                handleDateOnchange("issue_date", selectedDate)
              }
            />
          )}
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Start Date</Text>
          {Platform.OS === "web" ? (
            <input
              style={textInput}
              type="date"
              value={insurance?.start_date?.split("T")[0] || ""}
              onChange={(e) =>
                handleDateOnchange("start_date", new Date(e.target.value))
              }
            />
          ) : (
            <DateTimePicker
              style={textInput}
              value={new Date(insurance?.start_date || new Date()) as any}
              mode="date"
              is24Hour={true}
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={(event, selectedDate) =>
                handleDateOnchange("start_date", selectedDate)
              }
            />
          )}
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Expiry Date</Text>
          {Platform.OS === "web" ? (
            <input
              style={textInput}
              type="date"
              value={insurance?.expiry_date?.split("T")[0] || ""}
              onChange={(e) =>
                handleDateOnchange("expiry_date", new Date(e.target.value))
              }
            />
          ) : (
            <DateTimePicker
              style={textInput}
              value={new Date(insurance?.expiry_date || new Date()) as any}
              mode="date"
              is24Hour={true}
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={(event, selectedDate) =>
                handleDateOnchange("expiry_date", selectedDate)
              }
            />
          )}
        </View>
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
    alignItems: "center",
    justifyContent: "flex-start",
    position: "relative",
    rowGap: 15,
    width: 500,
    marginTop: 15,
    marginBottom: 25,
    padding: 0,
    backgroundColor: "transparent",
  },
  sectionContainer: {
    flex: 0.5,
    flexDirection: "column",
    justifyContent: "space-evenly",
    rowGap: 10,
    columnGap: 2,
    width: "95%",
    minHeight: 300,
    maxHeight: "auto",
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
    width: "99%",
    height: 80,
    padding: 5,
    borderRadius: 10,
    backgroundColor: "white",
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
export default InsuranceFormScreen;
