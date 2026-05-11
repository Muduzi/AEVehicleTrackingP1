import CustomCarsDrawer from "@/src/components/customDrawers/carsDrawer";
import { Feather } from "@expo/vector-icons";
import { Drawer } from "expo-router/drawer";

const VehicleDrawer = () => {
  const iconStyle = { iconeSize: 18, unfocused: "#2B3856", focused: "gray" };

  return (
    <Drawer
      drawerContent={() => <CustomCarsDrawer />}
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
        name="cars"
        options={{
          title: "Cars",
          drawerIcon: ({ focused }) => (
            <Feather
              name="truck"
              size={iconStyle.iconeSize}
              color={focused ? iconStyle.focused : iconStyle.unfocused}
            />
          ),
          swipeEnabled: true,
          headerShown: false,
        }}
      />
    </Drawer>
  );
};

export default VehicleDrawer;
