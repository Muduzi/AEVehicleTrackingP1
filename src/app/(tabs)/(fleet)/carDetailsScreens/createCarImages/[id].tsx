import CarImages from "@/src/components/carImagesScreen";
import OpenDrawerButton from "@/src/components/customDrawers/drawerButton";
import { useLocalSearchParams } from "expo-router";
import { Dimensions, StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const dimensions = Dimensions.get("window");
const screenWidth = dimensions.width;
// const screenHeight = dimensions.height;

const CarImagesScreen = () => {
  const { id } = useLocalSearchParams();
  const { mainContainer } = styles;

  return (
    <SafeAreaProvider style={mainContainer}>
      <OpenDrawerButton title="Car Images" />
      <CarImages Id={Number(id)} />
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
    width: screenWidth,
  },
  headerContainer: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    padding: 15,
    backgroundColor: "#ffffff",
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
    marginBottom: 10,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginLeft: 10,
    color: "#2B3856",
  },
});
export default CarImagesScreen;
