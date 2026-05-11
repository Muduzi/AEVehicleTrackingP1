import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
    Alert,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from "react-native";
import api from "./api";
import DropDownList from "./dropDownList";

type Driver = {
  user_id?: number;
  phone1?: string;
  phone2?: string;
  id?: number;
  user: {
    user_name?: string;
    email?: string;
    is_active?: boolean;
    id?: number;
    created_at?: string;
  };
  licence_duration?: number;
  days_used?: number;
  days_remaining?: number;
  start_date?: string;
  expiry_date?: string;
  car_details_id: 0;
  car_registration_number?: string;
  created_at?: string;
};

type DriverForm = {
  user_id?: number;
  phone1?: string;
  phone2?: string;
};

type User = {
  user_name?: string;
  email?: string;
  is_active?: boolean;
  id?: number;
  created_at?: string;
};

const Driverform = ({ Id, Purpose }: { Id: number; Purpose: string }) => {
  const [users, setUsers] = useState<User[]>([]);
  const [driver, setDriver] = useState<Driver>();
  const [selectedUser, setSelectedUser] = useState<User>();
  const [isLoading, setIsLoading] = useState(true);
  const [userFormData, setUserFormData] = useState<DriverForm>({
    user_id: 0,
    phone1: "",
    phone2: "",
  });

  const router = useRouter();

  const getUsers = async () => {
    try {
      const response = await api.get(`/users/users/`);
      setUsers(response.data);
      // If we have driver data, set the selected user now that users are loaded
      if (driver?.user) {
        const matchedUser = response.data.find(
          (u: User) => u.id === driver?.user?.id,
        );
        if (matchedUser) {
          setSelectedUser(matchedUser);
        }
      }
      setIsLoading(false);
    } catch (error) {
      console.error("Error fetching users:", error);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    getUsers();
  }, []);

  const getDriver = async () => {
    try {
      const response = await api.get(`/driver/by_user/${Id}`);
      setDriver(response.data);
      setUserFormData({
        user_id: response.data?.user_id,
        phone1: response.data?.phone1,
        phone2: response.data?.phone2,
      });
      // Only set selected user after users are loaded
      if (response.data?.user && users.length > 0) {
        setSelectedUser(response.data.user);
      }
    } catch (error) {
      console.log(`failed to get driver data: ${error}`);
    }
  };

  useEffect(() => {
    if (Purpose === "edit" && Id > 0) {
      getDriver();
    }
  }, [Id, Purpose]);

  const handleOnchange = (name: string, value: string | number) => {
    setUserFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleUserChange = (value: number) => {
    const thisUser = users.find((user) => user.id == value || null);
    setSelectedUser(thisUser);
  };

  const userOptions = users.map((user) => ({
    label: user?.user_name,
    value: user?.id,
  }));

  console.log(`user: ${userOptions}`);
  const handleSubmit = async () => {
    const data = {
      ...userFormData,
      user_id: selectedUser?.id,
    };
    console.log(`::::::::::::::::::::::::::::::::::${JSON.stringify(data)}`);
    try {
      if (Purpose === "edit") {
        const response = await api.patch(`/driver/${Id}/`, data);
        setUserFormData(response.data);
        router.push({
          pathname: "/editDriver/[id]",
          params: { id: 0 },
        });
      } else {
        const response = await api.post("/driver/", data);
        setUserFormData(response.data);
        router.push({
          pathname: "/addDriver/[id]",
          params: { id: 0 },
        });
        console.log("Form submitted successfully:", response.data);
      }
    } catch (error) {
      console.error("Error submitting form:", error);
      Alert.alert(`failed to create a driver ${error}`);
    }
  };

  const {
    subContainer,
    sectionContainer,
    fieldContainer,
    fieldText,
    textInput,
    formButton,
  } = styles;

  // Determine the selected value for the dropdown
  const getSelectedValue = () => {
    if (selectedUser?.id) {
      return selectedUser.id;
    }
    if (driver?.user?.id) {
      return driver.user.id;
    }
    return null;
  };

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
          <Text style={fieldText}>Select a candidate</Text>
          <DropDownList
            title=""
            selectedValue={getSelectedValue()}
            items={userOptions}
            onSelectItem={handleUserChange}
            style={[textInput, { width: "auto", minHeight: 30, zIndex: 10 }]}
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Phone 1</Text>
          <TextInput
            style={textInput}
            value={userFormData.phone1?.toString()}
            onChangeText={(text) => handleOnchange("phone1", text)}
            placeholder="phone number 1"
          />
        </View>
        <View style={fieldContainer}>
          <Text style={fieldText}>Phone 2</Text>
          <TextInput
            style={textInput}
            value={userFormData.phone2?.toString()}
            onChangeText={(text) => handleOnchange("phone2", text)}
            placeholder="phone number 2"
          />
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
    flex: 1,
    flexDirection: "column",
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "flex-start",
    position: "relative",
    rowGap: 15,
    width: 450,
    marginTop: 15,
    marginBottom: 25,
    paddingVertical: 10,
    paddingHorizontal: 0,
    backgroundColor: "transparent",
  },

  sectionContainer: {
    flex: 0.7,
    flexDirection: "column",
    justifyContent: "space-evenly",
    rowGap: 1,
    columnGap: 2,
    width: "95%",
    height: 150,
    paddingHorizontal: 5,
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
    height: 80,
    padding: 5,
    borderRadius: 10,
    backgroundColor: "white",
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
export default Driverform;
