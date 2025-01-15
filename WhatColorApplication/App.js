import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import LoginScreen from './screens/LoginScreen';
import SignUpScreen from './screens/SignUpScreen';
import WelcomeScreen from './screens/WelcomeScreen';
import HomePageScreen from './screens/HomePageScreen';
import HamburgerScreen from './screens/HamburgerScreen';
import ColorDetectionPage from './screens/ColorDetectionPage';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }}/>
        <Stack.Screen name="Sign Up" component={SignUpScreen} options={{ headerShown: false }}/>
        <Stack.Screen name="Welcome" component={WelcomeScreen} options={{ headerShown: false }}/>
        <Stack.Screen name="Home" component={HomePageScreen} options={{ headerShown: false }}/>
        <Stack.Screen name="Folder" component={HamburgerScreen} options={{ headerShown: false }} />
        <Stack.Screen name="Color Detection" component={ColorDetectionPage} options={{ headerShown: false }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
