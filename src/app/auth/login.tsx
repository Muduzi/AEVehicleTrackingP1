import { useRouter } from "expo-router";
import {
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import LoginForm from "../../components/loginForm";

const LoginScreen = () => {
  const router = useRouter();

  const {
    mainContainer,
    titleText,
    formContainer,
    goToSignUp,
    goToSignUpText,
    goToSignUpButton,
    goToSignUpButtonText,
  } = styles;
  return (
    <SafeAreaProvider style={mainContainer}>
      <Text style={titleText}>Enter Login Credentials</Text>
      <View style={formContainer}>
        <LoginForm />
        <View style={goToSignUp}>
          <Text style={goToSignUpText}>Dont have an account</Text>
          <TouchableOpacity
            onPress={() => router.push("./signup")}
            style={goToSignUpButton}
          >
            <Text style={goToSignUpButtonText}>SignUp</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E4E6EB",
  },
  formContainer: {
    alignSelf: "center",
    alignItems: "flex-start",
    justifyContent: "space-around",
    marginTop: 50,
    backgroundColor: "white",
    borderRadius: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    ...Platform.select({
      ios: {
        width: "50%",
      },
      windows: {
        width: "50%",
      },
      web: {
        width: "35%",
        height: 330,
        ...Platform.select({
          windows: {
            width: "50%",
          },
        }),
      },
    }),

    padding: 10,
  },

  titleText: {
    color: "#2B3856",
    fontSize: 23,
    fontFamily: "Times New Roman",
  },
  goToSignUp: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-start",
    rowGap: "10%",
    width: "100%",
    height: 30,
  },
  goToSignUpText: {
    width: "auto",
    color: "#36454F",
    fontSize: 14,
    fontFamily: "Times New Roman",
  },
  goToSignUpButton: {
    alignItems: "center",
    justifyContent: "center",
    width: "20%",
    marginLeft: 2,
    borderRadius: 10,
  },
  goToSignUpButtonText: {
    color: "#2B3856",
    fontSize: 16,
    fontFamily: "Times New Roman",
    fontWeight: 400,
  },
});

export default LoginScreen;
