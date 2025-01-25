import React, { useState} from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image, TextInput, TouchableOpacity, Modal } from 'react-native';
import { useNavigation } from '@react-navigation/native'; // Import useNavigation
import axios from 'axios';
// Download using this:
//npm install @react-navigation/native 
//npm install react-native-screens react-native-safe-area-context react-native-gesture-handler react-native-reanimated react-native-vector-icons react-native-async-storage/async-storage
//npm install @react-navigation/stack
import logo from '../assets/wclogo.png'; 


export default function LoginScreen() {
  const navigation = useNavigation(); // Initialize navigation

  const [email, setEmail] = useState(''); // Initialize email variable
  const [password, setPassword] = useState(''); // Initialize password variable
  const [userExists, setUserExists] = useState(true); // Initialize userExists variable
  const [errorMessage, setErrorMessage] = useState(''); // Initialize error message variable

  const API_URL = 'https://sxm5qaamv3.execute-api.us-east-1.amazonaws.com/test/login'; //AWS API URL

  // Function to send user login information to AWS
  const getAPIFunction = async () => {

    console.log("Test function");
    
    const userInformation = {
      email: email,
      password: email,
    };

    console.log(userInformation);

    const response = await axios.post(API_URL, userInformation)
      .then(response => {
        console.log('Response:', response.data);
        if (response.data.statusCode == "200"){
          console.log("Test 0");
          console.log(response.data);
          setUserExists(true);
          navigation.navigate('Home');
        } else if (response.data.statusCode == "401"){
          console.log("Test 1");
          setUserExists(false);
          setErrorMessage("User does not exist");
          return;
        } else if (response.data.statusCode == "500"){
          console.log("Test 3");
          setUserExists(false);
          setErrorMessage("Error in database");
          return;
        } else {
          console.log("Test 2");
          setUserExists(false);
          setErrorMessage("Something went wrong");
          navigation.navigate('Home'); 
          return;
        }
      })
      .catch(error => {
          console.error('Error:', error);
          // For testing purposes - DELETE BEFORE UPLOADING
          // navigation.navigate('Home');  
          // End testing 
      })
  };

  // const getAPIFunction = async () => {
  //   console.log("Test function");
  
  //   const userInformation = {
  //     email: email,
  //     password: password,
  //   };
  
  //   console.log("Payload:", userInformation);
  
  //   try {
  //     const headers = { 'Content-Type': 'application/json' };
  //     const response = await axios.post(API_URL, userInformation, { headers });
  
  //     console.log("Response:", response.data);
  
  //     if (response.data.statusCode === "200") {
  //       setUserExists(true);
  //       navigation.navigate("Home");
  //     } else {
  //       setUserExists(false);
  //       setErrorMessage(response.data.message || "An error occurred");
  //     }
  //   } catch (error) {
  //     if (error.response) {
  //       console.error("Response data:", error.response.data);
  //       console.error("Response status:", error.response.status);
  //       setErrorMessage(error.response.data.message || "Request failed");
  //     } else {
  //       console.error("Error message:", error.message);
  //       setErrorMessage("Something went wrong. Please try again.");
  //     }
  //     setUserExists(false);
  //   }
  // };
  
  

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
        value={email}
        onChangeText={text => setEmail(text)}
      />

      {/* Password Input */}
      <TextInput 
        style={styles.password}
        placeholder="Password"
        placeholderTextColor="#000"
        secureTextEntry // CHECK FOR THIS!!!!!
        value={password}
        onChangeText={text => setPassword(text)}
      />

      {/* Login Button */}
      <TouchableOpacity style={styles.button} onPress={getAPIFunction}>
        <Text style={styles.buttonText}>LOG IN</Text>
      </TouchableOpacity>

      {/* Sign Up Link */}
      <View style={styles.signupContainer}>
        <Text style={styles.signupText}>Don't have an account?</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Sign Up')}>
          <Text style={styles.signupLink}>Sign Up Now</Text>
        </TouchableOpacity>
      </View>

      <StatusBar style="auto" />

      <Modal // Error message pop up
        animationType = 'fade'
        transparent = {true}
        visible = {!userExists}
        onRequestClose={() => {setUserExists(true);}}
        >
          <View style={styles.errorMessageOverlay}>
            <View style={styles.errorMessageContent}>
              <TouchableOpacity style={styles.button} onPress={() => setUserExists(true)}>
                <Text style={styles.errorMessageText}>{errorMessage}</Text>
              </TouchableOpacity>
            </View>
          </View>
      </Modal>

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
  errorMessageOverlay: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.15)',
  },
  errorMessageContent: {
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 35,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
    width: 0,
    height: 2, 
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  errorMessageText: {
    fontWeight: 'bold',
  }
});