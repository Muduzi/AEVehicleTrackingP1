// ...existing code...
import DateTimePicker from "@react-native-community/datetimepicker";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    Dimensions,
    Platform,
    StyleSheet,
    Switch,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import api from "./api";
import DropDownList from "./dropDownList";
import { FormTextInput as TextInput } from "./formTextInput";

const screen = Dimensions.get("screen");
const screenWidth = screen.width;
const screenHeight = screen.height;

interface ProjectFormProps {
  ID: number;
  Purpose: string;
}

type User = {
  user_name?: string;
  email?: string;
  is_active?: boolean;
  id?: number;
  created_at?: string;
};

type ProjectForm = {
  name?: string;
  description?: string;
  leader_id?: number;
  status: boolean;
  start?: string;
  end?: string;
};

type ProjectLeader = {
  user_name?: string;
  email?: string;
  is_active?: boolean;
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
  leader?: ProjectLeader;
  sub_project?: SubProject[];
  id?: number;
  created_at?: string;
  updated_at?: string;
};

type SubProject = {
  name?: string;
  description?: string;
  leader_id?: number;
  status?: boolean;
  start?: string;
  end?: string;
  parent_id?: number;
  leader?: ProjectLeader;
  id?: number;
  created_at?: string;
  updated_at?: string;
};

