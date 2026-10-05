// filepath: c:\Users\DELL\AEVehicleTrackingUI\src\components\cofForm.tsx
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

type COFForm = {
  certificate_number: string;
  start_date: string;
  expiry_date: string;
  car_details_id: number;
  id?: number;
};

type DateField = "start_date" | "expiry_date";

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

const COFFormScreen = ({
  carDetailsId,
  purpose,
}: {
  carDetailsId: number;
  purpose: string;
}) => {
  const router = useRouter();
  const [carDetails, setCarDetails] = useState<CarDetails>();
  const [activeDate, setActiveDate] = useState<DateField | null>(null);
  const [cofForm, setCOFForm] = useState<COFForm>({
    certificate_number: "",
    start_date: "",
    expiry_date: "",
    car_details_id: carDetailsId,
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        if (purpose === "edit") {
          const response = await api.get(`/cof/by_car/${carDetailsId}`);
          const data = Array.isArray(response.data)
            ? response.data[0]
            : response.data;

          if (data) {
            setCOFForm({
              certificate_number: data.certificate_number ?? "",
              start_date: data.start_date?.split("T")[0] ?? "",
              expiry_date: data.expiry_date?.split("T")[0] ?? "",
              car_details_id: data.car_details_id ?? carDetailsId,
              id: data.id,
            });
          }
        }

        const carResponse = await api.get(
          `/car_details/this_car/${carDetailsId}`,
        );
        setCarDetails(carResponse.data);
      } catch {
        alert("Could not load COF or vehicle details.");
      }
    };

    loadData();
  }, [carDetailsId, purpose]);

  const updateDate = (field: DateField, date?: Date) => {
    if (date) {
      setCOFForm((previous) => ({
        ...previous,
        [field]: toDateString(date),
      }));
    }
    setActiveDate(null);
  };

  const handleSubmit = async () => {
    if (
      !cofForm.certificate_number.trim() ||
      !cofForm.start_date ||
      !cofForm.expiry_date
    ) {
      alert("Please complete all COF fields before submitting.");
      return;
    }

    const data = {
      certificate_number: cofForm.certificate_number.trim(),
      start_date: `${cofForm.start_date}T00:00:00`,
      expiry_date: `${cofForm.expiry_date}T00:00:00`,
      car_details_id: Number(cofForm.car_details_id || carDetailsId),
    };

    try {
      if (purpose === "create") {
        await api.post("/cof/", data);
        alert("COF added successfully");
      } else {
        await api.put(`/cof/${cofForm.id}/`, data);
        alert("COF updated successfully");
      }

      router.push({
        pathname:
          "/(tabs)/(fleet)/carDetailsScreens/cofAndInsuranceGroup/cofAndInsurance/[id]",
        params: { id: Number(cofForm.car_details_id || carDetailsId) },
      });
    } catch {
      alert("Could not save the COF. Please try again.");
    }
  };

  const renderDateField = (field: DateField, label: string) => (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>

      {Platform.OS === "web" ? (
        <input
          type="date"
          value={cofForm[field]}
          onChange={(event) =>
            setCOFForm((previous) => ({
              ...previous,
              [field]: event.target.value,
            }))
          }
          style={{
            width: "100%",
            maxWidth: "100%",
            height: 44,
            boxSizing: "border-box",
            padding: "0 12px",
            color: "#1F2937",
            backgroundColor: "#F8FAFC",
            border: "1px solid #DDE5EE",
            borderRadius: 10,
            fontSize: 14,
          }}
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
                !cofForm[field] && styles.datePlaceholder,
              ]}
            >
              {cofForm[field] || "Select date"}
            </Text>
          </TouchableOpacity>

          {activeDate === field && (
            <DateTimePicker
              value={parseDate(cofForm[field])}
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
            {purpose === "create"
              ? "Add COF Certificate"
              : "Edit COF Certificate"}
          </Text>
          <Text style={styles.subtitle}>
            Enter the certificate details and validity dates.
          </Text>
        </View>

        <View style={styles.vehicleSummary}>
          <Text style={styles.summaryLabel}>VEHICLE</Text>
          <Text style={styles.vehicleName}>
            {carDetails?.registration_number || "Vehicle details loading"}
          </Text>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Certificate number</Text>
          <TextInput
            style={styles.input}
            value={cofForm.certificate_number}
            onChangeText={(value) =>
              setCOFForm((previous) => ({
                ...previous,
                certificate_number: value,
              }))
            }
            placeholder="Enter certificate number"
            placeholderTextColor="#94A3B8"
          />
        </View>

        {renderDateField("start_date", "Start date")}
        {renderDateField("expiry_date", "Expiry date")}

        <TouchableOpacity
          style={styles.submitButton}
          onPress={handleSubmit}
          activeOpacity={0.85}
        >
          <Text style={styles.submitButtonText}>
            {purpose === "create" ? "Submit COF" : "Save Changes"}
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
    padding: 12,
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
    fontSize: 18,
    fontWeight: "700",
  },
  subtitle: {
    marginTop: 5,
    color: "#64748B",
    fontSize: 13,
  },
  vehicleSummary: {
    padding: 10,
    marginBottom: 14,
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 8,
  },
  summaryLabel: {
    marginBottom: 4,
    color: "#64748B",
    fontSize: 10,
    fontWeight: "700",
  },
  vehicleName: {
    color: "#35464f",
    fontSize: 15,
    fontWeight: "700",
  },
  registration: {
    marginTop: 3,
    color: "#64748B",
    fontSize: 12,
  },
  field: {
    marginBottom: 14,
  },
  label: {
    marginBottom: 5,
    color: "#4a5a63",
    fontSize: 13,
    fontWeight: "600",
  },
  input: {
    width: "100%",
    minHeight: 36,
    paddingHorizontal: 8,
    paddingVertical: 6,
    color: "#35464f",
    fontSize: 14,
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#d3dbe0",
    borderRadius: 8,
  },
  dateButton: {
    width: "100%",
    minHeight: 36,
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
    color: "#35464f",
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
    color: "#35464f",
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

export default COFFormScreen;
