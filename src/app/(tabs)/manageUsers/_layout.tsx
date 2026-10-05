import ManageUsersDrawerScreen from "@/src/components/customDrawers/manageUsersDrawer";
import { Feather } from "@expo/vector-icons";
import { Drawer } from "expo-router/drawer";

const ManageUsersDrawer = () => {
  const iconStyle = { iconeSize: 18, unfocused: "#2B3856", focused: "gray" };

  return (
    <Drawer
      drawerContent={() => <ManageUsersDrawerScreen />}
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
        name="ManageUsers"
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
    </Drawer>
  );
};

export default ManageUsersDrawer;
