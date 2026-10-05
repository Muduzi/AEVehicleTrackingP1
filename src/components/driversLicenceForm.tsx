import DateTimePicker from "@react-native-community/datetimepicker";
import { useEffect, useState } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import api from "./api";
import DropDownList from "./dropDownList";
import { FormTextInput as TextInput } from "./formTextInput";

type FormDataType = {
  driver_id: number;
  licence_number: string;
  category: string;
  start_date: string;
  expiry_date: string;
  validity: boolean;
};

type User = {
  user_name?: string;
  email?: string;
  is_active?: boolean;
  id?: number;
  created_at?: string;
};

type Driver = {
  user_id?: number;
  phone1?: string;
  phone2?: string;
  user: User;
  created_at?: string;
};
type DriversLicence = {
  licence_number?: string;
  category?: string;
  start_date?: string;
  expiry_date?: string;
  driver: Driver;
  licence_duration?: number;
  id?: number;
  created_at?: string;
};

const DriversLicenceForm = ({
  Id,
  Purpose,
}: {
  Id: number;
  Purpose?: string;
}) => {
  const [formData, setFormData] = useState<FormDataType>({
    driver_id: Id,
    licence_number: "",
    category: "",
    start_date: "",
    expiry_date: "",
    validity: true,
  });

  const [driversLicence, setDriversLicence] = useState<DriversLicence>();
  const [date, setDate] = useState(new Date());
  const [activeField, setActiveField] = useState<
    "licence_number" | "start_date" | "expiry_date" | null
  >(null);
  const [showPicker, setShowPicker] = useState<
    "start_date" | "expiry_date" | null
  >(null);

  const normalizeDate = (value?: string | Date) => {
    if (!value) return "";
    const dateValue = typeof value === "string" ? new Date(value) : value;
    if (Number.isNaN(dateValue.getTime())) return "";
    return dateValue.toISOString().split("T")[0];
  };

  const getDriversLicence = async () => {
    try {
      const response = await api.get(`/driving_licence/by_driver_id/${Id}`);
      setDriversLicence(response.data);
      setFormData({
        driver_id: response.data.driver_id || 0,
        licence_number: response.data.licence_number || "",
        category: response.data.category || "",
        start_date: normalizeDate(response.data.start_date),
        expiry_date: normalizeDate(response.data.expiry_date),
        validity: response.data.validity || true,
      });
    } catch (error) {
      alert("Error fetching licence: " + error);
    }
  };

  useEffect(() => {
    if (Purpose === "edit") {
      getDriversLicence();
    }
  }, [Purpose, Id]);

  const handleOnChange = (
    label: keyof FormDataType,
    value: string | boolean | number,
  ) => {
    setFormData((prev) => ({ ...prev, [label]: value }));
  };

  const handleDateOnchange = (
    field: "start_date" | "expiry_date",
    selectedDate?: Date,
  ) => {
    const currentDate = selectedDate || date;
    setDate(currentDate);
    setFormData((prev) => ({
      ...prev,
      [field]: normalizeDate(currentDate),
    }));
  };

  const categories = [
    { label: "A1", value: "A1" },
    { label: "A", value: "A" },
    { label: "B1", value: "B1" },
    { label: "B", value: "B" },
    { label: "C1", value: "C1" },
    { label: "C", value: "C" },
    { label: "CE1", value: "CE1" },
    { label: "CE", value: "CE" },
    { label: "D1", value: "D1" },
    { label: "D", value: "D" },
    { label: "DE", value: "DE" },
    { label: "D1E", value: "D1E" },
  ];

  const handleCategoryChange = (value: string) => {
    setFormData((prev) => ({ ...prev, category: value }));
    console.log("Selected Category:", value);
  };

  const FOCUS_COLOR = "#2B3856";
  const DEFAULT_BORDER = "#F5F5F5";

  const getFieldStyle = (
    field: "licence_number" | "start_date" | "expiry_date",
  ) => {
    return [
      styles.textInput,
      activeField === field ? styles.textInputFocused : undefined,
    ];
  };

  const formatDate = (d?: string) => (d ? normalizeDate(d) : "");

  const handleSubmit = async () => {
    alert(`Submitting form with data: ${JSON.stringify(formData)}`);
    if (Purpose === "edit") {
      try {
        const response = await api.patch(`/driving_licence/${Id}`, formData);
        setDriversLicence(response.data);
        setFormData({
          driver_id: response.data.driver_id || 0,
          licence_number: response.data.licence_number || "",
          category: response.data.category || "",
          start_date: normalizeDate(response.data.start_date),
          expiry_date: normalizeDate(response.data.expiry_date),
          validity: response.data.validity || true,
        });
      } catch (error) {
        alert("Error updating licence: " + error);
      }
    } else if (Purpose === "create") {
      try {
        const response = await api.post("/driving_licence", formData);
        setDriversLicence(response.data);
        setFormData({
          driver_id: response.data.driver_id || 0,
          licence_number: response.data.licence_number || "",
          category: response.data.category || "",
          start_date: normalizeDate(response.data.start_date),
          expiry_date: normalizeDate(response.data.expiry_date),
          validity: response.data.validity || true,
        });
        alert(`Licence created successfully: ${JSON.stringify(response.data)}`);
      } catch (error) {
        alert("Error creating licence: " + error);
      }
    }
  };

  const {
    subContainer,
    fieldContainer,
    formButton,
    formButtonText,
    fieldText,
    textInput,
  } = styles;

  return (
    <View style={subContainer}>
      <View style={fieldContainer}>
        <Text style={fieldText}>Licence Number</Text>
        <TextInput
          style={[
            styles.textInput,
            activeField === "licence_number" && styles.textInputFocused,
            { borderStyle: "solid", outline: "none" },
          ]}
          value={formData.licence_number}
          onChangeText={(text) => handleOnChange("licence_number", text)}
          placeholder="Enter licence number"
          underlineColorAndroid="transparent"
          onFocus={() => setActiveField("licence_number")}
          onBlur={() => setActiveField(null)}
        />
      </View>

      <View style={fieldContainer}>
        <Text style={fieldText}>Category</Text>
        <DropDownList
          title="Category"
          selectedValue={formData.category}
          items={categories}
          onSelectItem={handleCategoryChange}
          style={[textInput, { minHeight: 30, zIndex: 20 }]}
        />
      </View>

      <View style={fieldContainer}>
        <Text style={fieldText}>Start Date</Text>
        {Platform.OS === "web" ? (
          <input
            style={{
              ...(styles.textInput as any),
              borderColor:
                activeField === "start_date" ? FOCUS_COLOR : DEFAULT_BORDER,
              outline: "none",
            }}
            type="date"
            value={formData.start_date || ""}
            onChange={(e) =>
              handleDateOnchange("start_date", new Date(e.target.value))
            }
            onFocus={() => setActiveField("start_date")}
            onBlur={() => setActiveField(null)}
          />
        ) : (
          <>
            <TouchableOpacity
              style={getFieldStyle("start_date") as any}
              onPress={() => setShowPicker("start_date")}
              onFocus={() => setActiveField("start_date")}
              onBlur={() => setActiveField(null)}
            >
              <Text
                style={{
                  color: formData.start_date ? "#000" : "#999",
                  paddingVertical: 8,
                }}
              >
                {formData.start_date
                  ? formatDate(formData.start_date)
                  : "Select start date"}
              </Text>
            </TouchableOpacity>
            {showPicker === "start_date" && (
              <DateTimePicker
                value={
                  formData.start_date
                    ? new Date(formData.start_date)
                    : new Date()
                }
                mode="date"
                is24Hour={true}
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={(event, selectedDate) => {
                  if (Platform.OS === "android") setShowPicker(null);
                  if (selectedDate)
                    handleDateOnchange("start_date", selectedDate);
                }}
              />
            )}
          </>
        )}
      </View>

      <View style={fieldContainer}>
        <Text style={fieldText}>Expiry Date</Text>
        {Platform.OS === "web" ? (
          <input
            style={{
              ...(styles.textInput as any),
              borderColor:
                activeField === "expiry_date" ? FOCUS_COLOR : DEFAULT_BORDER,
              outline: "none",
            }}
            type="date"
            value={formData.expiry_date || ""}
            onChange={(e) =>
              handleDateOnchange("expiry_date", new Date(e.target.value))
            }
            onFocus={() => setActiveField("expiry_date")}
            onBlur={() => setActiveField(null)}
          />
        ) : (
          <>
            <TouchableOpacity
              style={getFieldStyle("expiry_date") as any}
              onPress={() => setShowPicker("expiry_date")}
              onFocus={() => setActiveField("expiry_date")}
              onBlur={() => setActiveField(null)}
            >
              <Text
                style={{
                  color: formData.expiry_date ? "#000" : "#999",
                  paddingVertical: 8,
                }}
              >
                {formData.expiry_date
                  ? formatDate(formData.expiry_date)
                  : "Select expiry date"}
              </Text>
            </TouchableOpacity>
            {showPicker === "expiry_date" && (
              <DateTimePicker
                value={
                  formData.expiry_date
                    ? new Date(formData.expiry_date)
                    : new Date()
                }
                mode="date"
                is24Hour={true}
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={(event, selectedDate) => {
                  if (Platform.OS === "android") setShowPicker(null);
                  if (selectedDate)
                    handleDateOnchange("expiry_date", selectedDate);
                }}
              />
            )}
          </>
        )}
      </View>
      <TouchableOpacity style={formButton} onPress={handleSubmit}>
        <Text style={formButtonText}>Save Licence</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flexDirection: "column",
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "flex-start",
    position: "relative",
    rowGap: 10,
    width: "100%",
    maxWidth: 600,
    marginTop: 15,
    marginBottom: 25,
    paddingVertical: 10,
    paddingHorizontal: 10,
    backgroundColor: "white",
    borderRadius: 15,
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
    width: "100%",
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
    height: 36,
    color: "#3d474eff",
    fontSize: 13,
    backgroundColor: "#f8f9fa",
    borderColor: "#d3dbe0",
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderWidth: 1,
    borderRadius: 8,
  },

  textInputFocused: {
    backgroundColor: "#ffffff",
    borderColor: "#2B3856",
    borderWidth: 1,
    borderStyle: "solid",
  },

  formButton: {
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    color: "white",
    paddingVertical: 5,
    paddingHorizontal: 40,
    backgroundColor: "#4b5961",
    borderRadius: 8,
    marginTop: 5,
    marginBottom: 15,
  },

  formButtonText: {
    color: "white",
    fontSize: 14,
  },
});

export default DriversLicenceForm;
