import BackButton from "@/src/components/customDrawers/backButton";
import ReportIssueScreen from "@/src/components/reportCarIssue";
import { useLocalSearchParams } from "expo-router";
import { StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const VehicleIssueDetails = () => {
  const { id } = useLocalSearchParams();

  const { mainContainer } = styles;
  return (
    <SafeAreaProvider style={mainContainer}>
      <BackButton title="Reported Issues" href="/(tabs)/(fleet)/cars" />
      <ReportIssueScreen ID={Number(id)} Purpose="edit" />
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "space-around",
    // rowGap: 30,
    // backgroundColor: "#E4E6EB",
    backgroundColor: "#f8f9fa",
  },
});

export default VehicleIssueDetails;
