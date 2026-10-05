import BackButton from "@/src/components/customDrawers/backButton";
import DriversLicenceForm from "@/src/components/driversLicenceForm";
import { useLocalSearchParams } from "expo-router";
import { Dimensions, ScrollView, StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const dimensions = Dimensions.get("window");
const screenWidth = dimensions.width;
// const screenHeight = dimensions.height;

const AddDriversLicenceFormScreen = () => {
  const { id } = useLocalSearchParams();
  return (
    <SafeAreaProvider style={[styles.mainContainer, { width: screenWidth }]}>
      <BackButton title="Add Driving Licence" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          width: screenWidth, // 10% padding on each side
        }}
      >
        <DriversLicenceForm Id={Number(id)} Purpose="create" />
      </ScrollView>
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

export default AddDriversLicenceFormScreen;
