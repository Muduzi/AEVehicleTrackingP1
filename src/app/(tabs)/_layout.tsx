import { Feather } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import React from 'react';

export default function TabLayout() {
  const iconStyle = { iconeSize: 20, unfocused: '#2B3856', focused: 'gray' };

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor:'#2B3856',
        tabBarInactiveTintColor: 'gray',
        tabBarAllowFontScaling: true
    }}>
      <Tabs.Screen
        name="index"
        options={{
          title: '',
          tabBarIcon: ({ focused }) => <Feather name={"home"} size={iconStyle.iconeSize}  color={ focused ? iconStyle.focused : iconStyle.unfocused} />,
          headerStyle: {backgroundColor: 'transparent', shadowColor: 'transparent'}, headerShown: false,
        }}
      />
    </Tabs>
  );
}
