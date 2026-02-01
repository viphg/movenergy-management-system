import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View } from 'react-native';

import LoginScreen from '../screens/LoginScreen';
import DashboardScreen from '../screens/DashboardScreen';
import DeviceScreen from '../screens/DeviceScreen';
import DispatchScreen from '../screens/DispatchScreen';
import CreateDispatchScreen from '../screens/CreateDispatchScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const TabIcon = ({ icon, focused, label }) => (
  <View style={{ alignItems: 'center' }}>
    <Text style={{ fontSize: 20, marginBottom: 2 }}>{icon}</Text>
    <Text style={{ fontSize: 10, color: focused ? '#2563eb' : '#64748b' }}>{label}</Text>
  </View>
);

const MainTabs = () => (
  <Tab.Navigator
    screenOptions={{
      headerStyle: { backgroundColor: '#2563eb' },
      headerTintColor: '#fff',
      headerTitleStyle: { fontWeight: '600' },
      tabBarStyle: { backgroundColor: '#fff', borderTopColor: '#e2e8f0' },
      tabBarActiveTintColor: '#2563eb',
      tabBarInactiveTintColor: '#64748b'
    }}
  >
    <Tab.Screen
      name="Dashboard"
      component={DashboardScreen}
      options={{
        title: '首页',
        tabBarIcon: ({ focused }) => <TabIcon icon="🏠" focused={focused} label="首页" />
      }}
    />
    <Tab.Screen
      name="Devices"
      component={DeviceScreen}
      options={{
        title: '设备',
        tabBarIcon: ({ focused }) => <TabIcon icon="📱" focused={focused} label="设备" />
      }}
    />
    <Tab.Screen
      name="Dispatch"
      component={DispatchScreen}
      options={{
        title: '调度',
        tabBarIcon: ({ focused }) => <TabIcon icon="📦" focused={focused} label="调度" />
      }}
    />
  </Tab.Navigator>
);

const AppNavigator = ({ isLoggedIn }) => {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isLoggedIn ? (
          <Stack.Screen name="Login" component={LoginScreen} />
        ) : (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen
              name="DeviceDetail"
              component={DeviceScreen}
              options={{ title: '设备详情', headerShown: true }}
            />
            <Stack.Screen
              name="DispatchDetail"
              component={DispatchScreen}
              options={{ title: '任务详情', headerShown: true }}
            />
            <Stack.Screen
              name="CreateDispatch"
              component={CreateDispatchScreen}
              options={{ title: '发起调度', headerShown: true, presentation: 'modal' }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default AppNavigator;
