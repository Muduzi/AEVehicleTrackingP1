import api from "@/src/components/api";
import DateTimePicker from "@react-native-community/datetimepicker";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { FormTextInput as TextInput } from "./formTextInput";

type CarDetails = {
  registration_number?: string;
  id?: number;
};

type InsuranceForm = {
  provider: string;
  policy_number: string;
  issue_date: string;
  start_date: string;
  expiry_date: string;
  car_details_id: number;
};

type DateField = "issue_date" | "start_date" | "expiry_date";

const dateFields: { field: DateField; label: string }[] = [
  { field: "issue_date", label: "Issue date" },
  { field: "start_date", label: "Start date" },
  { field: "expiry_date", label: "Expiry date" },
];

const toDateString = (date: Date) => {
  const year = date.getFullYear();
  const month = `${date.getMonth() + 1}`.padStart(2, "0");
  const day = `${date.getDate()}`.padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const parseDate = (value?: string) => {
  if (!value) return new Date();
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? new Date() : date;
};

const webDateInputStyle = {
  width: "100%",
  height: 44,
  padding: "0 12px",
  color: "#1F2937",
  backgroundColor: "#F8FAFC",
  border: "1px solid #DDE5EE",
  borderRadius: 10,
  fontSize: 14,
  boxSizing: "border-box",
};

const InsuranceFormScreen = ({
  carDetailsId,
  Purpose,
}: {
  carDetailsId: number;
  Purpose: string;
}) => {
  const router = useRouter();
  const [carDetails, setCarDetails] = useState<CarDetails>();
  const [insuranceId, setInsuranceId] = useState<number>();
  const [activeDate, setActiveDate] = useState<DateField | null>(null);
  const [form, setForm] = useState<InsuranceForm>({
    provider: "",
    policy_number: "",
    issue_date: "",
    start_date: "",
    expiry_date: "",
    car_details_id: carDetailsId,
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        const carResponse = await api.get(
          `/car_details/this_car/${carDetailsId}`,
        );
        setCarDetails(carResponse.data);

        if (Purpose === "edit") {
          const response = await api.get(`/insurance/by_car/${carDetailsId}`);
          const data = Array.isArray(response.data)
            ? response.data[0]
            : response.data;

          if (data) {
            setInsuranceId(data.id);
            setForm({
              provider: data.provider ?? "",
              policy_number: data.policy_number ?? "",
              issue_date: data.issue_date?.split("T")[0] ?? "",
              start_date: data.start_date?.split("T")[0] ?? "",
              expiry_date: data.expiry_date?.split("T")[0] ?? "",
              car_details_id: data.car_details_id ?? carDetailsId,
            });
          }
        }
      } catch {
        alert("Could not load insurance or vehicle details.");
      }
    };

    loadData();
  }, [carDetailsId, Purpose]);

  const updateDate = (field: DateField, date?: Date) => {
    if (date) {
      setForm((previous) => ({
        ...previous,
        [field]: toDateString(date),
      }));
    }
    setActiveDate(null);
  };

  const handleSubmit = async () => {
    if (
      !form.provider.trim() ||
      !form.policy_number.trim() ||
      !form.issue_date ||
      !form.start_date ||
      !form.expiry_date
    ) {
      alert("Please complete all insurance fields before submitting.");
      return;
    }

    const data = {
      provider: form.provider.trim(),
      policy_number: form.policy_number.trim(),
      issue_date: `${form.issue_date}T00:00:00`,
      start_date: `${form.start_date}T00:00:00`,
      expiry_date: `${form.expiry_date}T00:00:00`,
      car_details_id: Number(form.car_details_id || carDetailsId),
    };

    try {
      if (Purpose === "create") {
        await api.post("/insurance/", data);
        alert("Insurance record added successfully.");

        router.push({
          pathname:
            "/(tabs)/(fleet)/carDetailsScreens/cofAndInsuranceGroup/cofAndInsurance/[id]",
          params: { id: Number(carDetailsId) },
        });
      } else {
        await api.patch(`/insurance/${insuranceId}`, data);
        alert("Insurance updated successfully.");
      }
    } catch {
      alert("Could not save insurance. Please try again.");
    }
  };

  const renderDateField = (field: DateField, label: string) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>

      {Platform.OS === "web" ? (
        <input
          type="date"
          value={form[field]}
          onChange={(event) =>
            setForm((previous) => ({
              ...previous,
              [field]: event.target.value,
            }))
          }
          style={webDateInputStyle as any}
        />
      ) : (
        <>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setActiveDate(field)}
          >
            <Text
              style={[
                styles.dateButtonText,
                !form[field] && styles.datePlaceholder,
              ]}
            >
              {form[field] || `Select ${label.toLowerCase()}`}
            </Text>
          </TouchableOpacity>

          {activeDate === field && (
            <DateTimePicker
              value={parseDate(form[field])}
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={(_, selectedDate) => updateDate(field, selectedDate)}
            />
          )}
        </>
      )}
    </View>
  );

  return (
    <ScrollView
      style={styles.subContainer}
      contentContainerStyle={styles.subContainerContent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.eyebrow}>VEHICLE MANAGEMENT</Text>
          <Text style={styles.title}>
            {Purpose === "edit" ? "Edit Insurance" : "Add Insurance"}
          </Text>
          <Text style={styles.subtitle}>
            Enter the policy details and coverage dates.
          </Text>
        </View>

        <View style={styles.vehicleSummary}>
          <Text style={styles.summaryLabel}>VEHICLE</Text>
          <Text style={styles.vehicleName}>
            {carDetails?.registration_number || "Vehicle details loading"}
          </Text>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Insurance provider</Text>
          <TextInput
            style={styles.input}
            value={form.provider}
            onChangeText={(provider) =>
              setForm((previous) => ({ ...previous, provider }))
            }
            placeholder="Enter insurance provider"
            placeholderTextColor="#94A3B8"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Policy number</Text>
          <TextInput
            style={styles.input}
            value={form.policy_number}
            onChangeText={(policy_number) =>
              setForm((previous) => ({ ...previous, policy_number }))
            }
            placeholder="Enter policy number"
            placeholderTextColor="#94A3B8"
          />
        </View>

        {dateFields.map(({ field, label }) => (
          <View key={field}>{renderDateField(field, label)}</View>
        ))}

        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSubmit}
          activeOpacity={0.85}
        >
          <Text style={styles.submitButtonText}>
            {Purpose === "create" ? "Submit Insurance" : "Save Changes"}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flex: 1,
    width: "100%",
    maxWidth: 700,
  },
  subContainerContent: {
    flexGrow: 1,
    alignItems: "center",
    padding: 16,
  },
  card: {
    width: "100%",
    maxWidth: 700,
    padding: 16,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
  },
  header: {
    paddingBottom: 16,
    marginBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF2F7",
  },
  eyebrow: {
    marginBottom: 5,
    color: "#64748B",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 1,
  },
  title: {
    color: "#2B3856",
    fontSize: 20,
    fontWeight: "700",
  },
  subtitle: {
    marginTop: 5,
    color: "#64748B",
    fontSize: 13,
  },
  vehicleSummary: {
    padding: 13,
    marginBottom: 18,
    borderBottomWidth: 1,
    borderColor: "#E5EBF2",
    borderRadius: 0,
  },
  summaryLabel: {
    marginBottom: 4,
    color: "#64748B",
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
  vehicleName: {
    color: "#2B3856",
    fontSize: 15,
    fontWeight: "700",
  },
  registration: {
    marginTop: 3,
    color: "#64748B",
    fontSize: 12,
  },
  field: {
    marginBottom: 16,
  },
  label: {
    marginBottom: 7,
    color: "#334155",
    fontSize: 13,
    fontWeight: "600",
  },
  input: {
    width: "100%",
    minHeight: 36,
    paddingHorizontal: 8,
    paddingVertical: 6,
    color: "#1F2937",
    fontSize: 14,
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#d3dbe0",
    borderRadius: 8,
  },
  dateButton: {
    minHeight: 36,
    width: "100%",
    justifyContent: "center",
    paddingHorizontal: 8,
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#d3dbe0",
    borderRadius: 8,
  },
  datePlaceholder: {
    color: "#94A3B8",
  },
  dateButtonText: {
    color: "#1F2937",
    fontSize: 14,
  },
  multilineInput: {
    minHeight: 92,
  },
  dropdown: {
    width: "100%",
    minHeight: 36,
    paddingHorizontal: 8,
    paddingVertical: 6,
    color: "#1F2937",
    fontSize: 14,
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#d3dbe0",
    borderRadius: 8,
  },
  submitButton: {
    alignSelf: "center",
    width: "60%",
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
    backgroundColor: "#4b5961",
    borderRadius: 8,
  },
  disabledButton: {
    opacity: 0.65,
  },
  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
});

export default InsuranceFormScreen;
