import { Feather } from "@expo/vector-icons";
import { Tabs } from "expo-router";

export default function TabLayout() {
  const iconStyle = { iconeSize: 18, unfocused: "#2B3856", focused: "gray" };

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: "#2B3856",
        tabBarInactiveTintColor: "gray",
        tabBarAllowFontScaling: true,
        tabBarStyle: {
          alignItems: "center",
          backgroundColor: "#f8f9fa",
          borderTopColor: "#e4e6eb",
          borderTopWidth: 0,
          height: 40,
          paddingBottom: 5,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "",
          tabBarIcon: ({ focused }) => (
            <Feather
              name={"home"}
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
      <Tabs.Screen
        name="(fleet)"
        options={{
          title: "",
          tabBarIcon: ({ focused }) => (
            <Feather
              name={"truck"}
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
      <Tabs.Screen
        name="(services)"
        options={{
          title: "",
          tabBarIcon: ({ focused }) => (
            <Feather
              name={"clipboard"}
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
      <Tabs.Screen
        name="(driverPortal)"
        options={{
          title: "driverPortal",
          tabBarIcon: ({ focused }) => (
            <Feather
              name={"users"}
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
      <Tabs.Screen
        name="(drivers)"
        options={{
          title: "",
          tabBarIcon: ({ focused }) => (
            <Feather
              name={"users"}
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
      <Tabs.Screen
        name="(spare_parts)"
        options={{
          title: "",
          tabBarIcon: ({ focused }) => (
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
      <Tabs.Screen
        name="(projects)"
        options={{
          title: "",
          tabBarIcon: ({ focused }) => (
            <Feather
              name={"table"}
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
      <Tabs.Screen
        name="(tires)"
        options={{
          title: "",
          tabBarIcon: ({ focused }) => (
            <Feather
              name={"disc"}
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
      <Tabs.Screen
        name="batteries"
        options={{
          title: "",
          tabBarIcon: ({ focused }) => (
            <Feather
              name={"battery"}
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
      <Tabs.Screen
        name="manageUsers"
        options={{
          title: "",
          tabBarIcon: ({ focused }) => (
            <Feather
              name={"book"}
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
    </Tabs>
  );
}
