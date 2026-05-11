import OpenDrawerButton from "@/src/components/customDrawers/drawerButton";
import DriverScreen from "@/src/components/driverScreen";
import { useLocalSearchParams } from "expo-router";
import { Dimensions, StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const dimensions = Dimensions.get("window");
const screenWidth = dimensions.width;
// const screenHeight = dimensions.height;

const Driver = () => {
  const { id } = useLocalSearchParams();
  console.log(`this is th id ${id}`);
  return (
    <SafeAreaProvider style={[styles.mainContainer, { width: screenWidth }]}>
      <OpenDrawerButton title="Driver" />
      <DriverScreen ID={Number(id)} />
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

export default Driver;
