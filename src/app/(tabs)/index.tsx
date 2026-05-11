import MainDashboard from "@/src/components/dashboardScreens/mainDashboard";
import { StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

export default function HomeScreen() {
  const { mainContainer } = styles;
  return (
    <SafeAreaProvider style={mainContainer}>
      <MainDashboard />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#E4E6EB",
  },
});
