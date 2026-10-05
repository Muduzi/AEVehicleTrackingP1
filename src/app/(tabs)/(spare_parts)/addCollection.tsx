import CollectionForm from "@/src/components/collectionForm";
import OpenDrawerButton from "@/src/components/customDrawers/drawerButton";
import { StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const AddCollection = () => {
  const { mainContainer } = styles;
  return (
    <SafeAreaProvider style={mainContainer}>
      <OpenDrawerButton title="Craate Spare Part Collection" />
      <CollectionForm ID={0} Purpose="add" />
    </SafeAreaProvider>
  );
};

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-start",
    rowGap: 30,
    backgroundColor: "#E4E6EB",
    // backgroundColor: "#f8f9fa",
  },
});
export default AddCollection;
