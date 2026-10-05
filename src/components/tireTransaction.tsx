import api from "@/src/components/api";
import { Feather } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import DropDownList from "./dropDownList";
import { FormTextInput as TextInput } from "./formTextInput";

type CarDetails = {
  id?: number;
  registration_number?: string;
  current_mileage?: number;
  mileage_unit?: string;
  car?: {
    brand_name?: string;
    model_name?: string;
  };
};

type Tire = {
  model?: string;
  tire_size?: string;
  ply_rating?: string;
  unit_cost?: number;
  current_quantity?: number;
};

type TransactionBody = {
  car_details_id?: number;
  notes: string;
  mounting_mileage?: number;
  mileage_unit?: string;
};

type FormProps = {
  Id: number;
  Purpose: string;
  onCancel?: () => void;
  onSuccess?: () => void;
};

const formatNumber = (value?: number) =>
  value == null ? "—" : value.toLocaleString();

const TireTransactionForm = ({
  Id,
  Purpose,
  onCancel,
  onSuccess,
}: FormProps) => {
  const router = useRouter();
  const [cars, setCars] = useState<CarDetails[]>([]);
  const [tire, setTire] = useState<Tire>();
  const [selectedCar, setSelectedCar] = useState<CarDetails>();
  const [isLoading, setIsLoading] = useState(true);
  const [transactionForm, setTransactionForm] = useState<TransactionBody>({
    notes: "",
  });

  useEffect(() => {
    const loadFormData = async () => {
      try {
        const [carsResponse, tireResponse] = await Promise.all([
          api.get("/car_details/all_cars/"),
          api.get(`/tires/by_id/${Id}`),
        ]);
        setCars(Array.isArray(carsResponse.data) ? carsResponse.data : []);
        setTire(tireResponse.data as Tire);
      } catch {
        alert("Failed to load tire transaction details.");
      } finally {
        setIsLoading(false);
      }
    };

    loadFormData();
  }, [Id]);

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
      mounting_mileage: car?.current_mileage,
      mileage_unit: car?.mileage_unit,
    }));
  };

  const handleSubmit = async () => {
    if (!transactionForm.car_details_id) {
      alert("Please select a vehicle.");
      return;
    }

    try {
      await api.post(`/tires/${Id}/transactions`, transactionForm);
      alert(
        `Tire transaction added for ${selectedCar?.registration_number ?? "vehicle"}.`,
      );
      if (onSuccess) {
        onSuccess();
      } else {
        router.replace({
          pathname: "/(tabs)/(tires)/transactions/[id]",
          params: { id: Id },
        });
      }
    } catch {
      alert("Failed to add tire transaction.");
    }
  };

  const handleCancel = () => {
    setTransactionForm({ notes: "" });
    setSelectedCar(undefined);
    if (onCancel) {
      onCancel();
    } else {
      router.back();
    }
  };

  const isEdit = Purpose === "edit";

  return (
    <View style={styles.pageContent}>
      <View style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>TIRE MANAGEMENT</Text>
          <Text style={styles.title}>
            {isEdit ? "Edit Tire Transaction" : "Add Tire Transaction"}
          </Text>
          <Text style={styles.subtitle}>
            Choose a vehicle and record installation notes.
          </Text>
        </View>

        <View style={styles.tireSummary}>
          <View style={styles.tireHeading}>
            <View style={styles.tireIcon}>
              <Feather name="disc" size={18} color="#2B3856" />
            </View>
            <Text style={styles.tireName}>
              {tire?.model || (isLoading ? "Loading tire..." : "Tire details")}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <SummaryItem label="Size" value={tire?.tire_size} />
            <SummaryItem label="Ply rating" value={tire?.ply_rating} />
            <SummaryItem
              label="Unit cost"
              value={
                tire?.unit_cost == null
                  ? undefined
                  : `MWK ${formatNumber(tire.unit_cost)}`
              }
            />
            <SummaryItem
              label="Current stock"
              value={formatNumber(tire?.current_quantity)}
            />
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Vehicle</Text>
          <View style={styles.dropdownContainer}>
            <DropDownList
              title="Select a vehicle"
              items={carOptions}
              selectedValue={transactionForm.car_details_id ?? 0}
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
            <Text style={styles.registration}>
              {selectedCar.registration_number || "No registration"}
              {selectedCar.current_mileage != null
                ? ` · ${formatNumber(selectedCar.current_mileage)} ${selectedCar.mileage_unit ?? "km"}`
                : ""}
            </Text>
          </View>
        ) : null}

        <View style={styles.field}>
          <Text style={styles.label}>Notes</Text>
          <TextInput
            style={[styles.input, styles.notesInput]}
            value={transactionForm.notes}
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
            disabled={isLoading}
          >
            <Text style={styles.submitButtonText}>
              {isEdit ? "Save transaction" : "Add transaction"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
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
  pageContent: {
    flexGrow: 1,
    width: "100%",
    alignItems: "center",
    padding: 12,
  },
  card: {
    width: "100%",
    maxWidth: 400,
    padding: 14,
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
    color: "#64748B",
    fontSize: 10,
    fontWeight: "700",
  },
  title: { color: "#2B3856", fontSize: 20, fontWeight: "700" },
  subtitle: { marginTop: 5, color: "#64748B", fontSize: 13 },
  tireSummary: {
    padding: 12,
    marginBottom: 14,
    backgroundColor: "#F8F9FA",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
  },
  tireHeading: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  tireIcon: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    backgroundColor: "#EEF3F8",
    borderRadius: 8,
  },
  tireName: { color: "#2B3856", fontSize: 16, fontWeight: "700" },
  summaryRow: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  summaryItem: { flex: 1, minWidth: 100 },
  summaryLabel: { marginBottom: 4, color: "#64748B", fontSize: 11 },
  summaryValue: { color: "#334155", fontSize: 13, fontWeight: "600" },
  field: { marginBottom: 16 },
  label: {
    marginBottom: 5,
    color: "#334155",
    fontSize: 13,
    fontWeight: "600",
  },
  dropdown: { width: "100%", height: 40, zIndex: 1 },
  dropdownContainer: {
    minHeight: 40,
    justifyContent: "center",
    backgroundColor: "#F8F9FA",
    borderWidth: 1,
    borderColor: "#D3DBE0",
    borderRadius: 8,
    overflow: "hidden",
  },
  input: {
    width: "100%",
    minHeight: 36,
    paddingHorizontal: 8,
    paddingVertical: 6,
    color: "#334155",
    fontSize: 13,
    backgroundColor: "#F8F9FA",
    borderWidth: 1,
    borderColor: "#D3DBE0",
    borderRadius: 8,
  },
  notesInput: { minHeight: 90 },
  selectedVehicle: {
    padding: 10,
    marginBottom: 14,
    backgroundColor: "#F8F9FA",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
  },
  selectedVehicleLabel: {
    marginBottom: 4,
    color: "#64748B",
    fontSize: 10,
    fontWeight: "700",
  },
  selectedVehicleName: { color: "#334155", fontSize: 14, fontWeight: "600" },
  registration: { marginTop: 3, color: "#64748B", fontSize: 12 },
  buttonRow: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 10,
    marginTop: 2,
  },
  cancelButton: {
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    backgroundColor: "#F1F5F9",
    borderRadius: 8,
  },
  cancelButtonText: { color: "#334155", fontSize: 14, fontWeight: "600" },
  submitButton: {
    minHeight: 42,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    paddingHorizontal: 16,
    backgroundColor: "#2B3856",
    borderRadius: 8,
  },
  submitButtonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
});

export default TireTransactionForm;
