import OpenDrawerButton from "@/src/components/customDrawers/drawerButton";
import ServiceProviderForm from "@/src/components/serviceProviderForm";
import { useLocalSearchParams } from "expo-router";
import { Dimensions, ScrollView, StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const dimensions = Dimensions.get("window");
const screenWidth = dimensions.width;
// const screenHeight = dimensions.height;

const AddServiceProviderFormScreen = () => {
  const { id } = useLocalSearchParams();
  return (
    <SafeAreaProvider style={[styles.mainContainer, { width: screenWidth }]}>
      <OpenDrawerButton title="Add Service Provider" />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          width: screenWidth, // 10% padding on each side
        }}
      >
        <ServiceProviderForm Id={Number(id)} Purpose="create" />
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

export default AddServiceProviderFormScreen;
