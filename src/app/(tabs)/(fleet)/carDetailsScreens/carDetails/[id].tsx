import CarDetailsScreen from "@/src/components/carDetailsScreen";
import OpenDrawerButton from "@/src/components/customDrawers/drawerButton";
import { useLocalSearchParams } from "expo-router";
import { Dimensions, StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const dimensions = Dimensions.get("window");
const screenWidth = dimensions.width;
// const screenHeight = dimensions.height;

const CarDetails = () => {
  const { id } = useLocalSearchParams();

  const { mainContainer } = styles;

  return (
    <SafeAreaProvider style={mainContainer}>
      <OpenDrawerButton title="Car Details" />
      <CarDetailsScreen carId={Number(id)} />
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
export default CarDetails;
