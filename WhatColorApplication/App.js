import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import LoginScreen from './screens/LoginScreen';
import SignUpScreen from './screens/SignUpScreen';
import WelcomeScreen from './screens/WelcomeScreen';
import CompareScreen from './screens/CompareScreen';
import HomePageScreen from './screens/HomePageScreen';
import DrawerContent from './components/DrawerContent'; // Custom drawer content
import FolderScreen from './screens/FolderScreen';
import ColorDetectionScreen from './screens/ColorDetectionScreen';
import FolderContentsScreen from './screens/FolderContentsScreen';
import PinScreen from './screens/PinScreen';
import Livecolordetectionscreen from './livecolordetectionscreen';

const Stack = createStackNavigator();
const Drawer = createDrawerNavigator();

function DrawerNavigator() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <DrawerContent {...props} />} // Custom drawer content
    >
      <Drawer.Screen name="Home" component={HomePageScreen} />
      <Drawer.Screen name="Wardrobe" component={FolderScreen} />
      <Drawer.Screen name="Build Outfit" component={CompareScreen} />
      <Drawer.Screen name="Color Detection" component={ColorDetectionScreen} />
    </Drawer.Navigator>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Pin" component={PinScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Sign Up" component={SignUpScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }} />
        <Stack.Screen name="FolderContents" component={FolderContentsScreen} />
        <Stack.Screen name="Live Color Detection" component={Livecolordetectionscreen} options={{ headerShown: false }} />

        {/* Replace HomepageScreen with DrawerNavigator */}
        <Stack.Screen
          name="Main"
          component={DrawerNavigator}
          options={{ headerShown: false }} // Optional: Hide the stack header
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
