import { useState } from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { useAuth } from "../context/authcontext";
import { FormTextInput as TextInput } from "./formTextInput";

const LoginForm = () => {
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<
    "username" | "password" | null
  >(null);
  const { login } = useAuth();

  const handleSubmit = async () => {
    try {
      console.log("Logging in with username:", formData.username);
      await login(formData);
    } catch (error) {
      console.error("Login failed:", error);
      alert(`Login failed::.:.::${error}`);
    }
  };

  const handleOnchange = (name: string, value: string) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleShowPassword = () => {
    setShowPassword(!showPassword);
  };

  const { formContainer, textInput, fieldText, formButton, formButtonText } =
    styles;

  return (
    <View style={formContainer}>
      <Text style={fieldText}>username</Text>
      <TextInput
        style={[textInput, focusedField === "username" && styles.inputFocused]}
        value={formData.username}
        onChangeText={(text) => handleOnchange("username", text)}
        placeholder="enter userName"
        onFocus={() => setFocusedField("username")}
        onBlur={() => setFocusedField(null)}
      />
      <Text style={fieldText}>
        {/* <progress ></progress> */}
        password
      </Text>
      <TextInput
        style={[textInput, focusedField === "password" && styles.inputFocused]}
        value={formData.password}
        onChangeText={(text) => handleOnchange("password", text)}
        placeholder="enter password"
        secureTextEntry={!showPassword}
        textContentType="password"
        contextMenuHidden={true}
        autoComplete="off"
        onFocus={() => setFocusedField("password")}
        onBlur={() => setFocusedField(null)}
      />
      <TouchableOpacity onPress={handleSubmit} style={formButton}>
        <Text style={formButtonText}>Login</Text>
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
    rowGap: 20,
    width: "100%",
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
    padding: 12,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 10,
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

  passwordContainer: {
    flexDirection: "row",
    alignItems: "center",
    columnGap: 15,
    width: "100%",
    height: 35,
    backgroundColor: "#f8f9fa",
    borderRadius: 10,
  },

  passwordInput: {
    width: "90%",
    height: 35,
    color: "#36454F",
    fontSize: 14,
    // fontFamily: "Times New Roman",
    backgroundColor: "transparent",
    borderColor: "transparent",
    borderWidth: 0,
    borderRadius: 15,
  },

  inputFocused: {
    borderWidth: 1,
    borderColor: "#2B3856",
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
    borderRadius: 15,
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

export default LoginForm;
