import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import {
    Platform,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import { useAuth } from "../context/authcontext";

const LoginForm = () => {
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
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

  const {
    subContainer,
    fieldText,
    userNameInput,
    passwordContainer,
    passwordInput,
    formButton,
    formButtonText,
  } = styles;

  return (
    <View style={subContainer}>
      <Text style={fieldText}>User Name</Text>
      <TextInput
        style={userNameInput}
        value={formData.username}
        onChangeText={(text) => handleOnchange("username", text)}
        placeholder="enter userName"
      />
      <Text style={fieldText}>Password</Text>
      <View style={passwordContainer}>
        <TextInput
          style={passwordInput}
          value={formData.password}
          onChangeText={(text) => handleOnchange("password", text)}
          placeholder="enter password"
          secureTextEntry={!showPassword}
        />
        <TouchableOpacity onPress={handleShowPassword}>
          <Feather
            name={showPassword ? "eye" : "eye-off"}
            size={20}
            color={showPassword ? "gray" : "#2B3856"}
          />
        </TouchableOpacity>
      </View>
      <TouchableOpacity onPress={handleSubmit} style={formButton}>
        <Text style={formButtonText}>Login</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  subContainer: {
    alignSelf: "center",
    alignItems: "flex-start",
    justifyContent: "space-around",
    width: "100%",
    height: "90%",
    // backgroundColor: "cyan",
  },

  fieldText: {
    color: "#2B3856",
    fontSize: 17,
    width: "100%",
    height: 20,
    fontFamily: "Times New Roman",
  },

  userNameInput: {
    width: "100%",
    height: 35,
    color: "#36454F",
    fontSize: 14,
    // fontFamily: "Times New Roman",
    backgroundColor: "#f8f9fa",
    borderColor: "transparent",
    borderWidth: 1,
    borderRadius: 10,
  },

  passwordContainer: {
    alignItems: "center",
    flexDirection: "row",
    width: "100%",
    height: 35,
    backgroundColor: "#f8f9fa",
    borderRadius: 10,
  },

  passwordInput: {
    width: "92%",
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
    paddingHorizontal: 40,
    backgroundColor: "#2B3856",
    borderRadius: 15,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  formButtonText: {
    color: "white",
    fontSize: 13,
  },
});

export default LoginForm;
