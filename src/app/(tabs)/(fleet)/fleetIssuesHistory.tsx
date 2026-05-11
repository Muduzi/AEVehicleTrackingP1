import OpenDrawerButton from "@/src/components/customDrawers/drawerButton";
import FleetIssuesHistoryScreen from "@/src/components/fleetIssuesHistoryScreen";
import { StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

interface FleetIssuesHistoryProps {
  carId: number;
}
const FleetIssuesHistory = ({ carId }: FleetIssuesHistoryProps) => {
  const { mainContainer } = styles;
  return (
    <SafeAreaProvider style={mainContainer}>
      <OpenDrawerButton title="Vehicle Issues History" />
      <FleetIssuesHistoryScreen />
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
    backgroundColor: "#E4E6EB",
    // backgroundColor: "#f8f9fa",
  },
});

export default FleetIssuesHistory;
