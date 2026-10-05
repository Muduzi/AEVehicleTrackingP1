import { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useAuth } from "../context/authcontext";
import api from "./api";
import { FormTextInput as TextInput } from "./formTextInput";

type SignUpForm = {
  user_name?: string;
  email?: string;
  is_active?: boolean;
  password1?: string;
  password2?: string;
};

type Password = {
  password?: string;
};

const SignUpForm = () => {
  const [formData, setFormData] = useState<SignUpForm>({
    user_name: "",
    email: "",
    password1: "",
    password2: "",
  });
  const { login } = useAuth();

  const handleOnchange = (name: string, value: string) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async () => {
    if (formData.password1 !== formData.password2) {
      return alert("password 1 & 2 do not match");
    }
    const data = {
      user_name: formData.user_name,
      email: formData.email,
      password: formData.password2,
    };
    try {
      const response = await api.post("/users/", data);
      await login(formData);
    } catch (error) {
      alert(`failed to create userr`);
    }
  };

  const {
    formContainer,
    sectionContainer,
    textInput,
    fieldText,
    formButton,
    formButtonText,
  } = styles;
  return (
    <View style={formContainer}>
      <View style={sectionContainer}>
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
      </View>
      <View style={sectionContainer}>
        <Text style={fieldText}>Password</Text>
        <TextInput
          style={textInput}
          value={formData.password1}
          onChangeText={(text) => handleOnchange("password1", text)}
          placeholder="password"
        />
        <Text style={fieldText}>Repeat Password</Text>
        <TextInput
          style={textInput}
          value={formData.password2}
          onChangeText={(text) => handleOnchange("password2", text)}
          placeholder="repeat password"
        />
      </View>
      <TouchableOpacity onPress={handleSubmit} style={formButton}>
        <Text style={formButtonText}>SignUp</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  formContainer: {
    flex: 1,
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "space-around",
    position: "relative",
    rowGap: 10,
    width: "100%",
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

  formCotainer: {
    flex: 1,
    flexDirection: "column",
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "flex-start",
    position: "relative",
    rowGap: 15,
    width: "100%",
    maxWidth: 450,
    marginBottom: 25,
    backgroundColor: "transparent",
  },

  fieldText: {
    color: "#060c1aff",
    fontSize: 15,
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
    backgroundColor: "#2B3856",
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: 10,
  },

  formButtonText: {
    color: "white",
    fontSize: 14,
  },
});
export default SignUpForm;
