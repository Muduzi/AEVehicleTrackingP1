import CreateCarForm from "@/src/components/carForm";
import OpenDrawerButton from "@/src/components/customDrawers/drawerButton";
import { StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const CreateCarScreen = () => {
  const { mainContainer } = styles;
  return (
    <SafeAreaProvider style={mainContainer}>
      <OpenDrawerButton title="New Vehicle Record" />
      <CreateCarForm Id={0} Purpose="create" />
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    // backgroundColor: "#f8f9fa",
    backgroundColor: "#E4E6EB",
  },
});

export default CreateCarScreen;
