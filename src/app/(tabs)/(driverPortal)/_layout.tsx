import DriverProfileDrawerScreen from "@/src/components/customDrawers/driverProfile";
import { Feather } from "@expo/vector-icons";
import { Drawer } from "expo-router/drawer";

const DriverPortalDrawer = () => {
  return (
    <Drawer
      initialRouteName="driverProfile"
      drawerContent={() => <DriverProfileDrawerScreen />}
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
      <Drawer.Screen
        name="driverProfile"
        options={{
          title: "Drivers",
          drawerIcon: ({ color, size }) => (
            <Feather name="user" size={size} color={color} />
          ),
          swipeEnabled: true,
          headerShown: false,
        }}
      />
    </Drawer>
  );
};

export default DriverPortalDrawer;
