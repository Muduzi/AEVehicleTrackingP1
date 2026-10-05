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
import DropDownList from "./dropDownList";
import { FormTextInput as TextInput } from "./formTextInput";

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

type Service = {
  provider_id?: number;
  car_details_id?: number;
  total_cost?: number;
  start_date: string;
  finish_date: string;
  mileage_unit: string;
  mileage_on_delivery: 0;
  provider: {
    provider_type: string;
    name: string;
    email: string;
    contact1: string;
    contact2: string;
    notes: string;
    id?: number;
    created_at: string;
  };
  car_details: CarDetails;
  id?: number;
  created_at?: string;
};

type Provider = {
  provider_type?: string;
  name?: string;
  email?: string;
  contact1?: string;
  contact2?: string;
  notes?: string;
  id: 0;
  created_at?: string;
};

type ServiceForm = {
  provider_id?: number;
  mechanic_ids?: number[];
  service_type_ids?: number[];
  service_schedule_id?: number;
  car_details_id?: number;
  total_cost?: number;
  start_date?: string;
  finish_date?: string;
};

type ServiceType = {
  id?: number;
  name?: string;
  category?: string;
  priority?: string;
  mileage_interval?: number;
  description?: string;
  created_at?: string;
};

type Mechanic = {
  id?: number;
  user_id?: number;
  hire_date?: string;
  specialty?: string;
  certification?: string;
  notes?: string;
  user: User;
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

const CreateServiceForm = ({
  Id,
  Purpose,
  ScheduleId,
}: {
  Id: number;
  Purpose: string;
  ScheduleId?: number;
}) => {
  const [formData, setFormData] = useState<ServiceForm>({
    mechanic_ids: [],
    service_type_ids: [],
    service_schedule_id: ScheduleId,
    total_cost: 0,
    start_date: "",
    finish_date: "",
  });
  const [providers, setProviders] = useState<Provider[]>([]);
  const [mechanics, setMechanics] = useState<Mechanic[]>([]);
  const [serviceTypes, setServiceTypes] = useState<ServiceType[]>([]);
  const [cars, setCars] = useState<CarDetails[]>([]);
  const [startDate, setStartDate] = useState(new Date());
  const [finishDate, setFinishDate] = useState(new Date());
  const [selectedMechanicIds, setSelectedMechanicIds] = useState<string[]>([]);
  const [selectedServiceTypeIds, setSelectedServiceTypeIds] = useState<
    string[]
  >([]);
  const [focusedField, setFocusedField] = useState<string | null>(null);
  const [schedule, setSchedule] = useState<ServiceScheduleType | null>(null);
  const [isLoading, setIsLoading] = useState(Id ? true : false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getServiceSchedule = async (id: number) => {
    try {
      const response = await api.get(`/service_schedule/by_id/${id}/`);
      const scheduleData = response.data;
      const carDetailsId =
        scheduleData?.car_details_id ?? scheduleData?.car_details?.id;
      const serviceTypeIds = (scheduleData?.service_type ?? [])
        .map((serviceType: ServiceType) => serviceType.id)
        .filter(
          (serviceTypeId: number | undefined): serviceTypeId is number =>
            serviceTypeId != null,
        );

      setSchedule(scheduleData);
      setFormData((prev) => ({
        ...prev,
        service_schedule_id: scheduleData?.id,
        car_details_id: carDetailsId,
        service_type_ids: serviceTypeIds,
      }));
      setSelectedServiceTypeIds(serviceTypeIds.map(String));
    } catch (error) {
      console.error("Error fetching service schedule:", error);
    }
  };

  const getService = async (id: number) => {
    try {
      const response = await api.get(`/service/by_service_id/${id}`);
      const purchaseDate = response.data?.start_date
        ? new Date(response.data.start_date)
        : new Date();
      const finishDateValue = response.data?.finish_date
        ? new Date(response.data.finish_date)
        : new Date();

      const responseData = response.data;
      setFormData({
        provider_id: responseData?.provider_id ?? responseData?.provider?.id,
        car_details_id:
          responseData?.car_details_id ?? responseData?.car_details?.id,
        total_cost: responseData?.total_cost ?? 0,
        start_date: responseData?.start_date ?? "",
        finish_date: responseData?.finish_date ?? "",
        service_schedule_id:
          responseData?.service_schedule_id ??
          responseData?.service_schedule?.id,
        mechanic_ids: (responseData?.mechanic ?? [])
          .map((mechanic: Mechanic) => mechanic.id ?? mechanic.user_id)
          .filter((id: number | undefined): id is number => id != null),
        service_type_ids: (responseData?.service_type ?? []).map(
          (serviceType: ServiceType) => serviceType.id,
        ),
      });
      setSelectedMechanicIds(
        (responseData?.mechanic ?? [])
          .map((mechanic: Mechanic) => mechanic.id ?? mechanic.user_id)
          .filter((id: number | undefined): id is number => id != null)
          .map(String),
      );
      setSelectedServiceTypeIds(
        (responseData?.service_type ?? []).map((serviceType: ServiceType) =>
          String(serviceType.id),
        ),
      );
      setStartDate(purchaseDate);
      setFinishDate(finishDateValue);

      setIsLoading(false);
    } catch (error) {
      console.error("Error fetching service data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const getCarDetails = async () => {
    try {
      const response = await api.get("/car_details/all_cars/");
      setCars(response.data);
      // alert(`all cars: ${JSON.stringify(response.data)}`);
      // console.log(`all cars: ${JSON.stringify(response.data)}`);
    } catch (error) {
      alert(`error getting car details:::::::::::: /n${error}`);
    }
  };

  const getProviders = async () => {
    try {
      const response = await api.get("/provider/all_providers");
      setProviders(response.data);
      setIsLoading(false);
    } catch (error) {
      alert(`Error fetching providers:::::::::::: /n${error}`);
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

  const getMechanics = async () => {
    try {
      const response = await api.get("/mechanic/get_all_mechanics");
      setMechanics(response.data);
    } catch (error) {
      console.error("Error fetching mechanics:", error);
    }
  };

  useEffect(() => {
    getProviders();
    getCarDetails();
    getServiceTypes();
    getMechanics();
    if (Id) {
      getService(Id);
    }
    if (ScheduleId) {
      getServiceSchedule(ScheduleId);
    }
  }, [Id, Purpose, ScheduleId]);

  const handleOnchange = (
    name: string,
    value: string | number | any[] | number[],
  ) => {
    if (name === "total_cost") {
      const numericValue =
        typeof value === "string" ? parseFloat(value) : Number(value);
      if (isNaN(numericValue)) {
        alert("Please enter a valid number for total cost.");
        return;
      }
    }

    setFormData((prev) => ({
      ...prev,
      [name]: name === "provider_id" && value === "" ? undefined : value,
    }));
  };

  const handleDateOnchange = (
    field: "start_date" | "finish_date",
    _event: any,
    selectedDate?: Date,
  ) => {
    const currentDate =
      selectedDate || (field === "start_date" ? startDate : finishDate);
    if (!currentDate) {
      return;
    }

    const formattedDate = currentDate.toISOString().split("T")[0];
    if (field === "start_date") {
      setStartDate(currentDate);
    } else {
      setFinishDate(currentDate);
    }

    setFormData((prev) => ({
      ...prev,
      [field]: formattedDate,
    }));
  };

  const providerOptions = providers.map((provider) => ({
    label: provider.name || "",
    value: provider.id || 0,
  }));

  const carOptions = cars
    .filter((car) => car?.id != null)
    .map((car) => ({
      label: car.registration_number || "",
      value: String(car.id),
    }));

  const serviceTypeOptions = serviceTypes
    .filter((serviceType) => serviceType.id != null)
    .map((serviceType) => ({
      label: serviceType.name || "Unnamed service",
      value: String(serviceType.id),
    }));

  const mechanicOptions = mechanics
    .filter((mechanic) => (mechanic.id ?? mechanic.user_id) != null)
    .map((mechanic) => ({
      label: mechanic.user?.user_name || mechanic.specialty || "Mechanic",
      value: String(mechanic.id ?? mechanic.user_id),
    }));

  const handleServiceTypeSelection = (values: string[]) => {
    setSelectedServiceTypeIds(values);
    setFormData((prev) => ({
      ...prev,
      service_type_ids: values.map(Number),
    }));
  };

  const handleMechanicSelection = (values: string[]) => {
    setSelectedMechanicIds(values);
    setFormData((prev) => ({
      ...prev,
      mechanic_ids: values.map(Number),
    }));
  };

  const renderSelectedItem = (
    item: { label: string; value: string },
    unSelect?: (item: { label: string; value: string }) => void,
  ) => (
    <TouchableOpacity
      key={item.value}
      onPress={() => unSelect?.(item)}
      style={selectedOption}
      accessibilityRole="button"
      accessibilityLabel={`Remove ${item.label}`}
    >
      <Text style={selectedOptionText} numberOfLines={1}>
        {item.label}
      </Text>
      <Feather name="x" size={14} color="#31566b" />
    </TouchableOpacity>
  );

  const selectCarDropDown = () => {
    return (
      <View style={{ width: "100%", zIndex: 20 }}>
        <DropDownList
          title="Car"
          items={carOptions}
          selectedValue={
            formData.car_details_id
              ? String(formData.car_details_id)
              : undefined
          }
          onSelectItem={(value) =>
            handleOnchange("car_details_id", Number(value))
          }
          style={[
            textInput,
            focusedField === "car" && styles.focusedInput,
            { minHeight: 30 },
          ]}
          onFocus={() => setFocusedField("car")}
          onBlur={() => setFocusedField(null)}
        />
      </View>
    );
  };

  useEffect(() => {
    if (cars.length === 1 && !formData.car_details_id) {
      const firstId = cars[0]?.id;
      if (firstId != null) {
        setFormData((prev) => ({
          ...prev,
          car_details_id: firstId,
        }));
      }
    }
  }, [cars, formData.car_details_id]);

  const handleSubmit = async () => {
    if (isSubmitting) {
      return;
    }

    if (!formData.car_details_id) {
      alert("Please select a car.");
      return;
    }

    const payload = {
      ...(formData.provider_id != null && formData.provider_id !== 0
        ? { provider_id: Number(formData.provider_id) }
        : {}),
      mechanic_ids: selectedMechanicIds.map(Number),
      service_type_ids: selectedServiceTypeIds.map(Number),
      ...(formData.service_schedule_id != null
        ? { service_schedule_id: Number(formData.service_schedule_id) }
        : {}),
      total_cost: Number(formData.total_cost) || 0,
      start_date: formData.start_date || startDate.toISOString().split("T")[0],
      ...(formData.finish_date ? { finish_date: formData.finish_date } : {}),
      car_details_id: Number(formData.car_details_id),
    };

    try {
      setIsSubmitting(true);
      if (Id >= 0) {
        await api.patch(`/service/${Id}/`, payload);
        alert("Service updated successfully!");
      } else {
        await api.post("/service/", payload);
        alert("Service created successfully!");
      }
    } catch (error) {
      console.error("Error submitting service data:", error);
      alert("An error occurred while submitting the form. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };
  // Use the existing DropDownList for single-selection car picker
  const {
    subContainer,
    sectionContainer,
    fieldContainer,
    fieldText,
    textInput,
    formButton,
    multiSelect,
    multiSelectField,
    dropdownSearch,
    dropdownItemText,
    placeholder,
    selectedOption,
    selectedOptions,
    selectedOptionText,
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
          <Text style={fieldText}>Select a Provider</Text>
          <DropDownList
            title="Provider"
            items={[{ label: "No provider", value: "" }, ...providerOptions]}
            selectedValue={formData.provider_id ?? ""}
            onSelectItem={(value) => handleOnchange("provider_id", value)}
            style={[
              textInput,
              focusedField === "provider" && styles.focusedInput,
              ,
            ]}
            onFocus={() => setFocusedField("provider")}
            onBlur={() => setFocusedField(null)}
          />
        </View>
        {schedule ? (
          <>
            <View style={fieldContainer}>
              <Text style={fieldText}>Scheduled Date</Text>
              <TextInput
                style={textInput}
                value={schedule?.date || ""}
                onChangeText={() => {}}
              />
            </View>
            <View style={fieldContainer}>
              <Text style={fieldText}>Scheduled Mileage</Text>
              <TextInput
                style={textInput}
                value={schedule?.mileage?.toString() || ""}
                onChangeText={() => {}}
              />
            </View>
            <View style={fieldContainer}>
              <Text style={fieldText}>Service Schedule</Text>
              <TextInput
                style={textInput}
                value={String(formData.service_schedule_id ?? "")}
                editable={false}
              />
            </View>
          </>
        ) : null}

        <View style={fieldContainer}>
          <Text style={fieldText}>Choose car</Text>
          {selectCarDropDown()}
        </View>
        <View style={[fieldContainer, styles.multiSelectField]}>
          <Text style={fieldText}>Service types</Text>
          <MultiSelect
            style={[
              multiSelect,
              focusedField === "serviceTypes" && styles.focusedInput,
            ]}
            data={serviceTypeOptions}
            labelField="label"
            valueField="value"
            placeholder="Select service type(s)"
            placeholderStyle={placeholder}
            search
            searchPlaceholder="Search service types"
            containerStyle={styles.dropdownContainer}
            renderInputSearch={(onSearch) => (
              <TextInput
                style={dropdownSearch}
                placeholder="Search service types"
                placeholderTextColor="#748492"
                onChangeText={onSearch}
              />
            )}
            itemTextStyle={styles.dropdownItemText}
            selectedStyle={styles.selectedOptions}
            selectedTextStyle={styles.selectedOptionText}
            renderSelectedItem={renderSelectedItem}
            visibleSelectedItem
            maxSelect={Math.max(serviceTypeOptions.length, 1)}
            value={selectedServiceTypeIds}
            maxHeight={220}
            onChange={handleServiceTypeSelection}
            onFocus={() => setFocusedField("serviceTypes")}
            onBlur={() => setFocusedField(null)}
          />
        </View>
        <View style={[fieldContainer, multiSelectField]}>
          <Text style={fieldText}>Mechanics</Text>
          <MultiSelect
            style={[
              multiSelect,
              focusedField === "mechanics" && styles.focusedInput,
            ]}
            data={mechanicOptions}
            labelField="label"
            valueField="value"
            placeholder="Select mechanic(s)"
            placeholderStyle={placeholder}
            search
            searchPlaceholder="Search mechanics"
            containerStyle={styles.dropdownContainer}
            renderInputSearch={(onSearch) => (
              <TextInput
                style={dropdownSearch}
                placeholder="Search mechanics"
                placeholderTextColor="#748492"
                onChangeText={onSearch}
              />
            )}
            itemTextStyle={dropdownItemText}
            selectedStyle={selectedOptions}
            selectedTextStyle={selectedOptionText}
            renderSelectedItem={renderSelectedItem}
            visibleSelectedItem
            maxSelect={Math.max(mechanicOptions.length, 1)}
            value={selectedMechanicIds}
            maxHeight={220}
            onChange={handleMechanicSelection}
            onFocus={() => setFocusedField("mechanics")}
            onBlur={() => setFocusedField(null)}
          />
        </View>
      </View>
      <View style={sectionContainer}>
        <View style={fieldContainer}>
          <Text style={fieldText}>Total Cost</Text>
          <TextInput
            style={[
              textInput,
              focusedField === "totalCost" && styles.focusedInput,
            ]}
            onFocus={() => setFocusedField("totalCost")}
            onBlur={() => setFocusedField(null)}
            value={formData?.total_cost?.toString() || ""}
            onChangeText={(text) => handleOnchange("total_cost", text)}
            placeholder="0"
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Start Date</Text>

          {Platform.OS === "web" ? (
            <input
              style={{
                ...textInput,
                ...(focusedField === "startDate" ? styles.focusedInput : {}),
              }}
              onFocus={() => setFocusedField("startDate")}
              onBlur={() => setFocusedField(null)}
              type="date"
              value={
                formData.start_date || startDate.toISOString().split("T")[0]
              }
              onChange={(e) =>
                handleDateOnchange(
                  "start_date",
                  undefined,
                  new Date(e.target.value),
                )
              }
            />
          ) : (
            <DateTimePicker
              style={textInput}
              value={startDate}
              mode="date"
              is24Hour={true}
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={(event, selectedDate) =>
                handleDateOnchange("start_date", event, selectedDate)
              }
            />
          )}
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Finish Date</Text>
          {Platform.OS === "web" ? (
            <input
              style={{
                ...textInput,
                ...(focusedField === "finishDate" ? styles.focusedInput : {}),
              }}
              onFocus={() => setFocusedField("finishDate")}
              onBlur={() => setFocusedField(null)}
              type="date"
              value={formData.finish_date || ""}
              onChange={(e) =>
                handleDateOnchange(
                  "finish_date",
                  undefined,
                  new Date(e.target.value),
                )
              }
            />
          ) : (
            <DateTimePicker
              style={textInput}
              value={finishDate}
              mode="date"
              is24Hour={true}
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={(event, selectedDate) =>
                handleDateOnchange("finish_date", event, selectedDate)
              }
            />
          )}
        </View>
      </View>

      <TouchableOpacity
        style={[formButton, isSubmitting && styles.formButtonDisabled]}
        onPress={handleSubmit}
        disabled={isSubmitting}
        accessibilityRole="button"
        accessibilityState={{ disabled: isSubmitting, busy: isSubmitting }}
      >
        {isSubmitting ? (
          <ActivityIndicator size="small" color="white" />
        ) : (
          <Text style={styles.formButtonText}>Submit</Text>
        )}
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
    width: "100%",
    maxWidth: 700,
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
    minHeight: 68,
    padding: 5,
    borderRadius: 10,
    backgroundColor: "white",
  },

  multiSelectField: {
    height: "auto",
    minHeight: 88,
    zIndex: 10,
  },

  multiSelect: {
    width: "100%",
    minHeight: 35,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#f8f9fa",
    borderColor: "#d3dbe0",
    borderWidth: 1,
    borderRadius: 8,
  },

  dropdownSearch: {
    width: "100%",
    margin: 0,
    paddingHorizontal: 10,
    height: 35,
    paddingVertical: 8,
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
    color: "#4a5a63",
    fontSize: 14,
    fontWeight: "600",
    width: "100%",
    height: 20,
  },

  titleText: {
    fontSize: 14,
  },

  textInput: {
    width: "100%",
    height: 36,
    paddingHorizontal: 10,
    paddingVertical: 6,
    color: "#35464f",
    fontSize: 14,
    backgroundColor: "#f8f9fa",
    borderColor: "#d3dbe0",
    borderWidth: 1,
    borderRadius: 8,
  },

  focusedInput: {
    borderColor: "#87969b",
    backgroundColor: "#ffffff",
  },

  formButton: {
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    color: "white",
    paddingVertical: 5,
    paddingHorizontal: 22,
    backgroundColor: "#4b5961",
    borderRadius: 8,
    marginTop: 5,
    marginBottom: 15,
  },

  formButtonText: {
    color: "#ffffff",
    fontSize: 15,
    fontWeight: "600",
  },

  formButtonDisabled: {
    opacity: 0.6,
  },
});

export default CreateServiceForm;
