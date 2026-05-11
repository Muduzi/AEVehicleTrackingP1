import CarsScreen from "@/src/components/carsScreen";
import OpenDrawerButton from "@/src/components/customDrawers/drawerButton";
import { StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

// const screenDimensions = Dimensions.get("window");
// const screenWidth = screenDimensions.width;
// const screenHeight = screenDimensions.height;

const Cars = () => {
  const { mainContainer } = styles;

  return (
    <SafeAreaProvider style={mainContainer}>
      <OpenDrawerButton title="Vehicles" />
      <CarsScreen />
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
export default Cars;
