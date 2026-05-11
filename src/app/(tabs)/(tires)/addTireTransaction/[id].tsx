import OpenDrawerButton from "@/src/components/customDrawers/drawerButton";
import TireTransactionForm from "@/src/components/tireTransaction";
import { useLocalSearchParams } from "expo-router";
import { Dimensions, ScrollView, StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
const dimensions = Dimensions.get("window");
const screenWidth = dimensions.width;
// const screenHeight = dimensions.height;

const AddTireTransactionFormScreen = () => {
  const { id } = useLocalSearchParams();
  return (
    <SafeAreaProvider style={[styles.mainContainer, { width: screenWidth }]}>
      <OpenDrawerButton title="Assign Tire" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          width: screenWidth, // 10% padding on each side
        }}
      >
        <TireTransactionForm Id={Number(id)} Purpose="create" />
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

export default AddTireTransactionFormScreen;
