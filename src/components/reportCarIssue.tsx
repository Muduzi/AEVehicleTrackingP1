import api from "@/src/components/api";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import DropDownList from "./dropDownList";

interface ReporteIssueProps {
  ID: number;
  Purpose: string;
}

type Issue = {
  car_details_id?: number;
  issue?: string;
  description?: string;
  diagnosis?: string;
  solution?: string;
  score?: number;
  car_details?: {
    year_of_purchase: string;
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
    car_id?: number;
    car: {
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
  service?: {
    provider_id?: number;
    car_details_id?: number;
    mileage_unit?: string;
    mileage_on_delivery?: number;
    mileage_on_pickup?: number;
    total_cost?: number;
    start_date?: string;
    finish_date?: string;
    id?: number;
    created_at?: string;
  };
  id?: number;
  created_at?: string;
};
const ReportIssueScreen = ({ ID, Purpose }: ReporteIssueProps) => {
  console.log(`-------------------------${ID}`);
  const [issue, setIssue] = useState<Issue>({});

  const scores = [
    { label: 1, value: 1 },
    { label: 2, value: 2 },
    { label: 3, value: 3 },
  ];

  const router = useRouter();

  const getCarIssue = async (carId: number) => {
    try {
      const response = await api.get(`/reported_issue/by_id/${carId}`);
      console.log("Issue submitted successfully:", response.data.id);
      setIssue(response.data);
    } catch (error) {
      console.log("Error fetching car issue:", error);
    }
  };

  useEffect(() => {
    if (Purpose === "edit") {
      getCarIssue(ID);
    }
  }, [ID]);

  const handleOnchange = (text: string, field: string) => {
    setIssue({ ...issue, [field]: text });
  };

  const handleAssignedScore = (value: any) => {
    setIssue((prev) => ({ ...prev, score: value }));
  };
  const handleSubmit = async () => {
    try {
      if (Purpose === "create") {
        const response = await api.patch(`reported_issue/${ID}`, {
          car_details_id: issue.car_details?.id,
          issue: issue.issue,
          description: issue.description,
          diagnosis: issue.diagnosis,
          solution: issue.solution,
          score: issue.score,
          service_id: issue.service,
        });
        console.log("Issue submitted successfully:", response.data.id);
        setIssue(response.data);
      } else if (Purpose === "edit") {
        const response = await api.post("/reported_issue", issue);
        console.log("Issue submitted successfully:", response.data.id);
        setIssue(response.data);
      }
    } catch (error) {
      console.log("Error submitting issue:", error);
    }
  };

  const {
    sectionContainer,
    largeSectionContainer,
    fieldContainer,
    lastFieldContainer: lastFiledContainer,
    largeFieldContainer,
    textInput,
    fieldText,
    formButton,
  } = styles;

  return (
    <ScrollView contentContainerStyle={styles.subContainer}>
      <View style={sectionContainer}>
        <View style={fieldContainer}>
          <Text style={fieldText}>Issue</Text>
          <TextInput
            style={textInput}
            value={issue.issue}
            onChangeText={(text) => handleOnchange(text, "issue")}
            placeholder="car's problem"
          />
        </View>
        <View style={[fieldContainer, largeFieldContainer]}>
          <Text style={fieldText}>Description</Text>
          <TextInput
            style={textInput}
            value={issue.description}
            multiline={true}
            numberOfLines={5}
            onChangeText={(text) => handleOnchange(text, "description")}
            placeholder="problem dscription"
          />
        </View>
      </View>
      <View style={[sectionContainer, largeSectionContainer]}>
        <View style={[fieldContainer, largeFieldContainer]}>
          <Text style={fieldText}>Diagnosis</Text>
          <TextInput
            style={textInput}
            value={issue.diagnosis}
            multiline={true}
            numberOfLines={5}
            onChangeText={(text) => handleOnchange(text, "diagnosis")}
            placeholder="problem diagnosis"
          />
        </View>
        <View style={[fieldContainer, largeFieldContainer]}>
          <Text style={fieldText}>Solution</Text>
          <TextInput
            style={textInput}
            value={issue.solution}
            multiline={true}
            numberOfLines={5}
            onChangeText={(text) => handleOnchange(text, "solution")}
            placeholder="solution"
          />
        </View>
      </View>
      <View style={[fieldContainer, lastFiledContainer]}>
        <Text style={fieldText}>Score</Text>
        <DropDownList
          title="problem Score"
          items={scores}
          selectedValue={issue.score}
          onSelectItem={handleAssignedScore}
          style={[
            textInput,
            { minWidth: 60, maxWidth: "auto", minHeight: 30, zIndex: 20 },
          ]}
        />
      </View>
      <TouchableOpacity onPress={() => handleSubmit()} style={formButton}>
        <Text style={{ color: "white" }}>
          {Purpose === "edit" ? "Update" : "Add Car"}
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flexGrow: 1,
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
    flex: 1,
    flexDirection: "column",
    justifyContent: "space-between",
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

  largeSectionContainer: {
    flex: 1.3,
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

  largeFieldContainer: {
    height: 130,
  },

  lastFieldContainer: {
    paddingVertical: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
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
    textAlign: "left",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    width: "100%",
    minHeight: 30,
    maxHeight: "auto",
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

export default ReportIssueScreen;
