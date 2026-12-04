import { Feather } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import api from "./api";
import DropDownList from "./dropDownList";
import { FormTextInput as TextInput } from "./formTextInput";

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
  const [focusedField, setFocusedField] = useState<"phone1" | "phone2" | null>(
    null,
  );
  const [userFormData, setUserFormData] = useState<DriverForm>({
    user_id: 0,
    phone1: "",
    phone2: "",
  });
  const [attachDriverModal, setAttachDriverModal] = useState<boolean>(false);
  const [image, setImage] = useState<string | null>(null);

  const router = useRouter();

  const normalizeUserId = (
    value: string | number | undefined | null,
  ): number | undefined => {
    if (value === undefined || value === null || value === "") return undefined;

    const numericValue = Number(value);

    if (!Number.isFinite(numericValue)) return undefined;

    return numericValue;
  };

  useEffect(() => {
    const getUsers = async () => {
      try {
        const response = await api.get(`/users/users/`);
        setUsers(response.data);
        setIsLoading(false);
      } catch (error) {
        console.error("Error fetching users:", error);
        setIsLoading(false);
      }
    };
    getUsers();
  }, []);

  useEffect(() => {
    const updateSelectedUser = () => {
      if (driver?.user && users.length > 0) {
        const matchedUser = users.find(
          (u: User) => Number(u.id) === Number(driver.user.id),
        );
        if (matchedUser) {
          setSelectedUser(matchedUser);
        }
      }
    };

    updateSelectedUser();
  }, [driver?.user, users]);

  useEffect(() => {
    const getDriver = async (id: number) => {
      try {
        const response = await api.get(`/driver/by_user/${id}`);
        setDriver(response.data);

        const selectedDriverUserId = normalizeUserId(response.data?.user_id);

        setUserFormData({
          user_id: selectedDriverUserId ?? 0,
          phone1: response.data?.phone1 ?? "",
          phone2: response.data?.phone2 ?? "",
        });
      } catch (error) {
        console.log(`failed to get driver data: ${error}`);
      }
    };
    if (Purpose === "edit" && Id > 0) {
      getDriver(Id);
    }
  }, [Id, Purpose]);

  const handleOnchange = (name: string, value: string | number) => {
    setUserFormData((prevData) => ({
      ...prevData,
      [name]: value,
    }));
  };

  const handleUserChange = (value: number | string) => {
    const normalizedUserId = normalizeUserId(value);

    if (!normalizedUserId) {
      setSelectedUser(undefined);
      setUserFormData((prev) => ({ ...prev, user_id: undefined }));
      return;
    }

    const thisUser = users.find(
      (user) => Number(user.id) === Number(normalizedUserId),
    );

    setSelectedUser(thisUser);
    setUserFormData((prev) => ({
      ...prev,
      user_id: thisUser?.id ? Number(thisUser.id) : normalizedUserId,
    }));
  };

  const userOptions = users.map((user) => ({
    label: String(user?.user_name ?? "Unnamed user"),
    value: Number(user?.id ?? 0),
  }));

  const handleSubmit = async () => {
    const selectedUserId =
      normalizeUserId(userFormData?.user_id) ??
      normalizeUserId(selectedUser?.id) ??
      normalizeUserId(driver?.user?.id) ??
      (users.length >= 1 ? Number(users[0].id) : undefined);

    if (!selectedUserId) {
      alert("Please select a user before submitting the form.");
      return;
    }

    const formData = new FormData();

    formData.append("user_id", String(selectedUserId ?? users[0]?.id ?? 0));
    formData.append("phone1", userFormData.phone1 ?? "");
    formData.append("phone2", userFormData.phone2 ?? "");

    if (image) {
      const filename = `driver_avatar_${Date.now()}.jpg`;

      if (Platform.OS === "web") {
        const response = await fetch(image);
        const blob = await response.blob();
        formData.append("image_file", blob, filename);
      } else {
        formData.append("image_file", {
          uri: image,
          name: filename,
          type: "image/jpeg",
        } as any);
      }
    }

    try {
      if (Purpose === "edit") {
        const response = await api.patch(
          `/driver/driver_with_avatar/${Id}/`,
          formData,
        );
        setUserFormData(response.data);
        router.push({
          pathname: "/editDriver/[id]",
          params: { id: String(selectedUserId) },
        });
        alert(`changed saved successfully`);
      } else {
        if (image) {
          const response = await api.post(
            "/driver/driver_with_avatar/",
            formData,
          );
          setUserFormData(response.data);
        } else {
          const response = await api.post("/driver/", formData);
          setUserFormData(response.data);
        }

        router.push({
          pathname: "/editDriver/[id]",
          params: { id: String(selectedUserId) },
        });
        alert(`Form submitted successfully`);
      }
    } catch (error) {
      alert(`failed to create a driver ${error}`);
    }
  };

  const pickImage = async () => {
    const persmissionResult =
      await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!persmissionResult.granted) {
      alert("Permission to Acces image files denied");
      return;
    }

    const feedback = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!feedback.canceled && feedback.assets?.length > 0) {
      setImage(feedback.assets[0].uri);
    }

    setAttachDriverModal(false);
    return;
  };

  const {
    subContainer,
    avatarContainer,
    fieldContainer,
    fieldText,
    textInput,
    formButton,
  } = styles;

  const getSelectedValue = () => {
    const value =
      normalizeUserId(userFormData?.user_id) ??
      normalizeUserId(selectedUser?.id) ??
      normalizeUserId(driver?.user?.id);

    return value ?? null;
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
      <TouchableOpacity onPress={() => pickImage()} style={avatarContainer}>
        {image ? (
          <Image
            source={{ uri: image }}
            style={styles.imageStyle}
            resizeMode="cover"
          />
        ) : (
          <Feather
            name="user"
            size={50}
            color="#fff"
            style={{ alignSelf: "center", marginTop: 20 }}
          />
        )}
      </TouchableOpacity>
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
          style={[
            textInput,
            focusedField === "phone1" && styles.textInputFocused,
          ]}
          value={userFormData.phone1?.toString() ?? ""}
          onChangeText={(text) => handleOnchange("phone1", text)}
          placeholder="phone number 1"
          onFocus={() => setFocusedField("phone1")}
          onBlur={() => setFocusedField(null)}
        />
      </View>
      <View style={fieldContainer}>
        <Text style={fieldText}>Phone 2</Text>
        <TextInput
          style={[
            textInput,
            focusedField === "phone2" && styles.textInputFocused,
          ]}
          value={userFormData.phone2?.toString() ?? ""}
          onChangeText={(text) => handleOnchange("phone2", text)}
          placeholder="phone number 2"
          onFocus={() => setFocusedField("phone2")}
          onBlur={() => setFocusedField(null)}
        />
      </View>

      <TouchableOpacity style={formButton} onPress={() => handleSubmit()}>
        <Text style={{ color: "white", fontSize: 15 }}>Submit</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    flexDirection: "column",
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "flex-start",
    position: "relative",
    rowGap: 2,
    width: "100%",
    maxWidth: 700,
    marginTop: 15,
    marginBottom: 25,
    paddingVertical: 10,
    paddingHorizontal: 10,
    backgroundColor: "white",
    borderRadius: 15,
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
  },

  imageStyle: {
    width: "100%",
    height: "100%",
    borderRadius: 60,
  },
  avatarContainer: {
    alignItems: "center",
    justifyContent: "center",
    width: 130,
    height: 120,
    backgroundColor: "#F1F5F9",
    borderRadius: "50%",
    marginVertical: 10,
  },
  avatar: {
    backgroundColor: "#E2E8F0",
    borderRadius: "50%",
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
    height: 36,
    color: "#3d474eff",
    fontSize: 13,
    backgroundColor: "#f8f9fa",
    borderColor: "#d3dbe0",
    paddingHorizontal: 8,
    outlineWidth: 0,
    outlineColor: "gray",
    outlineStyle: "solid",
    borderWidth: 1,
    borderRadius: 8,
  },

  textInputFocused: {
    borderColor: "#2B3856",
    borderWidth: 1,
    borderStyle: "solid",
    backgroundColor: "#ffffff",
  },

  formButton: {
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    color: "white",
    paddingVertical: 5,
    paddingHorizontal: 40,
    backgroundColor: "#4b5961",
    borderRadius: 8,
    marginTop: 5,
    marginBottom: 0,
  },

  modalOverlay: {
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#eceff5",
  },

  closeButtonContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "center",
    width: 300,
    height: 60,
  },
  closeButton: {
    alignItems: "center",
    justifyContent: "center",
    color: "white",
    width: "auto",
    height: 30,
    marginRight: 10,
    padding: 10,
    backgroundColor: "#007FFF",
    borderRadius: 10,
  },
});

export default Driverform;
