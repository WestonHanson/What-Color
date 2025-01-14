import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image, TextInput, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native'; // Import useNavigation
// Download using this:
//npm install @react-navigation/native 
//npm install react-native-screens react-native-safe-area-context react-native-gesture-handler react-native-reanimated react-native-vector-icons react-native-async-storage/async-storage
//npm install @react-navigation/stack
import logo from '../assets/wclogo.png'; 

export default function LoginScreen() {
  const navigation = useNavigation(); // Initialize navigation

  return (
    <View style={styles.container}>
      {/* LOGO */}
      <Image source={logo} style={styles.logo} />

      {/* Welcome Heading */}
      <Text style={styles.heading}>Welcome to WhatColor!</Text>
      <Text style={styles.subheading}>Discover Your Colors!</Text>

          {/* Get Started Button */}
    <TouchableOpacity style={styles.GetStartedbutton} onPress={() => navigation.navigate('Image Upload')}>
  <Text style={styles.GetStartedbuttonText}>GET STARTED</Text>
</TouchableOpacity>

      </View>
  );
}    

const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#ffff',
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: 20,
    },
    logo: {
      width: 200, 
      height: 200, 
      marginBottom: 100,
    },
    heading: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#000',
    },
    subheading: {
      fontSize: 18,
      color: '#000',
      marginBottom: 200,
    },
    GetStartedbutton: {
        width: '80%',
        height: 80,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#000',
        marginBottom: 20,
      },
      GetStartedbuttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
      },
});