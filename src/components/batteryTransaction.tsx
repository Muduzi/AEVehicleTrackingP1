import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import api from "./api";
import DropDownList from "./dropDownList";
import {
  FormTextInput as TextInput,
  formButtonStyle,
  formLabelStyle,
} from "./formTextInput";

type BatteryTransaction = {
  notes: "string";
  battery_id: 0;
  car_details_id: 0;
  battery: {
    manufacturer_id: 0;
    model: "string";
    unit_cost: 0;
    initial_quantity: 0;
    voltage_unit: "string";
    voltage: 0;
    capacity_unit: "string";
    capacity: 0;
    current_quantity: 0;
    id: 0;
    created_at: "2026-10-02T00:43:20.727Z";
    updated_at: "2026-10-02T00:43:20.727Z";
  };
  car_details: {
    year_of_purchase: "2026-10-02T00:43:20.727Z";
    registration_date: "2026-10-02T00:43:20.727Z";
    registration_number: "string";
    document_control_number: "string";
    car_type: "string";
    car_category: "string";
    mileage_unit: "string";
    purchase_mileage: 0;
    current_mileage: 0;
    status: true;
    service_interval: 0;
    project_id: 0;
    car: {
      brand_name: "string";
      model_name: "string";
      model_code: "string";
      year_of_make: "2026-10-02T00:43:20.727Z";
      chassis_number: "string";
      engine_version: "string";
      engine_number: "string";
      engine_size: 0;
      transmission: "string";
      drive_system: "string";
      fuel_type: "string";
      seats: 0;
      color: "string";
      weight_unit: "string";
      carrying_capacity: 0;
      towing_capacity: 0;
      id: 0;
      created_at: "2026-10-02T00:43:20.727Z";
    };
    project: {
      name: "string";
      description: "string";
      leader_id: 0;
      status: true;
      start: "2026-10-02T00:43:20.727Z";
      end: "2026-10-02T00:43:20.727Z";
      leader: {
        user_name: "string";
        email: "user@example.com";
        is_active: true;
        id: 0;
        created_at: "2026-10-02T00:43:20.727Z";
      };
      id: 0;
      created_at: "2026-10-02T00:43:20.727Z";
      updated_at: "2026-10-02T00:43:20.727Z";
    };
    id: 0;
    created_at: "2026-10-02T00:43:20.727Z";
  };
  mileage_unit: "string";
  mounting_mileage: 0;
  id: 0;
  created_at: "2026-10-02T00:43:20.727Z";
  updated_at: "2026-10-02T00:43:20.727Z";
};
type BatteryTransactionData = {
  battery_id?: number;
  car_details_id?: number;
  notes?: string;
};

type CarDetails = {
  id?: number;
  registration_number?: string;
  current_mileage?: number;
  mileage_unit?: string;
  car?: {
    brand_name?: string;
    model_name?: string;
  };
  project?: {
    name?: string;
  };
  driver?: {
    user?: {
      user_name?: string;
    };
  };
};

type Battery = {
  manufacturer_id: 0;
  model: "string";
  unit_cost: 0;
  initial_quantity: 0;
  voltage_unit: "string";
  voltage: 0;
  capacity_unit: "string";
  capacity: 0;
  current_quantity: 0;
  transactions: BatteryTransaction[];
  id: 0;
  created_at: "2026-10-02T00:42:35.561Z";
  updated_at: "2026-10-02T00:42:35.561Z";
};

type FormProps = {
  Id: number;
  Purpose: string;
  onCancel?: () => void;
  onSuccess?: () => void;
};

