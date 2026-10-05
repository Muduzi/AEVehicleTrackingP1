import { useRouter } from "expo-router";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import SignUpForm from "../../components/signupForm";

const SignUpScreen = () => {
  const router = useRouter();
  const {
    mainContainer,
    titleText,
    subContainer,
    goToSignUp,
    goToSignUpText,
    goToSignUpButton,
    goToSignUpButtonText,
  } = styles;

  return (
    <SafeAreaProvider style={mainContainer}>
      <View style={subContainer}>
        <Text style={titleText}>SignUp</Text>
        <SignUpForm />
        <View style={goToSignUp}>
          <Text style={goToSignUpText}>Already have an account?</Text>
          <TouchableOpacity
            onPress={() => router.push("./login")}
            style={goToSignUpButton}
          >
            <Text style={goToSignUpButtonText}>Login</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "space-around",
    // rowGap: 30,
    backgroundColor: "#E4E6EB",
    // backgroundColor: '#f8f9fa'
  },

  subContainer: {
    alignSelf: "center",
    alignItems: "center",
    justifyContent: "space-around",
    width: 450,
    height: 560,
    backgroundColor: "white",
    borderRadius: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    padding: 15,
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
    marginTop: 10,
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

export default SignUpScreen;
