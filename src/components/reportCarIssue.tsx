import api from "@/src/components/api";
import { useEffect, useState } from "react";
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import DropDownList from "./dropDownList";

const screen = Dimensions.get("screen");
const screenWidth = screen.width;
type User = {
  user_name?: string;
  email?: string;
  is_active?: boolean;
  id?: number;
};

type Car = {
  brand_name?: string;
  model_name?: string;
};

type CarDetails = {
  registration_number?: string;
  car?: Car;
  id?: number;
};

type IssueForm = {
  car_details_id?: number;
  breakdown_id?: number;
  issue: string;
  description: string;
  diagnosis: string;
  solution: string;
  score: number;
};

type ReportIssueProps = {
  Id: number;
  Purpose: string;
};

const initialForm: IssueForm = {
  issue: "",
  description: "",
  diagnosis: "",
  solution: "",
  score: 1,
};

const scores = [
  { label: "1 - Low", value: 1 },
  { label: "2 - Medium", value: 2 },
  { label: "3 - High", value: 3 },
];

const CarIssueForm = ({ Id, Purpose }: ReportIssueProps) => {
  const [formData, setFormData] = useState<IssueForm>(initialForm);
  const [carDetails, setCarDetails] = useState<CarDetails | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const loadForm = async () => {
      try {
        if (Purpose === "edit") {
          const response = await api.get(`/reported_issue/by_id/${Id}`);
          const issue = response.data;

          setFormData({
            ...initialForm,
            ...issue,
            issue: issue.issue ?? "",
            description: issue.description ?? "",
            diagnosis: issue.diagnosis ?? "",
            solution: issue.solution ?? "",
            score: Number(issue.score) || 1,
          });

          if (issue.car_details_id) {
            const carResponse = await api.get(
              `/car_details/this_car/${issue.car_details_id}`,
            );
            setCarDetails(carResponse.data);
          }
        } else {
          const response = await api.get(`/car_details/this_car/${Id}`);
          setCarDetails(response.data);
        }
      } catch {
        alert("Could not load issue or vehicle details.");
      }
    };

    loadForm();
  }, [Id, Purpose]);

  const updateField = (field: keyof IssueForm, value: string | number) => {
    setFormData((previous) => ({ ...previous, [field]: value }));
  };

  const handleSubmit = async () => {
    if (!carDetails?.id) {
      alert("Vehicle details are not available.");
      return;
    }

    const payload = {
      ...formData,
      car_details_id: carDetails.id,
      score: Number(formData.score) || 1,
    };

    setIsSubmitting(true);
    try {
      if (Purpose === "edit") {
        await api.patch(`/reported_issue/${Id}`, payload);
        alert("Issue updated successfully.");
      } else {
        await api.post("/reported_issue", payload);
        alert("Issue reported successfully.");
      }
    } catch {
      alert("Could not save the issue. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const vehicleName =
    [carDetails?.car?.brand_name, carDetails?.car?.model_name]
      .filter(Boolean)
      .join(" ") || "Vehicle";

  return (
    <ScrollView
      style={styles.subContainer}
      contentContainerStyle={styles.subContainerContent}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.card}>
        <View style={styles.header}>
          <Text style={styles.title}>
            {Purpose === "edit" ? "Edit Reported Issue" : "Report an Issue"}
          </Text>
          <Text style={styles.subtitle}>
            Describe the issue and record its diagnosis and solution.
          </Text>
        </View>

        <View style={styles.vehicleSummary}>
          <Text style={styles.summaryLabel}>VEHICLE</Text>
          <Text style={styles.vehicleName}>{vehicleName}</Text>
          <Text style={styles.registration}>
            {carDetails?.registration_number || "Vehicle details loading"}
          </Text>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Issue</Text>
          <TextInput
            style={styles.input}
            value={formData.issue}
            onChangeText={(value) => updateField("issue", value)}
            placeholder="Briefly describe the issue"
            placeholderTextColor="#94A3B8"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Description</Text>
          <TextInput
            style={[styles.input, styles.multilineInput]}
            value={formData.description}
            onChangeText={(value) => updateField("description", value)}
            placeholder="Add details about the problem"
            placeholderTextColor="#94A3B8"
            multiline
            textAlignVertical="top"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Diagnosis</Text>
          <TextInput
            style={[styles.input, styles.multilineInput]}
            value={formData.diagnosis}
            onChangeText={(value) => updateField("diagnosis", value)}
            placeholder="Enter the diagnosis"
            placeholderTextColor="#94A3B8"
            multiline
            textAlignVertical="top"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Solution</Text>
          <TextInput
            style={[styles.input, styles.multilineInput]}
            value={formData.solution}
            onChangeText={(value) => updateField("solution", value)}
            placeholder="Describe the recommended solution"
            placeholderTextColor="#94A3B8"
            multiline
            textAlignVertical="top"
          />
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Severity score</Text>
          <DropDownList
            title="Select severity"
            items={scores}
            selectedValue={formData.score}
            onSelectItem={(value) => updateField("score", Number(value))}
            style={styles.dropdown}
          />
        </View>

        <TouchableOpacity
          onPress={handleSubmit}
          style={[styles.submitButton, isSubmitting && styles.disabledButton]}
          activeOpacity={0.85}
          disabled={isSubmitting}
        >
          <Text style={styles.submitButtonText}>
            {isSubmitting
              ? "Saving..."
              : Purpose === "edit"
                ? "Update Issue"
                : "Submit Issue"}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flex: 1,
    minWidth: 300,
    width: screenWidth * 0.4,
  },
  subContainerContent: {
    flexGrow: 1,
    alignItems: "center",
    padding: 16,
  },
  card: {
    width: "100%",
    maxWidth: 640,
    padding: 20,
    backgroundColor: "#f8f9fa",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 16,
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
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: "#1F2937",
    fontSize: 14,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#DDE5EE",
    borderRadius: 10,
  },
  multilineInput: {
    minHeight: 92,
  },
  dropdown: {
    width: "100%",
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: "#1F2937",
    fontSize: 14,
    backgroundColor: "#F8FAFC",
    borderWidth: 1,
    borderColor: "#DDE5EE",
    borderRadius: 10,
  },
  submitButton: {
    alignSelf: "center",
    width: 200,
    minHeight: 40,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 2,
    backgroundColor: "#2B3856",
    borderRadius: 10,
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

export default CarIssueForm;
