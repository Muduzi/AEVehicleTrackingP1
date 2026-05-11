import OpenDrawerButton from "@/src/components/customDrawers/drawerButton";
import InsuranceFormScreen from "@/src/components/insuranceForm";
import { useLocalSearchParams } from "expo-router";
import { Dimensions, StyleSheet } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

const dimensions = Dimensions.get("window");
const screenWidth = dimensions.width;
// const screenHeight = dimensions.height;

const CreateInsurance = () => {
  const { id } = useLocalSearchParams();

  const { mainContainer } = styles;

  return (
    <SafeAreaProvider style={mainContainer}>
      <OpenDrawerButton title="Create Insurance" />
      <InsuranceFormScreen carDetailsId={Number(id)} Purpose="create" />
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

  screenTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    width: screenWidth,
    height: 30,
    marginTop: 10,
    marginBottom: 10,
    borderColor: "#ffffff",
    borderWidth: 0,
  },

  callDrawer: {
    alignSelf: "flex-start",
    alignItems: "flex-end",
    justifyContent: "center",
    position: "absolute",
    left: 0,
    width: 50,
    height: 30,
    padding: 5,
    backgroundColor: "#ffffff",
    borderTopEndRadius: 10,
    borderBottomEndRadius: 10,
  },

  screenTitle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 100,
    maxWidth: 200,
    minHeight: 30,
    padding: 10,
  },

  screenTitleText: {
    fontSize: 20,
    fontWeight: "500",
    color: "#1e273d",
    marginBottom: 3,
  },
});
export default CreateInsurance;