const AddOrEditProjectForm = ({ ID }: ProjectFormProps) => {
  const router = useRouter();

  const [project, setProject] = useState<Project>({
    status: false,
    sub_project: [],
  });

  const [projectForm, setProjectForm] = useState<ProjectForm>({
    name: "",
    description: "",
    leader_id: 0,
    status: false,
    start: "",
    end: "",
  });

  const [users, setUsers] = useState<User[]>([]);
  const [isEnabled, setIsEnabled] = useState(projectForm.status);
  const [activeField, setActiveField] = useState<string | null>(null);

  const getInputStyle = (fieldName: string) => [
    styles.textInput,
    activeField === fieldName ? styles.textInputFocused : undefined,
  ];

  const toggleStatus = (value: boolean) => {
    setIsEnabled(value);
    setProjectForm((prev) => ({ ...prev, status: value }));
    setProject((prev) => ({ ...(prev ?? {}), status: value }));
  };

  const handleOnChange = (text: string, fieldName: string) => {
    setProjectForm((prev) => ({
      ...prev,
      [fieldName]: fieldName === "leader_id" ? Number(text) : text,
    }));

    setProject((prev) => ({
      ...(prev ?? {}),
      [fieldName]: fieldName === "leader_id" ? Number(text) : text,
    }));
  };

  const handleLeaderChange = (value: number | string) => {
    const selectedUser =
      users.find((user) => Number(user.id) === Number(value)) ?? undefined;

    setProjectForm((prev) => ({
      ...prev,
      leader_id: selectedUser?.id ?? Number(value) ?? 0,
    }));

    setProject((prev) => ({
      ...(prev ?? {}),
      leader: selectedUser,
      leader_id: selectedUser?.id ?? Number(value) ?? 0,
    }));
  };

  const handleDateOnchange = (field: "start" | "end", selectedDate?: Date) => {
    const formatted = (selectedDate ?? new Date()).toISOString().split("T")[0];

    setProjectForm((prev) => ({
      ...prev,
      [field]: formatted,
    }));

    setProject((prev) => ({
      ...(prev ?? {}),
      [field]: formatted,
    }));
  };

  const handleSubmit = async () => {
    const data = {
      ...projectForm,
      leader_id: projectForm?.leader_id ?? 0,
    };

    if (users.length === 1) {
      data.leader_id = users[0].id || 0;
    }

    if (!data.leader_id || data.leader_id === 0) {
      alert("Please select a project leader.");
      return;
    }

    if (ID === 0) {
      try {
        const response = await api.post("/project/", data);
        setProject(response.data);
        router.push("/(tabs)/(projects)/projects");
      } catch (error) {
        alert(`failed to add project: ${error}`);
      }
    } else if (ID > 0) {
      try {
        const response = await api.patch(`/project/${project?.id}`, data);
        setProject(response.data);
      } catch (error) {
        alert(`failed to edit project: ${error}`);
      }
    }
  };

  const getUsers = async () => {
    try {
      const response = await api.get("/users/users");
      setUsers(response.data);
    } catch (error) {
      alert(`failed to fetch users: ${error}`);
    }
  };

  useEffect(() => {
    getUsers();
  }, []);

  const userOptions = users.map((user) => ({
    label: user.user_name || "",
    value: user.id || 0,
  }));

  const getProject = async (projectId: number) => {
    try {
      const response = await api.get(`/project/this_project/${projectId}`);
      setProject(response.data);
      setProjectForm({
        name: response.data.name || "",
        description: response.data.description || "",
        leader_id: response.data.leader_id || 0,
        status: response.data.status ?? false,
        start: response.data.start || "",
        end: response.data.end || "",
      });
      setIsEnabled(response.data.status ?? false);
    } catch (error) {
      alert(`failed to fetch project: ${error}`);
    }
  };

  useEffect(() => {
    if (ID) {
      getProject(ID);
    }
  }, [ID]);

  return (
    <View style={styles.pageWrap}>
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <Text style={styles.cardTitle}>
            {ID > 0 ? "Edit Project" : "New Project"}
          </Text>
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.fieldText}>Project Name</Text>
          <TextInput
            style={getInputStyle("name")}
            value={projectForm.name}
            onChangeText={(text) => handleOnChange(text, "name")}
            placeholder="Project name"
            onFocus={() => setActiveField("name")}
            onBlur={() => setActiveField(null)}
          />
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.fieldText}>Project Manager</Text>
          <DropDownList
            title="Select manager"
            items={userOptions}
            selectedValue={projectForm.leader_id ?? 0}
            onSelectItem={handleLeaderChange}
            style={[
              styles.textInput,
              { width: "100%", minHeight: 42, zIndex: 20 },
            ]}
          />
        </View>

        <View style={[styles.fieldContainer, styles.textAreaWrapper]}>
          <Text style={styles.fieldText}>Description</Text>
          <TextInput
            multiline
            style={[
              styles.textInput,
              styles.textArea,
              activeField === "description"
                ? styles.textInputFocused
                : undefined,
            ]}
            value={projectForm.description}
            onChangeText={(text) => handleOnChange(text, "description")}
            placeholder="Project description"
            onFocus={() => setActiveField("description")}
            onBlur={() => setActiveField(null)}
          />
        </View>

        <View style={styles.fieldContainer}>
          <Text style={styles.fieldText}>Status</Text>
          <View style={styles.switchBox}>
            <Text style={styles.switchLabel}>
              {isEnabled ? "Active" : "Inactive"}
            </Text>
            <Switch
              trackColor={{ false: "#CBD5E1", true: "#DDE7FF" }}
              thumbColor={isEnabled ? "#2B3856" : "#F8FAFC"}
              ios_backgroundColor="#CBD5E1"
              onValueChange={toggleStatus}
              value={isEnabled}
            />
          </View>
        </View>

        <View style={styles.dateRow}>
          <View style={[styles.fieldContainer, styles.dateField]}>
            <Text style={styles.fieldText}>Start Date</Text>
            {Platform.OS === "web" ? (
              <input
                style={{
                  ...styles.textInput,
                  ...(activeField === "start" ? styles.textInputFocused : {}),
                }}
                type="date"
                value={projectForm.start || ""}
                onChange={(e) =>
                  handleDateOnchange("start", new Date(e.target.value))
                }
                onFocus={() => setActiveField("start")}
                onBlur={() => setActiveField(null)}
              />
            ) : (
              <DateTimePicker
                value={new Date(projectForm.start || new Date()) as any}
                mode="date"
                is24Hour={true}
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={(event, selectedDate) =>
                  handleDateOnchange("start", selectedDate)
                }
              />
            )}
          </View>
          <View style={[styles.fieldContainer, styles.dateField]}>
            <Text style={styles.fieldText}>End Date</Text>
            {Platform.OS === "web" ? (
              <input
                style={{
                  ...styles.textInput,
                  ...(activeField === "end" ? styles.textInputFocused : {}),
                }}
                type="date"
                value={projectForm.end || ""}
                onChange={(e) =>
                  handleDateOnchange("end", new Date(e.target.value))
                }
                onFocus={() => setActiveField("end")}
                onBlur={() => setActiveField(null)}
              />
            ) : (
              <DateTimePicker
                style={styles.textInput}
                value={new Date(projectForm.end || new Date()) as any}
                mode="date"
                is24Hour={true}
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={(event, selectedDate) =>
                  handleDateOnchange("end", selectedDate)
                }
              />
            )}
          </View>
        </View>

        <View style={styles.buttonRow}>
          <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
            <Text style={styles.submitButtonText}>
              {ID > 0 ? "Update" : "Submit"}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  pageWrap: {
    flex: 1,
    width: screenWidth * 0.9,
    height: screenHeight * 0.9,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    // backgroundColor: "#EEF3F8",
  },

  card: {
    alignSelf: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    padding: 16,
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 2,
  },

  cardHeader: {
    width: "100%",
    paddingBottom: 10,
    marginBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#EEF2F7",
  },

  cardTitle: {
    color: "#2B3856",
    fontSize: 18,
    fontWeight: "700",
  },

  fieldContainer: {
    width: "100%",
    marginBottom: 14,
  },

  fieldText: {
    color: "#2B3856",
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 8,
  },

  textInput: {
    width: "100%",
    minHeight: 36,
    color: "#35464f",
    fontSize: 13,
    paddingHorizontal: 8,
    backgroundColor: "#f8f9fa",
    borderColor: "#d3dbe0",
    borderWidth: 1,
    borderRadius: 8,
  },

  textInputFocused: {
    borderColor: "#2B3856",
    backgroundColor: "#FFFFFF",
  },

  textAreaWrapper: {
    minHeight: 150,
  },

  textArea: {
    minHeight: 110,
    textAlignVertical: "top",
    paddingTop: 12,
    backgroundColor: "white",
  },

  switchBox: {
    width: "100%",
    minHeight: 42,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },

  switchLabel: {
    color: "#475569",
    fontSize: 13,
    fontWeight: "600",
  },

  dateRow: {
    width: "100%",
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
    flexWrap: "wrap",
  },

  dateField: {
    flex: 1,
    minWidth: 220,
  },

  datePickerWrap: {
    width: "100%",
    backgroundColor: "white",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
    overflow: "hidden",
  },

  buttonRow: {
    width: "100%",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
  },

  submitButton: {
    minWidth: 150,
    paddingVertical: 8,
    paddingHorizontal: 15,
    backgroundColor: "#4b5961",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },

  submitButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
});

export default AddOrEditProjectForm;
