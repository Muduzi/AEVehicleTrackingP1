import DriversDrawerScreen from "@/src/components/customDrawers/driversDrawer";
import { Feather } from "@expo/vector-icons";
import { Drawer } from "expo-router/drawer";

const DriversDrawer = () => {
  return (
    <Drawer
      drawerContent={() => <DriversDrawerScreen />}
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
        name="drivers"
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

export default DriversDrawer;
