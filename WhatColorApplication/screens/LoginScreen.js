import React, { useState} from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image, TextInput, TouchableOpacity, Modal, KeyboardAvoidingView, TouchableWithoutFeedback, Keyboard, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native'; // Import useNavigation
import axios from 'axios';
// Download using this:
//npm install @react-navigation/native 
//npm install react-native-screens react-native-safe-area-context react-native-gesture-handler react-native-reanimated react-native-vector-icons react-native-async-storage/async-storage
//npm install @react-navigation/stack
import logo from '../assets/wclogo.png'; 
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export default function LoginScreen() {
  const navigation = useNavigation(); // Initialize navigation

  const [email, setEmail] = useState(''); // Initialize email variable
  const [password, setPassword] = useState(''); // Initialize password variable
  const [passwordVisible, setPasswordVisible] = useState(false); // Initialize password visibility variable
  const [userExists, setUserExists] = useState(true); // Initialize userExists variable
  const [errorMessage, setErrorMessage] = useState(''); // Initialize error message variable
  const [errorMessageVisible, setErrorMessageVisible] = useState(false); // Initialize error message visibility variable

  const API_URL = 'https://sw06mv9b6l.execute-api.us-east-1.amazonaws.com/prod/login'; //AWS API URL



  // const getAPIFunction = async () => {
  //   try {
  //     const body = {
  //       email: email,
  //       password: password,
  //     }

  //     const response = await axios.post(API_URL, body);
  //     if (response.success) {
  //       // Handle successful login
  //       navigation.navigate('Home');
  //     } else {
  //       // Handle login error
  //       setErrorMessage('Something went wrong.');
  //       setErrorMessageVisible(true);
  //     }
  //   } catch (error) {
  //     setErrorMessage('Something went wrong.');
  //     setErrorMessageVisible(true);
  //   }
  // };
  const getAPIFunction = async () => {

    console.log("Test function");
    
    const userInformation = {
      email: email,
      password: password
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
          setErrorMessageVisible(true);
          return;
        } else if (response.data.statusCode == "500"){
          console.log("Test 3");
          setUserExists(false);
          setErrorMessage("Error in database");
          setErrorMessageVisible(true);
          return;
        } else {
          console.log("Test 2");
          setUserExists(false);
          setErrorMessage("Something went wrong");
          setErrorMessageVisible(true);
          return;
        }
      })
      .catch(error => {
          console.error('Error:', error);
      })
  };


  return (
    <KeyboardAvoidingView behavior="padding" style={styles.container}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss} accessible={false}>
        <ScrollView 
          contentContainerStyle={styles.scrollView} 
          keyboardShouldPersistTaps="handled" // Ensures taps work
        >
          <Image source={logo} style={styles.logo} />
          <Text style={styles.heading}>Welcome to WhatColor!</Text>

          {/* Email Input */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Email Address"
              placeholderTextColor="#808080"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              returnKeyType="next"
              editable={true}
              onFocus={() => console.log("Email field focused")} // Debugging
            />
          </View>

          {/* Password Input */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Password"
              placeholderTextColor="#808080"
              secureTextEntry={!passwordVisible}
              value={password}
              onChangeText={setPassword}
            />
            <TouchableOpacity onPress={() => setPasswordVisible(!passwordVisible)}>
              <Icon name={passwordVisible ? 'eye-off' : 'eye'} size={24} color="#808080" />
            </TouchableOpacity>
          </View>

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

          {/* Error Message Modal */}
          <Modal
            animationType="fade"
            transparent={true}
            visible={errorMessageVisible}
            onRequestClose={() => setErrorMessageVisible(false)}
          >
            <View style={styles.errorMessageOverlay}>
              <View style={styles.errorMessageContent}>
                <TouchableOpacity style={styles.closeButton} onPress={() => setErrorMessageVisible(false)}>
                  <Icon name="close" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.errorMessageText}>{errorMessage}</Text>
              </View>
            </View>
          </Modal>
        </ScrollView>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
container: {
  flex: 1,
  backgroundColor: '#fff',
},
scrollView: {
  flexGrow: 1,
  justifyContent: 'center',
  alignItems: 'center',
  paddingHorizontal: 20,
},
logo: {
  width: 200,
  height: 200,
  marginBottom: 50,
  marginTop: -70,
},
heading: {
  fontSize: 24,
  fontWeight: 'bold',
  color: '#000',
  marginBottom: 50,
},
inputContainer: {
  flexDirection: 'row',
  alignItems: 'center',
  height: 50,
  width: '90%',
  borderWidth: 1,
  borderColor: '#000',
  borderRadius: 8,
  paddingHorizontal: 10,
  marginBottom: 20,
},
input: {
  flex: 1,
  fontSize: 16,
  color: '#000',
},
button: {
  width: '30%',
  backgroundColor: '#000',
  paddingVertical: 12,
  alignItems: 'center',
  borderRadius: 5,
  marginBottom: 30,
},
buttonText: {
  color: '#fff',
  fontSize: 16,
  fontWeight: 'bold',
},
signupContainer: {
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
},
closeButton: {
  position: 'absolute',
  top: 10,
  right: 10,
},
});

