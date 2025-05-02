import React, { useState} from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image, TextInput, TouchableOpacity, Modal, KeyboardAvoidingView, TouchableWithoutFeedback, Keyboard, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native'; // Import useNavigation
import axios from 'axios';
import * as SecureStore from 'expo-secure-store'; // For secure password and email
// Download using this:
//npm install @react-navigation/native 
//npm install react-native-screens react-native-safe-area-context react-native-gesture-handler react-native-reanimated react-native-vector-icons react-native-async-storage/async-storage
//npm install @react-navigation/stack
import logo from '../assets/wc-icon.png'; 
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

export default function LoginScreen() {
  const navigation = useNavigation(); // Initialize navigation

  const [email, setEmail] = useState(''); // Initialize email variable
  const [password, setPassword] = useState(''); // Initialize password variable
  const [userExists, setUserExists] = useState(true); // Initialize userExists variable
  const [errorMessage, setErrorMessage] = useState(''); // Initialize error message variable
  const [passwordVisible, setPasswordVisible] = useState(false); // Initialize password visibility variable
  const [isLoginButtonDisabled, setIsLoginButtonDisabled] = useState(false); // Initialize variable to set login button to "logging in ..."

  const API_URL = 'https://sw06mv9b6l.execute-api.us-east-1.amazonaws.com/prod/login'; //AWS API URL

  // Function to send user login information to AWS
  const getAPIFunction = async () => {

    setIsLoginButtonDisabled(true);

    console.log("Test function");
    
    const userInformation = {
      email: email,
      password: password,
    };

    if (email == '' || password == '') {
      setUserExists(false);
      setErrorMessage("Required field is empty");
      setIsLoginButtonDisabled(false);
      return;
    }

    console.log(userInformation);

    const response = await axios.post(API_URL, userInformation)
      .then(response => {
        console.log('Response:', response.data);
        if (response.data.statusCode == "200"){
          console.log("Test 0");
          console.log(response.data);
          setUserExists(true);
          setSecureUserNamePassword(email, password);
          navigation.navigate('Main');
        } else if (response.data.statusCode == "401"){
          console.log("Test 1");
          setUserExists(false);
          setErrorMessage("User does not exist");
          setIsLoginButtonDisabled(false);
          return;
        } else if (response.data.statusCode == "500"){
          console.log("Test 3");
          setUserExists(false);
          setErrorMessage("Error in database");
          setIsLoginButtonDisabled(false);
          return;
        } else {
          console.log("Test 2");
          setUserExists(false);
          setErrorMessage("Something went wrong");
          navigation.navigate('Home'); 
          setIsLoginButtonDisabled(false);
          return;
        }
      })
      .catch(error => {
          console.error('Error:', error);
          setIsLoginButtonDisabled(false);
          // For testing purposes - DELETE BEFORE UPLOADING
          // navigation.navigate('Home');  
          // End testing 
      })
  };

  // Setting Secure password and email
  const setSecureUserNamePassword = async (email, password) => {
    await SecureStore.setItemAsync('mySecretKey1', email);
    await SecureStore.setItemAsync('mySecretKey2', password);
  }

  return (
    // Added views allow screen to go up when use clicks into text box 
    <KeyboardAvoidingView behavior="padding" style={{ flex: 1 }}> 
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <ScrollView contentContainerStyle={styles.container}>
          {/* LOGO */}
          <Image source={logo} style={styles.logo} />

          {/* Login Heading */}
          <Text style={styles.heading}>Welcome Back!</Text>
          <Text style={styles.subheading}>Login to your existent account </Text>

          {/* Email Input */}
          <TextInput 
            style={styles.email}
            placeholder="Email Address"
            placeholderTextColor="#808080"
            autoCapitalize="none"
            value={email}
            onChangeText={text => setEmail(text)}
          />

          {/* Password Input */}
          <View style={styles.inputContainer}>
            <TextInput 
              style={styles.password}
              placeholder="Password"
              placeholderTextColor="#808080"
              secureTextEntry={!passwordVisible}
              value={password}
              onChangeText={text => setPassword(text)}
            />
            <TouchableOpacity onPress={() => setPasswordVisible(!passwordVisible)}>
              <Icon name={passwordVisible ? 'eye-off' : 'eye'} size={24} color="#808080" />
            </TouchableOpacity>
          </View>

          {/* Login Button */}
          <TouchableOpacity style={styles.loginbutton} onPress={getAPIFunction}>
            <Text style={styles.buttonText}>
              {isLoginButtonDisabled? 'LOGGING IN ...' : 'LOGIN'}</Text>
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
                  <Text style={styles.errorMessageText}>{errorMessage}</Text>
                  <TouchableOpacity
                    style={styles.closeButton}
                    onPress={() => setUserExists(true)}
                  >
                  <Text style={styles.closeButtonText}>Try Again</Text>
                  </TouchableOpacity>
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
    backgroundColor: '#ffff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  logo: {
    width: 75, 
    height: 75, 
    marginBottom: 24,
  },
  heading: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 10,
  },
  subheading: {
    fontSize: 16,
    color: '#808080',
    marginBottom: 50,
  },

  email: {
    height: 50,
    width: '90%', 
    borderWidth: 1,
    borderColor: '#000', 
    borderRadius: 10, 
    paddingHorizontal: 10, 
    fontSize: 16,
    color: '#000',
    marginBottom: 20,
  },
  // password: {
  //   height: 50,
  //   width: '90%', 
  //   borderWidth: 1,
  //   borderColor: '#000', 
  //   borderRadius: 8, 
  //   paddingHorizontal: 10, 
  //   fontSize: 16,
  //   color: '#000',
  //   marginBottom: 90,
  // },
  password: {
    flex: 1,
    fontSize: 16,
    color: '#000',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    width: '90%',
    borderWidth: 1,
    borderColor: '#000',
    borderRadius: 10,
    paddingHorizontal: 10,
    marginBottom: 24,
  },
  loginbutton: {
    width: '90%',
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
    borderRadius: 10,
    marginBottom: 20,
    marginTop: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  signupContainer: {
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  signupText: {
    fontSize: 16,
    color: '#000',
  },
  signupLink: {
    fontSize: 16,
    color: '#3465e9',
    fontWeight: 'bold',
    marginLeft: 5,
  },
  errorMessageOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorMessageContent: {
    width: '65%',               
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingVertical: 26,        
    paddingHorizontal: 32,      
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 5,
  },
  errorMessageText: {
    fontSize: 17,               
    fontWeight: '600',
    color: '#333',
    textAlign: 'center',
    marginBottom: 16,           // space before the button
  },
  closeButton: {
    backgroundColor: '#3465e9',
    paddingVertical: 8,
    paddingHorizontal: 24,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: 8,               // push it down from the text
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});