const BatteryTransactionForm = ({
  Id,
  Purpose,
  onCancel,
  onSuccess,
}: FormProps) => {
  const router = useRouter();
  const [cars, setCars] = useState<CarDetails[]>([]);
  const [battery, setBattery] = useState<Battery>();
  const [selectedCar, setSelectedCar] = useState<CarDetails>();
  const [transactionForm, setTransactionForm] =
    useState<BatteryTransactionData>({
      battery_id: Id,
      notes: "",
    });

  useEffect(() => {
    const loadFormData = async () => {
      try {
        const carsResponse = await api.get("/car_details/all_cars/");
        const availableCars = Array.isArray(carsResponse.data)
          ? carsResponse.data
          : [];
        setCars(availableCars);

        let batteryId = Id;

        if (Purpose === "edit") {
          const response = await api.get(`/battery_transaction/by_id/${Id}`);
          const transaction = response.data as BatteryTransactionData;
          batteryId = transaction.battery_id ?? Id;
          setTransactionForm(transaction);

          const car = availableCars.find(
            (item) => item.id === transaction.car_details_id,
          );
          setSelectedCar(car);
        }

        const batteryResponse = await api.get(`/batteries/by_id/${batteryId}`);
        setBattery(batteryResponse.data);
      } catch (error) {
        alert(`Failed to load battery transaction details: ${error}`);
      }
    };

    loadFormData();
  }, [Id, Purpose]);

  const carOptions = cars
    .filter((car) => car.id != null)
    .map((car) => ({
      label: `${car.car?.brand_name ?? ""} ${car.car?.model_name ?? ""} (${car.registration_number ?? "No registration"})`,
      value: car.id!,
    }));

  const handleCarChange = (value: number | string) => {
    const car = cars.find((item) => Number(item.id) === Number(value));
    setSelectedCar(car);
    setTransactionForm((previous) => ({
      ...previous,
      car_details_id: Number(value),
    }));
  };

  const handleSubmit = async () => {
    if (!transactionForm.car_details_id) {
      alert("Please select a car.");
      return;
    }

    try {
      const payload = {
        ...transactionForm,
        battery_id: transactionForm.battery_id ?? Id,
      };

      await api.post("/battery_transaction/", payload);
      alert(
        `Battery assigned to ${selectedCar?.registration_number ?? "car"}.`,
      );
      if (onSuccess) {
        onSuccess();
      } else {
        router.push("/(tabs)/batteries/batteries");
      }
    } catch (error) {
      alert(`Failed to assign battery: ${error}`);
    }
  };

  const handleCancel = () => {
    setTransactionForm({ battery_id: Id, notes: "" });
    setSelectedCar(undefined);
    if (onCancel) {
      onCancel();
    } else {
      router.back();
    }
  };

  return (
    <ScrollView
      style={styles.page}
      contentContainerStyle={styles.pageContent}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>BATTERY MANAGEMENT</Text>
          <Text style={styles.title}>Assign Battery</Text>
          <Text style={styles.subtitle}>
            Choose a vehicle and add installation notes.
          </Text>
        </View>

        <View style={styles.batterySummary}>
          <View style={styles.batteryHeading}>
            <View style={styles.batteryIcon}>
              <Feather name="battery" size={18} color="#2B3856" />
            </View>
            <Text style={styles.batteryName}>
              {battery?.model || "Battery details"}
            </Text>
          </View>

          <View style={styles.summaryRow}>
            <SummaryItem
              label="Voltage"
              value={
                battery?.voltage != null
                  ? `${battery.voltage} ${battery.voltage_unit ?? "V"}`
                  : undefined
              }
            />
            <SummaryItem
              label="Capacity"
              value={
                battery?.capacity != null
                  ? `${battery.capacity} ${battery.capacity_unit ?? "Ah"}`
                  : undefined
              }
            />
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Vehicle</Text>
          <View style={styles.dropdownContainer}>
            <DropDownList
              title="Select a car"
              items={carOptions}
              selectedValue={
                transactionForm.car_details_id ?? selectedCar?.id ?? 0
              }
              onSelectItem={handleCarChange}
              style={styles.dropdown}
            />
          </View>
        </View>

        {selectedCar ? (
          <View style={styles.selectedVehicle}>
            <Text style={styles.selectedVehicleLabel}>SELECTED VEHICLE</Text>
            <Text style={styles.selectedVehicleName}>
              {[selectedCar.car?.brand_name, selectedCar.car?.model_name]
                .filter(Boolean)
                .join(" ") || "Vehicle"}
            </Text>
            {selectedCar.registration_number ? (
              <Text style={styles.registration}>
                {selectedCar.registration_number}
              </Text>
            ) : null}
          </View>
        ) : null}

        <View style={styles.field}>
          <Text style={styles.label}>Notes</Text>
          <TextInput
            style={[styles.input, styles.notesInput]}
            value={transactionForm.notes ?? ""}
            onChangeText={(notes) =>
              setTransactionForm((previous) => ({ ...previous, notes }))
            }
            placeholder="Add installation notes"
            placeholderTextColor="#94A3B8"
            multiline
            textAlignVertical="top"
          />
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity
            onPress={handleCancel}
            style={styles.cancelButton}
            activeOpacity={0.85}
          >
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleSubmit}
            style={styles.submitButton}
            activeOpacity={0.85}
          >
            <Text style={styles.submitButtonText}>Assign Battery</Text>
          </TouchableOpacity>
        </View>
      </View>
    </ScrollView>
  );
};

