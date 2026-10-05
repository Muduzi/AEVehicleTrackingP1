import CreateUserForm from "@/src/components/addUser";
import OpenDrawerButton from "@/src/components/customDrawers/drawerButton";
import { Dimensions, StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const CreateNewUserScreen = () => {
  const { mainContainer } = styles;

  return (
    <SafeAreaProvider style={mainContainer}>
      <OpenDrawerButton title={"Create User"} />
      <CreateUserForm />
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    // backgroundColor: "#f8f9fa",
    backgroundColor: "#E4E6EB",
    width: Dimensions.get("window").width,
  },
});
export default CreateNewUserScreen;
