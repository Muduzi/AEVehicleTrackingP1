import { Feather } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { MultiSelect } from "react-native-element-dropdown";
import api from "./api";
import { FormTextInput as TextInput } from "./formTextInput";

type ServiceType = {
  id?: number;
  name?: string;
  category?: string;
  priority?: string;
  mileage_interval?: number;
  description?: string;
  created_at?: string;
};

type ServiceScheduleFormType = {
  car_details_ids?: number[];
  service_type_ids?: number[];
  date?: string;
  location?: string;
  breakdown_id?: number;
};

type User = {
  user_name?: string;
  email?: string;
  is_active?: boolean;
  id?: number;
  created_at?: string;
};

type CarDriver = {
  car_details_id?: number;
  driver_id?: number;
  driver: {
    user_id?: number;
    phone1?: string;
    phone2?: string;
    user: User;
    created_at?: string;
  };
  mileage_unit?: string;
  mileage_first_used?: number;
  mileage_last_used?: number;
  cars_driven?: number;
  service_count?: number;
  service_cost?: number;
  created_at?: string;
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
  weight_unit?: string;
  carrying_capacity?: number;
  towing_capacity?: number;
  id?: number;
  created_at?: string;
};

type Project = {
  name?: string;
  description?: string;
  leader_id?: number;
  status?: boolean;
  start?: string;
  end?: string;
  leader: User;
  id?: number;
  created_at?: string;
  updated_at?: string;
};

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
  car: Car;
  project: Project;
  driver: CarDriver;
  issues_count?: number;
  mileage_since_last_service?: number;
  cof_days_remaining?: number;
  insurance_days_remaining?: number;
  id?: number;
  created_at?: string;
};

type ServiceScheduleType = {
  car_details_id?: number;
  mileage?: number;
  date?: string;
  location?: string;
  car_details: CarDetails;
  status?: boolean;
  service_type: ServiceType[];
  id?: number;
  created_at?: string;
};

