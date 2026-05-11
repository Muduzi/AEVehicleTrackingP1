import OpenDrawerButton from "@/src/components/customDrawers/drawerButton";
import ProjectScreen from "@/src/components/projectsScreen";
import { useLocalSearchParams } from "expo-router";
import { Dimensions, StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const CreateCarDetails = () => {
  const { id } = useLocalSearchParams();
  const { mainContainer } = styles;

  return (
    <SafeAreaProvider style={mainContainer}>
      <OpenDrawerButton title={"Projects"} />
      <ProjectScreen />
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
export default CreateCarDetails;
