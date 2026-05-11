import CarDetailsDrawer from "@/src/components/customDrawers/carDetailsDrawer";
import { Feather } from "@expo/vector-icons";
import { Drawer } from "expo-router/drawer";

const CarDetailsDrawerScreens = () => {
  return (
    <Drawer
      drawerContent={() => <CarDetailsDrawer />}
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

export default CarDetailsDrawerScreens;
