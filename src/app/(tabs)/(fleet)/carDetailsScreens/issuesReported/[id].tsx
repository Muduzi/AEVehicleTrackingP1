import VehicleIssuesReportedScreen from "@/src/components/carIssuesReported";
import OpenDrawerButton from "@/src/components/customDrawers/drawerButton";
import { useLocalSearchParams } from "expo-router";
import { StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const VehicleIssuesHistory = () => {
  const { id } = useLocalSearchParams();
  const { mainContainer } = styles;
  return (
    <SafeAreaProvider style={mainContainer}>
      <OpenDrawerButton title="Vehicle Issues History" />
      <VehicleIssuesReportedScreen carId={Number(id)} />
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

export default VehicleIssuesHistory;
