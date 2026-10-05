import SevicesDrawerScreen from "@/src/components/customDrawers/servicesDrawer";
import { Feather } from "@expo/vector-icons";
import { Drawer } from "expo-router/drawer";

const ServicesDrawer = () => {
  const iconStyle = { iconeSize: 18, unfocused: "#2B3856", focused: "gray" };

  return (
    <Drawer
      drawerContent={() => <SevicesDrawerScreen />}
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
        name="services"
        options={{
          title: "",
          drawerIcon: ({ focused }) => (
            <Feather
              name={"tool"}
              size={iconStyle.iconeSize}
              color={focused ? iconStyle.focused : iconStyle.unfocused}
            />
          ),
          headerStyle: {
            backgroundColor: "transparent",
            shadowColor: "transparent",
          },
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="addServiceSchedule/[id]"
        options={{
          title: "Add Schedule",
          drawerIcon: ({ focused }) => (
            <Feather
              name={"plus"}
              size={iconStyle.iconeSize}
              color={focused ? iconStyle.focused : iconStyle.unfocused}
            />
          ),
          headerStyle: {
            backgroundColor: "transparent",
            shadowColor: "transparent",
          },
          headerShown: false,
        }}
      />
      <Drawer.Screen
        name="addService/[id]"
        options={{
          title: "Add Service",
          drawerIcon: ({ focused }) => (
            <Feather
              name={"edit"}
              size={iconStyle.iconeSize}
              color={focused ? iconStyle.focused : iconStyle.unfocused}
            />
          ),
          headerStyle: {
            backgroundColor: "transparent",
            shadowColor: "transparent",
          },
          headerShown: false,
        }}
      />
    </Drawer>
  );
};

export default ServicesDrawer;
