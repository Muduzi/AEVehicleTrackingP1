import DateTimePicker from "@react-native-community/datetimepicker";
import { useEffect, useState } from "react";
import {
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import api from "./api";
import DropDownList from "./dropDownList";

type Tire = {
  serial_number?: string;
  brand?: string;
  model?: string;
  tire_size?: string;
  ply_rating?: string;
  purchase_date?: string;
  cost?: number;
  status?: string;
  installation_date?: string;

  id?: number;
  created_at?: string;
  updated_at?: string;
};
type TireFormData = {
  serial_number?: string;
  brand?: string;
  model?: string;
  tire_size?: string;
  ply_rating?: string;
  purchase_date?: string;
  cost?: number;
  status?: string;
};

type Manufacturer = {
  name?: string;
  id?: number;
  created_at?: string;
};

const TireForm = ({ Id, Purpose }: { Id: number; Purpose: string }) => {
  const [formData, setFormData] = useState<TireFormData>({});
  const [manufacturers, setManufacturers] = useState<Manufacturer[]>([]);
  const [date, setDate] = useState(new Date());
  const [isLoading, setIsLoading] = useState(true);

  const getTire = async () => {
    try {
      const response = await api.get(`/tire/${Id}`);
      const purchaseDate = response.data?.purchase_date
        ? new Date(response.data.purchase_date)
        : new Date();

      setFormData({
        serial_number: response.data?.serial_number,
        brand: response.data?.brand,
        model: response.data?.model,
        tire_size: response.data?.tire_size,
        ply_rating: response.data?.ply_rating,
        purchase_date: response.data?.purchase_date,
        cost: response.data?.cost,
        status: response.data?.status,
      });
      setDate(purchaseDate);

      setIsLoading(false);
    } catch (error) {
      console.error("Error fetching tire data:", error);
    } finally {
      setIsLoading(false);
    }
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
    getTire();
    getManufacturers();
  }, [Id, Purpose]);

  const handleOnchange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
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

  const statusOptions = [
    { label: "In-Stock", value: "In-Stock" },
    { label: "Mounted", value: "Mounted" },
    { label: "Dis-Mounted", value: "Dis-Mounted" },
  ];

  const manufacturerOptions = manufacturers.map((manufacturer) => ({
    label: manufacturer.name || "",
    value: manufacturer.id || 0,
  }));

  const handleSubmit = async () => {
    console.log("Submitting form with data:", JSON.stringify(formData));
    try {
      if (Purpose === "edit") {
        await api.patch(`/tires/${Id}/`, formData);
        alert("Tire updated successfully!");
      }
      if (Purpose === "create") {
        await api.post("/tires", formData);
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
          <Text style={fieldText}>Serial Number</Text>
          <TextInput
            style={textInput}
            value={formData.serial_number}
            onChangeText={(text) => handleOnchange("serial_number", text)}
            placeholder="Serial Number"
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Brand</Text>
          <TextInput
            style={textInput}
            value={formData.brand}
            onChangeText={(text) => handleOnchange("brand", text)}
            placeholder="Brand"
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Model</Text>
          <TextInput
            style={textInput}
            value={formData.model}
            onChangeText={(text) => handleOnchange("model", text)}
            placeholder="Model"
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
            placeholder="Tire Size"
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Ply Rating</Text>
          <TextInput
            style={textInput}
            value={formData?.ply_rating}
            onChangeText={(text) => handleOnchange("ply_rating", text)}
            placeholder="Ply Rating"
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

      <TouchableOpacity style={formButton} onPress={handleSubmit}>
        <Text style={{ color: "white", fontSize: 15 }}>Submit</Text>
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
    flexDirection: "column",
    justifyContent: "space-evenly",
    rowGap: 10,
    columnGap: 2,
    width: "95%",
    minHeight: 200,
    maxHeight: 500,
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

export default TireForm;
