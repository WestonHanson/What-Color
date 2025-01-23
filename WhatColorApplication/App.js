import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import LoginScreen from './screens/LoginScreen';
import SignUpScreen from './screens/SignUpScreen';
import WelcomeScreen from './screens/WelcomeScreen';
import CompareScreen from './screens/CompareScreen';
import HomepageScreen from './screens/HomePageScreen';
import DrawerContent from './components/DrawerContent'; // Custom drawer content
import FolderScreen from './screens/FolderScreen';

const Stack = createStackNavigator();
const Drawer = createDrawerNavigator();

function DrawerNavigator() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <DrawerContent {...props} />} // Custom drawer content
    >
      <Drawer.Screen name="Home" component={HomepageScreen} />
      <Drawer.Screen name="Folder" component={FolderScreen} />
      <Drawer.Screen name="Compare" component={CompareScreen} />
    </Drawer.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Sign Up" component={SignUpScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: true }} />
        {/* Use 'Main' instead of 'Home' to distinguish stack navigation */}
        <Stack.Screen name="Home" component={DrawerNavigator} options={{ headerShown: false }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
