import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Image, TextInput, TouchableOpacity, Modal, KeyboardAvoidingView, TouchableWithoutFeedback, Keyboard, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native'; // Import useNavigation 
import axios from 'axios';
// Download using this:
//npm install @react-navigation/native 
//npm install react-native-screens react-native-safe-area-context react-native-gesture-handler react-native-reanimated react-native-vector-icons react-native-async-storage/async-storage
//npm install @react-navigation/stack
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import logo from '../assets/wc-icon.png';
import * as SecureStore from 'expo-secure-store'; // For secure password and email

export default function SignUpScreen() {
  const navigation = useNavigation();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordVisible, setPasswordVisible] = useState(false); // Initialize password visibility variable
  const [passwordConfirmVisible, setPasswordConfirmVisible] = useState(false); // Initialize confirm password visibility variable
  const [confirmPassword, setConfirmPassword] = useState('');
  const [passwordMatch, setPasswordMatch] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [isButtonDisabled, setIsButtonDisabled] = useState(false); // Track state for sign up button

  const API_URL = 'https://sw06mv9b6l.execute-api.us-east-1.amazonaws.com/prod/signup'; //AWS API URL

  useEffect(() => {
      setIsButtonDisabled(false);
  }, []);

  // Function to send user sign up information to AWS
  const postAPIFunction = async () => {

    setIsButtonDisabled(true);

    if (email == '' || fullName == '' || password == ''){
      setErrorMessage('Required field is empty');
      setPasswordMatch(false);
      setIsButtonDisabled(false);
      return;
    }

    if (password !== confirmPassword) { // If passwords dont match
      setErrorMessage('Passwords do not match');
      setPasswordMatch(false);
      setIsButtonDisabled(false);
      return;
    }

    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long');
      setPasswordMatch(false);
      setIsButtonDisabled(false);
      return;
    } if (password.length > 50){
      setErrorMessage('Password must be less than 50 characters long');
      setPasswordMatch(false);
      setIsButtonDisabled(false);
      return;
    } if (!(/[!@#$%^&*()]/.test(password))){
      setErrorMessage('Password must have a special character:\n !@#$%^&*()');
      setPasswordMatch(false);
      setIsButtonDisabled(false);
      return;
    } if (!(/[0-9]/.test(password))) {
      setErrorMessage('Password must have at least one number');
      setPasswordMatch(false);
      setIsButtonDisabled(false);
      return;
    } if (!(/[A-Z]/.test(password))) {
      setErrorMessage('Password must have a capital letter');
      setPasswordMatch(false);
      setIsButtonDisabled(false);
      return;
    }
    
    const userInformation = {
        email: email,
        fullname: fullName,
        password: password,
    };

    const response = await axios.post(API_URL, userInformation)
        .then(response => {
            console.log('Response:', response.data);
            setSecureUserNamePassword(email, password);
            navigation.navigate('Welcome');
        })
        .catch(error => {
            console.error('Error:', error);
            setIsButtonDisabled(false);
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

          {/* SIGNUP Heading */}
          <Text style={styles.heading}>Sign Up</Text>
          <Text style={styles.subheading}>Enter your details below to get started</Text>

          {/* Email Input */}
          <TextInput 
            style={styles.name}
            placeholder="Full Name"
            placeholderTextColor="#808080"
            value={fullName}
            onChangeText={text => setFullName(text)}
          />
          <TextInput 
            style={styles.email}
            placeholder="Email Address"
            placeholderTextColor="#808080"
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
              onChangeText={setPassword}
            />
            <TouchableOpacity onPress={() => setPasswordVisible(!passwordVisible)}>
              <Icon name={passwordVisible ? 'eye-off' : 'eye'} size={24} color="#808080" />
            </TouchableOpacity>
          </View>

          {/* Confirm Password Input */}
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.confirm}
              placeholder="Confirm Your Password"
              placeholderTextColor="#808080"
              secureTextEntry={!passwordConfirmVisible}
              value={confirmPassword}
              onChangeText={text => setConfirmPassword(text)}
            />
            <TouchableOpacity onPress={() => setPasswordConfirmVisible(!passwordConfirmVisible)}>
              <Icon name={passwordConfirmVisible ? 'eye-off' : 'eye'} size={24} color="#808080" />
            </TouchableOpacity>
          </View>

          {/* SIGNUP Button */}
          <TouchableOpacity 
            style={styles.signupbutton} 
            onPress={postAPIFunction}
            disabled={isButtonDisabled}
            >
            {/* <Text style={styles.signupbuttonText}>SIGN UP</Text> */}
            <Text style={styles.signupbuttonText}>
              {isButtonDisabled ? 'SIGNING UP...' : 'SIGN UP'}
            </Text>
          </TouchableOpacity>
          
          {/* LOG IN Link */}
          <View style={styles.loginContainer}>
              <Text style={styles.loginText}>Already Have An Account?</Text>
              <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                <Text style={styles.loginLink}>Log In Now</Text>
              </TouchableOpacity>
          </View>

          <Modal
            animationType="fade"
            transparent={true}
            visible={!passwordMatch}
            onRequestClose={() => setPasswordMatch(true)}
          >
            <View style={styles.errorMessageOverlay}>
              <View style={styles.errorMessageContent}>
                <Text style={styles.errorMessageText}>{errorMessage}</Text>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => setPasswordMatch(true)}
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
  name: {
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
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    width: '90%',
    borderWidth: 1,
    borderColor: '#000',
    borderRadius: 10,
    paddingHorizontal: 10,
    marginBottom: 20,
  },
  password: {
    flex: 1,
    fontSize: 16,
    color: '#000',
  },
  confirm: {
    flex: 1,
    fontSize: 16,
    color: '#000',
  },
  signupbutton: {
    width: '90%',
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
    borderRadius: 10,
    marginBottom: 20,
    marginTop: 10,
  },
  signupbuttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  loginContainer: {
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loginText: {
    fontSize: 16,
    color: '#000',
  },
  loginLink: {
    fontSize: 16,
    color: '#007BFF',
    fontWeight: 'bold',
    marginLeft: 5,
  },

  // Error message modal styles
  errorMessageOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  errorMessageContent: {
    width: '65%',
    backgroundColor: '#fff',
    borderRadius: 12,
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
    marginBottom: 16,
  },
  closeButton: {
    backgroundColor: '#3465e9',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    alignItems: 'center',
    marginTop: 8,
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