const SummaryItem = ({
  label,
  value,
}: {
  label: string;
  value?: string | number;
}) => (
  <View style={styles.summaryItem}>
    <Text style={styles.summaryLabel}>{label}</Text>
    <Text style={styles.summaryValue} numberOfLines={1}>
      {value ?? "—"}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  page: {
    flex: 1,
    // backgroundColor: "#EEF3F8",
  },
  pageContent: {
    flexGrow: 1,
    alignItems: "center",
    padding: 12,
  },
  card: {
    width: "100%",
    maxWidth: 400,
    padding: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
  },
  header: {
    paddingBottom: 12,
    marginBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF2F7",
  },
  eyebrow: {
    marginBottom: 5,
    color: "#4a5a63",
    fontSize: 10,
    fontWeight: "700",
  },
  title: {
    color: "#35464f",
    fontSize: 20,
    fontWeight: "700",
  },
  subtitle: {
    marginTop: 5,
    color: "#64748B",
    fontSize: 13,
  },
  batterySummary: {
    padding: 12,
    marginBottom: 14,
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
  },
  batteryHeading: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 14,
  },
  batteryIcon: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    backgroundColor: "#f8f9fa",
    borderRadius: 8,
  },
  batteryName: {
    color: "#35464f",
    fontSize: 16,
    fontWeight: "700",
  },
  summaryRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  summaryItem: {
    flex: 1,
    minWidth: 100,
  },
  summaryLabel: {
    marginBottom: 4,
    color: "#4a5a63",
    fontSize: 11,
  },
  summaryValue: {
    color: "#35464f",
    fontSize: 13,
    fontWeight: "600",
  },
  field: {
    marginBottom: 16,
  },
  label: {
    marginBottom: 5,
    ...formLabelStyle,
  },
  dropdown: {
    width: "100%",
    height: 40,
    zIndex: 1,
  },
  dropdownContainer: {
    minHeight: 40,
    justifyContent: "center",
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#d3dbe0",
    borderRadius: 8,
    overflow: "hidden",
  },
  input: {
    width: "100%",
    minHeight: 36,
    paddingHorizontal: 8,
    paddingVertical: 6,
    color: "#3d474eff",
    fontSize: 13,
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#d3dbe0",
    borderRadius: 8,
  },
  notesInput: {
    minHeight: 90,
  },
  selectedVehicle: {
    padding: 10,
    marginBottom: 14,
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
  },
  selectedVehicleLabel: {
    marginBottom: 4,
    color: "#4a5a63",
    fontSize: 10,
    fontWeight: "700",
  },
  selectedVehicleName: {
    color: "#35464f",
    fontSize: 14,
    fontWeight: "600",
  },
  registration: {
    marginTop: 3,
    color: "#64748B",
    fontSize: 12,
  },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
  },
  cancelButton: {
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    backgroundColor: "#F1F5F9",
    borderRadius: 8,
  },
  cancelButtonText: {
    color: "#334155",
    fontSize: 14,
    fontWeight: "600",
  },
  submitButton: {
    minHeight: 40,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
    paddingHorizontal: 16,
    ...formButtonStyle,
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});

export default BatteryTransactionForm;
