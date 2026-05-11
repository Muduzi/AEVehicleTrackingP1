import COFAndInsuranceDrawer from "@/src/components/customDrawers/cofAndInsuranceDrawer";
import { Feather } from "@expo/vector-icons";
import { Drawer } from "expo-router/drawer";

const COFAndInsuranceGroupDrawer = () => {
  return (
    <Drawer
      drawerContent={() => <COFAndInsuranceDrawer />}
      screenOptions={{
        headerShown: false,
        drawerActiveTintColor: "#2B3856",
        drawerInactiveTintColor: "#888888",
        drawerLabelStyle: {
          fontSize: 16,
        },
        drawerStyle: {
          width: 300,
          borderTopRightRadius: 0,
          borderBottomRightRadius: 0,
        },
      }}
    >
      <Drawer.Screen name="carDetails/carDetails/[id]" />
      <Drawer.Screen
        name="carDetails/createCarDetails/[id]"
        options={{
          drawerLabel: "Create Car Details",
          drawerIcon: (focused) => {
            return (
              <Feather
                name="plus"
                size={18}
                color={focused ? "#2B3856" : "#888888"}
              />
            );
          },
        }}
      />
    </Drawer>
  );
};

export default COFAndInsuranceGroupDrawer;
