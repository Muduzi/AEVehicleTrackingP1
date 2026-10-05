import { useState } from "react";
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import api from "./api";
import {
    FormTextInput as TextInput,
    formButtonStyle,
    formLabelStyle,
} from "./formTextInput";

type UserType = {
  user_name?: string;
  email?: string;
  is_active?: boolean;
  password?: string;
};

const CreateUserForm = () => {
  const emptyFormData: UserType = {
    user_name: "",
    email: "",
    is_active: true,
    password: "",
  };

  const [formData, setFormData] = useState<UserType>(emptyFormData);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleOnchange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (isSubmitting) {
      return;
    }

    const data = {
      user_name: formData.user_name,
      email: formData.email,
      is_active: true,
      password: formData.password,
    };
    try {
      setIsSubmitting(true);
      const response = await api.post("/users/", data);
      setFormData({ ...emptyFormData });
      setIsSubmitting(false);
      alert(`${response?.data?.user?.user_name} created successfully`);
    } catch (error) {
      alert(`Failed to create user: ${error}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const { formContainer, textInput, fieldText, formButton, formButtonText } =
    styles;
  return (
    <View style={formContainer}>
      <Text style={fieldText}>UserName</Text>
      <TextInput
        style={textInput}
        value={formData.user_name}
        onChangeText={(text) => handleOnchange("user_name", text)}
        placeholder="username"
      />
      <Text style={fieldText}>Email</Text>
      <TextInput
        style={textInput}
        value={formData.email}
        onChangeText={(text) => handleOnchange("email", text)}
        placeholder="email"
        keyboardType="email-address"
      />
      <Text style={fieldText}>Password</Text>
      <TextInput
        style={textInput}
        value={formData.password}
        onChangeText={(text) => handleOnchange("password", text)}
        placeholder="password"
      />
      <TouchableOpacity
        onPress={handleSubmit}
        style={[formButton, isSubmitting && styles.formButtonDisabled]}
        disabled={isSubmitting}
        accessibilityRole="button"
        accessibilityState={{ disabled: isSubmitting, busy: isSubmitting }}
      >
        {isSubmitting ? (
          <ActivityIndicator size="small" color="white" />
        ) : (
          <Text style={formButtonText}>Submit</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  formContainer: {
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "space-around",
    alignSelf: "center",
    position: "relative",
    rowGap: 5,
    width: "100%",
    maxWidth: 450,
    minHeight: 360,
    padding: 10,
    borderRadius: 10,
    backgroundColor: "#f8f9fa",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  sectionContainer: {
    flexDirection: "column",
    justifyContent: "space-evenly",
    rowGap: 10,
    columnGap: 2,
    width: "100%",
    minHeight: 200,
    maxHeight: 500,
  },

  fieldText: {
    width: "100%",
    height: 20,
    marginTop: 10,
    ...formLabelStyle,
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
    borderWidth: 1,
    borderRadius: 8,
  },

  formButton: {
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
    color: "white",
    paddingVertical: 7,
    paddingHorizontal: 30,
    opacity: 0.9,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 10,
    ...formButtonStyle,
  },

  formButtonText: {
    color: "white",
    fontSize: 14,
  },

  formButtonDisabled: {
    opacity: 0.6,
  },
});
export default CreateUserForm;
