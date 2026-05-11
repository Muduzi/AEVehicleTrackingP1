import CarDriverform from "@/src/components/assingDriverForm";
import OpenDrawerButton from "@/src/components/customDrawers/drawerButton";
import { useLocalSearchParams } from "expo-router";
import { Dimensions, ScrollView, StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const dimensions = Dimensions.get("window");
const screenWidth = dimensions.width;
// const screenHeight = dimensions.height;

const DriverFormScreen = () => {
  const { id } = useLocalSearchParams();
  return (
    <SafeAreaProvider style={[styles.mainContainer, { width: screenWidth }]}>
      {/* <BackButton
        title="Assign Car to Driver"
        href={`/(tabs)/(drivers)/thisDriver/${id}`}
      /> */}
      <OpenDrawerButton title="Assign Car to Driver" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          width: screenWidth, // 10% padding on each side
        }}
      >
        <CarDriverform Id={Number(id)} Purpose="add" />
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

export default DriverFormScreen;
