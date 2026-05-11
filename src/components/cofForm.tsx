import api from "@/src/components/api";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

type COF = {
  certificate_number?: string;
  start_date?: string;
  expiry_date?: string;
  car_details_id?: number;
  car_details?: {
    year_of_purchase?: string;
    registration_date?: string;
    registration_number: string;
    document_control_number: string;
    car_type: string;
    car_category: string;
    mileage_unit: string;
    purchase_mileage?: number;
    current_mileage?: number;
    status?: boolean;
    service_interval?: number;
    car_id?: number;
    car?: {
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

type COFForm = {
  certificate_number?: string;
  start_date?: string;
  expiry_date?: string;
  car_details_id?: number;
  id?: number;
  created_at?: string;
};
const COFFormScreen = ({
  carDetailsId,
  purpose,
}: {
  carDetailsId: number;
  purpose: string;
}) => {
  const [cof, setCOF] = useState<COF>();
  const [cofForm, setCOFForm] = useState<COFForm>({
    certificate_number: "",
    start_date: "",
    expiry_date: "",
    car_details_id: carDetailsId,
  }); //cof form useState because i want to collect only the fields which have been changed
  const [date, setDate] = useState(new Date());

  const router = useRouter();

  const getCarDetails = async (id: number) => {
    try {
      const response = await api.get(`/car_details/this_car/${id}`);

      setCOF((prev) => ({
        ...prev,
        car_details: {
          ...prev?.car_details,
          ...response.data,
        },
      }));
    } catch (error) {
      alert(`failed to get car details::::${error}`);
    }
  };

  const getCOF = async (id: number) => {
    try {
      const response = await api.get(`/cof/by_car/$${id}`);
      setCOF(response.data);
    } catch (error) {
      alert(`failed to fetch cof: ${error}`);
    }
  };
  useEffect(() => {
    if (purpose === "create") {
      getCarDetails(carDetailsId);
    } else if (purpose === "create") {
      getCOF(carDetailsId);
    }
  }, [carDetailsId]);

  const handleOnChange = (label: string, value: any) => {
    setCOF((prev) => ({ ...prev, [label]: value }));
    setCOFForm((prev) => ({ ...prev, [label]: value }));
  };

  const handleDateOnchange = (field: any, selectedDate?: Date) => {
    const currentDate = selectedDate || date;
    setDate(currentDate);
    setCOF((prev) => ({
      ...prev,
      [field]: currentDate.toISOString().split("T")[0],
    }));
    setCOFForm((prev) => ({
      ...prev,
      [field]: currentDate.toISOString().split("T")[0],
    }));
  };

  const handleSubmit = async () => {
    if (purpose === "create") {
      try {
        const data = {
          ...cofForm,
          certificate_number: cofForm.certificate_number
            ? cofForm.certificate_number
            : NaN,
          start_date: cofForm.start_date ? new Date(cofForm.start_date) : NaN,
          expiry_date: cofForm.expiry_date
            ? new Date(cofForm.expiry_date)
            : NaN,
          car_details_id: cofForm.car_details_id
            ? Number(cofForm.car_details_id)
            : NaN,
        };
        alert(`cof :${JSON.stringify(data)}}`);
        const response = await api.post("/cof/", data);
        setCOF(response.data);
        alert("cof added succefully");

        router.push({
          pathname:
            "/(tabs)/(fleet)/carDetailsScreens/cofAndInsuranceGroup/cofAndInsurance/[id]",
          params: { id: Number(cofForm?.car_details_id) },
        });
      } catch (error) {
        alert(`failed to create a cof, deatils :/n ${error}`);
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
    <View style={subContainer}>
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
            value={cof?.car_details?.registration_number}
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Certificat Number</Text>
          <TextInput
            style={textInput}
            placeholder="enter the certifivate number"
            onChangeText={(text) => {
              handleOnChange("certificate_number", text);
            }}
            value={cof?.certificate_number}
          />
        </View>
      </View>
      <View style={sectionContainer}>
        <View style={fieldContainer}>
          <Text style={fieldText}>Start Date</Text>
          {Platform.OS === "web" ? (
            <input
              style={textInput}
              type="date"
              value={cof?.start_date?.split("T")[0] || ""}
              onChange={(e) =>
                handleDateOnchange("start_date", new Date(e.target.value))
              }
            />
          ) : (
            <DateTimePicker
              style={textInput}
              value={new Date(cof?.start_date || new Date()) as any}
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
              value={cof?.expiry_date?.split("T")[0] || ""}
              onChange={(e) =>
                handleDateOnchange("expiry_date", new Date(e.target.value))
              }
            />
          ) : (
            <DateTimePicker
              style={textInput}
              value={new Date(cof?.expiry_date || new Date()) as any}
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
    </View>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flexGrow: 0.5,
    flexDirection: "column",
    alignSelf: "center",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    position: "relative",
    rowGap: 10,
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
export default COFFormScreen;
