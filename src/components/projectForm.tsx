import DateTimePicker from "@react-native-community/datetimepicker";
import { Picker } from "@react-native-picker/picker";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Platform,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import api from "./api";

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
  status: boolean;
  start?: string;
  end?: string;
  leader: ProjectLeader;
  sub_project: [SubProject];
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

const AddOrEditProjectForm = ({ ID, Purpose }: ProjectFormProps) => {
  const [project, setProject] = useState<Project>({
    name: "",
    description: "",
    leader_id: 0,
    status: true,
    start: "",
    end: "",
    leader: {
      user_name: "",
      email: "",
      is_active: false,
      id: 0,
      created_at: "",
    },
    sub_project: [
      {
        name: "",
        description: "",
        leader_id: 0,
        status: false,
        start: "",
        end: "",
        parent_id: 0,
        leader: {
          user_name: "",
          email: "",
          is_active: false,
          id: 0,
          created_at: "",
        },
        id: 0,
        created_at: "",
        updated_at: "",
      },
    ],
    id: 0,
    created_at: "",
    updated_at: "",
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
  const [date, setDate] = useState(new Date());

  const router = useRouter();

  const toggleStatus = (value: boolean) => {
    setIsEnabled(value);
    setProjectForm((prev) => ({ ...prev, status: value }));
    setProject((prev) => ({ ...prev, status: value }));
  };

  const handleOnChange = (text: string, fieldName: string) => {
    if (fieldName === "leader") {
      console.log(
        "leader_id::::::::::::::::::::::::::::::::::::::::::",
        users.find((user) => user.id === Number(text))?.id,
      );
      setProjectForm((prev) => ({
        ...prev,
        leader_id: users.find((user) => user.id === Number(text))?.id || 0,
      }));
      setProject((prev) => ({
        ...prev,
        leader: users.find((user) => user.id === Number(text)) || {},
      }));
    } else {
      setProjectForm((prev) => ({ ...prev, [fieldName]: text }));
      setProject((prev) => ({ ...prev, [fieldName]: text }));
    }
  };

  const handleDateOnchange = (field: any, selectedDate?: Date) => {
    const currentDate = selectedDate || date;
    setDate(currentDate);
    setProject((prev) => ({
      ...prev,
      [field]: currentDate.toISOString().split("T")[0],
    }));
    setProjectForm((prev) => ({
      ...prev,
      [field]: currentDate.toISOString().split("T")[0],
    }));
  };

  const handleSubmit = async () => {
    const data = {
      ...projectForm,
      leader_id: projectForm?.leader_id ? projectForm?.leader_id : NaN,
    };
    if (ID == 0) {
      try {
        const response = await api.post(`/project/`, data);
        setProject(response.data);
        router.push("/(tabs)/(projects)/projects");
      } catch (error) {
        console.log(`failed to add project: ${error}`);
      }
    } else if (ID > 0) {
      try {
        const response = await api.patch(`/project/${project?.id}`, data);

        setProject(response.data);
      } catch (error) {
        console.log(`failed to add project: ${error}`);
      }
    }

    console.log("proejct request body:::::::::::::::::", { ...data });
  };

  const getUsers = async () => {
    try {
      const response = await api.get("/users/users");
      setUsers(response.data);
    } catch (error) {
      console.log(`failed to fetch users: ${error}`);
    }
  };

  useEffect(() => {
    getUsers();
  }, []);

  const userOptions = users.map((user) => ({
    label: user.user_name || "",
    value: user.id || 0,
  }));

  const getProject = async () => {
    try {
      const response = await api.get(`/project/${ID}`);
      setProject(response.data);
    } catch (error) {
      console.log(`failed to fetch project: ${error}`);
    }
  };

  useEffect(() => {
    if (ID > 1) {
      getProject();
    }
  }, [ID]);

  const {
    subContainer,
    sectionContainer,
    timeFieldContainer,
    fieldContainer,
    fieldText,
    titleText,
    textInput,
    formButton,
  } = styles;
  return (
    <View style={subContainer}>
      <View style={fieldContainer}>
        <Text style={fieldText}>Project Name</Text>
        <TextInput
          style={textInput}
          value={projectForm?.name}
          onChangeText={(text) => handleOnChange(text, "name")}
          placeholder="name of the project"
        />
      </View>
      <View style={fieldContainer}>
        <Text style={fieldText}>Project Manager</Text>
        <Picker
          style={[textInput, { width: "auto" }]}
          selectedValue={"projectForm?.leader_id"}
          onValueChange={(value) => {
            handleOnChange(value.toString(), "leader");
            console.log(
              "selected manager id:::::::::::::::::::::::::::::::",
              value,
            );
          }}
        >
          <Picker.Item label="None" value={0} />
          {userOptions.map((option) => (
            <Picker.Item
              key={option.value}
              label={option.label}
              value={option.value}
            />
          ))}
        </Picker>
      </View>
      <View style={[fieldContainer, { height: 150 }]}>
        <Text style={fieldText}>Description</Text>
        <TextInput
          multiline={true}
          style={[
            textInput,
            {
              height: 100,
            },
          ]}
          value={project?.description}
          onChangeText={(text) => handleOnChange(text, "description")}
          placeholder="name of the project"
        />
      </View>
      <View style={fieldContainer}>
        <Text style={fieldText}>Status</Text>
        <Switch
          style={[
            textInput,
            {
              justifyContent: "center",
              padding: 0,
            },
          ]}
          trackColor={{ false: "#E4E6EB", true: "#E4E6EB" }}
          thumbColor={isEnabled ? "#121169" : "#2B3856"}
          ios_backgroundColor="#3e3e3e"
          onValueChange={toggleStatus}
          value={isEnabled}
        />
      </View>
      <View style={timeFieldContainer}>
        <View style={[fieldContainer, { width: "48%" }]}>
          <Text style={fieldText}>Start Date</Text>
          {Platform.OS === "web" ? (
            <input
              style={textInput}
              type="date"
              value={project.start?.split("T")[0] || ""}
              onChange={(e) =>
                handleDateOnchange("start", new Date(e.target.value))
              }
            />
          ) : (
            <DateTimePicker
              style={textInput}
              value={new Date(project.start || new Date()) as any}
              mode="date"
              is24Hour={true}
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={(event, selectedDate) =>
                handleDateOnchange("start", selectedDate)
              }
            />
          )}
        </View>
        <View style={[fieldContainer, { width: "48%" }]}>
          <Text style={fieldText}>End Date</Text>
          {Platform.OS === "web" ? (
            <input
              style={textInput}
              type="date"
              value={project.end?.split("T")[0] || ""}
              onChange={(e) =>
                handleDateOnchange("end", new Date(e.target.value))
              }
            />
          ) : (
            <DateTimePicker
              style={textInput}
              value={new Date(project?.end?.split("(")[0] || new Date()) as any}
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

      <TouchableOpacity style={formButton} onPress={() => handleSubmit()}>
        <Text style={{ color: "white", fontSize: 15 }}>Submit</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flexGrow: 0.5,
    flexDirection: "column",
    alignSelf: "center",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    position: "relative",
    rowGap: 10,
    width: 500,
    marginTop: 15,
    marginBottom: 25,
    padding: 10,
    borderRadius: 10,
    backgroundColor: "white",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  sectionContainer: {
    flex: 0.5,
    flexDirection: "column",
    justifyContent: "space-evenly",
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

  timeFieldContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    alignItems: "baseline",
    justifyContent: "space-between",
    width: "100%",
    height: "auto",
    backgroundColor: "transparent",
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
    color: "#2B3856",
    fontFamily: "Poppins_400Regular",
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

export default AddOrEditProjectForm;
