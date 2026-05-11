import CollectionsScreen from "@/src/components/collectionsScreen";
import OpenDrawerButton from "@/src/components/customDrawers/drawerButton";
import { StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const SparePartCollections = () => {
  const { mainContainer } = styles;
  return (
    <SafeAreaProvider style={mainContainer}>
      <OpenDrawerButton title="Spare Parts" />
      <CollectionsScreen />
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "flex-start",
    rowGap: 30,
    backgroundColor: "#E4E6EB",
    // backgroundColor: "#f8f9fa",
  },
});

export default SparePartCollections;
