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

      {/* Login Heading */}
      <Text style={styles.heading}>Welcome to WhatColor!</Text>

      {/* Email Input */}
      <TextInput 
        style={styles.email}
        placeholder="Email Address"
        placeholderTextColor="#000"
      />

      {/* Password Input */}
      <TextInput 
        style={styles.password}
        placeholder="Password"
        placeholderTextColor="#000"
        secureTextEntry // CHECK FOR THIS!!!!!
      />

      {/* Login Button */}
      <TouchableOpacity style={styles.button} onPress={() => console.log('Log In button pressed')}>
        <Text style={styles.buttonText}>LOG IN</Text>
      </TouchableOpacity>

      {/* Sign Up Link */}
      <View style={styles.signupContainer}>
        <Text style={styles.signupText}>Don't have an account?</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Sign Up')}>
          <Text style={styles.signupLink}>Sign Up Now</Text>
        </TouchableOpacity>
      </View>

      {/*Forgot password*/}

      <StatusBar style="auto"/>
      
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
    marginBottom: 40,
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 50,
  },
  email: {
    height: 50,
    width: '90%', 
    borderWidth: 1,
    borderColor: '#000', 
    borderRadius: 8, 
    paddingHorizontal: 10, 
    fontSize: 16,
    color: '#000',
    marginBottom: 20,
  },
  password: {
    height: 50,
    width: '90%', 
    borderWidth: 1,
    borderColor: '#000', 
    borderRadius: 8, 
    paddingHorizontal: 10, 
    fontSize: 16,
    color: '#000',
    marginBottom: 90,
  },
  buttonText: {
    color: '#fff', 
    fontSize: 16,
    fontWeight: 'bold',
    borderColor: '#000',
    borderWidth: 8,
    paddingHorizontal: 10,
    borderRadius: 5,
    backgroundColor: '#000',
    marginBottom: 30,
  },
  signupContainer: {
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signupText: {
    fontSize: 14,
    color: '#000',
  },
  signupLink: {
    fontSize: 14,
    color: '#007BFF',
    fontWeight: 'bold',
    marginLeft: 5,
  },
});