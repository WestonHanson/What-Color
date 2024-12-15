import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image, TextInput, TouchableOpacity } from 'react-native';
import logo from './assets/wclogo.png';

export default function App() {
  return (
    <View style={styles.container}>
      {/* LOGOe */}
      <Image source={logo} style={styles.logo} />

      {/* Login Heading */}
      <Text style={styles.heading}>Welcome to WhatColor!</Text>

      {/* Email Input */}
      <TextInput 
      style={styles.email}
      placeholder='Email Address'
      placeholderTextColor="#00000"
      />
      {/* Password Input */}
      <TextInput 
      style={styles.password}
      placeholder='Password'
      placeholderTextColor="#00000"
      />

      {/*Login Button*/}
      <TouchableOpacity style={styles.button} onPress={() => console.log('Log In button pressed')}>
  <Text style={styles.buttonText}>LOG IN</Text>
</TouchableOpacity>
<View style={styles.signupContainer}>
        <Text style={styles.signupText}>Don't have an account?</Text>
        <Text style={styles.signupLink}>Sign Up Now</Text>
      </View>

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffff',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20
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
    width: '90%', // Responsive width
    borderWidth: 1,
    borderColor: '#000', // Light border color
    borderRadius: 8, // Rounded corners
    paddingHorizontal: 10, // Inner spacing
    fontSize: 16,
    color: '#000', // Text color
    marginBottom: 20,
  },
  password: {
    height: 50,
    width: '90%', // Responsive width
    borderWidth: 1,
    borderColor: '#000', // Light border color
    borderRadius: 8, // Rounded corners
    paddingHorizontal: 10, // Inner spacing
    fontSize: 16,
    color: '#000', // Text color
    marginBottom: 90,
  },
  buttonText: {
    color: '#fff', // White text color
    fontSize: 16,
    fontWeight: 'bold',
    borderColor: '#000',
    borderWidth: 8,
    paddingHorizontal: 10,
    borderRadius: 5,
    backgroundColor: '#000',
    marginBottom:30,
  },

  signupContainer: {
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'center',
     // Space above the text
    alignItems: 'center', // Center the text
  },
  signupText: {
    fontSize: 14,
    color: '#000', 

  },
  signupLink: {
    fontSize: 14,
    color: '#007BFF',
    fontWeight: 'bold',
    marginLeft: 5, // Blue color for the link
  },
});
