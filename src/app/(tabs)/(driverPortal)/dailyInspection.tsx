import BackButton from "@/src/components/customDrawers/backButton";
import DailyInspectionForm from "@/src/components/dailyInspectionForm";
import { Dimensions, ScrollView, StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const dimensions = Dimensions.get("window");
const screenWidth = dimensions.width;

const DailyInspectionScreen = () => {
  return (
    <SafeAreaProvider style={[styles.mainContainer, { width: screenWidth }]}>
      <BackButton title="Driver Profile" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          width: screenWidth, // 10% padding on each side
        }}
      >
        <DailyInspectionForm />
      </ScrollView>
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
});
export default DailyInspectionScreen;