const ServiceScheduleForm = ({
  Id,
  Purpose,
}: {
  Id?: number;
  Purpose?: string;
}) => {
  const [formData, setFormData] = useState<ServiceScheduleFormType>({
    car_details_ids: [],
    service_type_ids: [],
    date: new Date().toISOString().split("T")[0],
    location: "",
    breakdown_id: 0,
  });
  const [cars, setCars] = useState<CarDetails[]>([]);
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [schedule, setSchedule] = useState<ServiceScheduleType | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [date, setDate] = useState<Date>(new Date());
  const [selectedCarIds, setSelectedCarIds] = useState<string[]>([]);
  const [selectedServiceTypeIds, setSelectedServiceTypeIds] = useState<
    string[]
  >([]);

  const handleOnchange = (field: keyof ServiceScheduleFormType, value: any) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleDateOnchange = (event: any, selectedDate?: Date) => {
    const currentDate = selectedDate || date;
    setDate(currentDate);
    setFormData((prev) => ({
      ...prev,
      date: currentDate.toISOString().split("T")[0],
    }));
  };

  const getCarDetails = async () => {
    try {
      const response = await api.get(`/car_details/all_cars/`);
      setCars(response.data);
    } catch (error) {
      console.error("Error fetching car details:", error);
    }
  };

  const getServiceTypes = async () => {
    try {
      const response = await api.get("/service_type/get_service_types/");
      setServiceTypes(response.data);
    } catch (error) {
      console.error("Error fetching service types:", error);
    }
  };

  const getServiceSchedule = async (id: number) => {
    try {
      const response = await api.get(`/service-schedule/${id}/`);
      setSchedule(response.data);
      setFormData({
        car_details_ids: response.data.car_details_id,
        service_type_ids: response.data.service_type.map(
          (serviceType: ServiceType) => serviceType.id,
        ),
        date: response.data.date,
        location: response.data.location,
        breakdown_id: response.data.breakdown_id,
      });
      setSelectedCarIds(
        response.data.car_details_id
          ? [String(response.data.car_details_id)]
          : [],
      );
      setSelectedServiceTypeIds(
        response.data.service_type.map((serviceType: ServiceType) =>
          String(serviceType.id),
        ),
      );
    } catch (error) {
      console.error("Error fetching service schedule:", error);
    }
  };

  useEffect(() => {
    if (Purpose === "edit" && Id) {
      getServiceSchedule(Id);
    }
    getCarDetails();
    getServiceTypes();
  }, [Id, Purpose]);

  const handleSubmit = async () => {
    if (loading) {
      return;
    }

    const requestData = {
      cars:
        selectedCarIds.length > 0
          ? Number(selectedCarIds[0])
          : Number(schedule?.car_details_id),
      date: formData.date,
      location: formData.location,
      breakdown_id: formData.breakdown_id,
    };

    alert(`Request Data: ${JSON.stringify(formData)}`);

    try {
      setLoading(true);
      const response = await api.post("/service_schedule/", formData);
      alert("Service Schedule Added Successfully");
      setSchedule(response.data);
      setFormData({
        car_details_ids: response.data.car_details_id,
        date: response.data.date || new Date().toISOString().split("T")[0],
        location: response.data.location || "",
        breakdown_id: response.data.breakdown_id || 0,
      });
      alert(`Response Data: ${JSON.stringify(response.data)}`);
    } catch (error) {
      alert(
        `Error Adding Service Schedule ${error instanceof Error ? error.message : "Unknown error"}`,
      );
    } finally {
      setLoading(false);
    }
  };

  const {
    subContainer,
    fieldContainer,
    selectFieldContainer,
    selectField,
    placeholder,
    dropdownContainer,
    dropdownSearch,
    dropdownItemText,
    selectedOption,
    selectedOptions,
    selectedOptionText,
    textInput,
    fieldText,
    formButton,
  } = styles;

  const carOptions = cars
    ? cars.map((car) => ({
        label: `${car.registration_number}`,
        value: String(car.id),
      }))
    : [];
  const serviceTypeOptions = serviceTypes.map((serviceType) => ({
    label: serviceType.name ?? "Unnamed service",
    value: String(serviceType.id),
  }));

  const handleCarSelection = (values: any[]) => {
    const ids = Array.isArray(values)
      ? values.map((v) => String(v))
      : [String(values)];
    setSelectedCarIds(ids);
    setFormData((prev) => ({
      ...prev,
      car_details_id: ids[0] ? Number(ids[0]) : undefined,
      cars: ids,
    }));
  };

  const handleServiceTypeSelection = (values: string[]) => {
    setSelectedServiceTypeIds(values);
    setFormData((prev) => ({
      ...prev,
      service_type_ids: values.map(Number),
    }));
  };

  const renderSelectedOption = (
    item: { label: string; value: string },
    unSelect?: (item: { label: string; value: string }) => void,
  ) => (
    <TouchableOpacity
      key={item.value}
      onPress={() => unSelect?.(item)}
      style={styles.selectedOption}
      accessibilityRole="button"
      accessibilityLabel={`Remove ${item.label}`}
    >
      <Text style={styles.selectedOptionText} numberOfLines={1}>
        {item.label}
      </Text>
      <Feather name="x" size={14} color="#31566b" />
    </TouchableOpacity>
  );

  return (
    <View style={subContainer}>
      <View style={[fieldContainer, selectFieldContainer]}>
        <Text style={fieldText}>Choose car</Text>
        <MultiSelect
          style={selectField}
          data={carOptions}
          labelField="label"
          valueField="value"
          placeholder="Select car(s)"
          search
          searchPlaceholder="Search cars"
          placeholderStyle={placeholder}
          renderInputSearch={(onSearch) => (
            <TextInput
              style={dropdownSearch}
              placeholder="Search cars"
              placeholderTextColor="#748492"
              onChangeText={onSearch}
            />
          )}
          itemContainerStyle={{
            minHeight: 48,
            paddingHorizontal: 10,
            justifyContent: "center",
          }}
          itemTextStyle={dropdownItemText}
          containerStyle={dropdownContainer}
          flatListProps={{
            contentContainerStyle: { paddingHorizontal: 8, paddingVertical: 4 },
          }}
          selectedStyle={selectedOptions}
          selectedTextStyle={selectedOptionText}
          renderSelectedItem={renderSelectedOption}
          visibleSelectedItem
          maxSelect={Math.max(cars.length, 1)}
          value={selectedCarIds}
          maxHeight={200}
          onChange={handleCarSelection}
        />
      </View>
      <View style={[fieldContainer, selectFieldContainer]}>
        <Text style={fieldText}>Service types</Text>
        <MultiSelect
          style={selectField}
          data={serviceTypeOptions}
          labelField="label"
          valueField="value"
          placeholder="Select service type(s)"
          placeholderStyle={placeholder}
          search
          searchPlaceholder="Search service types"
          renderInputSearch={(onSearch) => (
            <TextInput
              style={dropdownSearch}
              placeholder="Search service types"
              placeholderTextColor="#748492"
              onChangeText={onSearch}
            />
          )}
          itemContainerStyle={{
            minHeight: 48,
            paddingHorizontal: 10,
            justifyContent: "center",
          }}
          itemTextStyle={dropdownItemText}
          containerStyle={dropdownContainer}
          flatListProps={{
            contentContainerStyle: { paddingHorizontal: 8, paddingVertical: 4 },
          }}
          selectedStyle={selectedOptions}
          selectedTextStyle={selectedOptionText}
          renderSelectedItem={renderSelectedOption}
          visibleSelectedItem
          maxSelect={Math.max(serviceTypes.length, 1)}
          value={selectedServiceTypeIds}
          maxHeight={200}
          onChange={handleServiceTypeSelection}
        />
      </View>
      <View style={fieldContainer}>
        <Text style={fieldText}>Location</Text>
        <TextInput
          style={textInput}
          value={formData?.location || ""}
          onChangeText={(text) => handleOnchange("location", text)}
          placeholder="location"
        />
      </View>
      <View style={fieldContainer}>
        <Text style={fieldText}>Service Date</Text>

        {Platform.OS === "web" ? (
          <input
            style={textInput}
            type="date"
            value={formData?.date || date.toISOString().split("T")[0]}
            onChange={(e) => handleDateOnchange(e, new Date(e.target.value))}
          />
        ) : (
          <DateTimePicker
            style={[textInput, { width: "auto" }]}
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
      <TouchableOpacity
        onPress={handleSubmit}
        style={[formButton, loading && styles.formButtonDisabled]}
        disabled={loading}
        accessibilityRole="button"
        accessibilityState={{ disabled: loading, busy: loading }}
      >
        {loading ? (
          <ActivityIndicator size="small" color="white" />
        ) : (
          <Text style={{ color: "white" }}>Submit</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flexDirection: "column",
    alignSelf: "center",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    position: "relative",
    rowGap: 10,
    width: "100%",
    maxWidth: 700,
    marginTop: 15,
    marginBottom: 25,
    padding: 10,
    backgroundColor: "white",
    paddingVertical: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    borderRadius: 10,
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

  selectFieldContainer: {
    height: "auto",
    minHeight: 88,
  },

  selectField: {
    width: "100%",
    height: 36,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#f8f9fa",
    borderColor: "#d3dbe0",
    borderWidth: 1,
    borderRadius: 8,
  },

  dropdownSearch: {
    margin: 8,
    paddingHorizontal: 10,
    width: "100%",
    height: 35,
    color: "#060c1aff",
    fontSize: 14,
    backgroundColor: "#f5f8fa",
    borderColor: "#d7e0e7",
    borderWidth: 1,
    borderRadius: 7,
  },

  dropdownContainer: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 8,
    borderColor: "#d7e0e7",
  },

  placeholder: {
    color: "#3d474eff",
    fontSize: 14,
  },
  dropdownItemText: {
    color: "#344b5b",
    fontSize: 14,
  },

  selectedOptions: {
    flexWrap: "wrap",
    alignItems: "center",
  },

  selectedOption: {
    maxWidth: "100%",
    flexDirection: "row",
    alignItems: "center",
    columnGap: 6,
    borderRadius: 6,
    backgroundColor: "#e7f1f4",
    paddingHorizontal: 9,
    paddingVertical: 5,
    marginRight: 6,
    marginBottom: 4,
  },

  selectedOptionText: {
    maxWidth: 240,
    color: "#24485a",
    fontSize: 13,
    flexShrink: 1,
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
    height: 35,
    paddingHorizontal: 5,
    paddingVertical: 8,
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
    backgroundColor: "#4b5961",
    borderRadius: 8,
    marginTop: 5,
    marginBottom: 15,
  },

  formButtonDisabled: {
    opacity: 0.6,
  },
});

export default ServiceScheduleForm;
