import { Feather } from "@expo/vector-icons";
import { DrawerActions } from "expo-router/react-navigation";
import { useNavigation } from "expo-router";
import {
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const screenDimensions = Dimensions.get("window");
const screenWidth = screenDimensions.width;
const screenHeight = screenDimensions.height;

interface Props {
  title: string;
}

const OpenDrawerButton = ({ title }: Props) => {
  const navigation = useNavigation();

  const {
    openDrawerStyle,
    screenTitleContainer,
    callDrawer,
    screenTitle,
    screenTitleText,
  } = styles;
  return (
    <View style={screenTitleContainer}>
      <View style={callDrawer}>
        <TouchableOpacity
          onPress={() => {
            navigation.dispatch(DrawerActions.openDrawer());
          }}
          style={openDrawerStyle}
        >
          <Feather name="sidebar" size={20} color="#1e273d" />
        </TouchableOpacity>
      </View>
      <View style={screenTitle}>
        <Text style={screenTitleText}>{title}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  openDrawerStyle: {
    marginLeft: 50,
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
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  screenTitle: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    minWidth: 100,
    maxWidth: "auto",
    height: 30,
    padding: 10,
  },

  screenTitleText: {
    fontSize: 17,
    fontWeight: "500",
    color: "#1e273d",
    marginBottom: 3,
  },
});
export default OpenDrawerButton;
