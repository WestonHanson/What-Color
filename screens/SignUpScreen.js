import React from 'react';
import { View, Text, StyleSheet, Image, TextInput, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native'; // Import useNavigation 
// Download using this:
//npm install @react-navigation/native 
//npm install react-native-screens react-native-safe-area-context react-native-gesture-handler react-native-reanimated react-native-vector-icons react-native-async-storage/async-storage
//npm install @react-navigation/stack

import logo from '../assets/wclogo.png'; 

export default function SignUpScreen() {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      {/* LOGO */}
      <Image source={logo} style={styles.logo} />

      {/* SIGNUP Heading */}
      <Text style={styles.heading}>Sign Up</Text>

     {/* Email Input */}
     <TextInput 
     style={styles.name}
     placeholder="Full Name"
     placeholderTextColor="#000"
   />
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
     secureTextEntry // This hides the password text
   />
    <TextInput 
     style={styles.confirm}
     placeholder="Confirm Your Password"
     placeholderTextColor="#000"
     secureTextEntry // This hides the password text    
      
   />

    {/* SIGNUP Button */}
    <TouchableOpacity style={styles.signupbutton} onPress={() => navigation.navigate('Welcome')}>
  <Text style={styles.signupbuttonText}>SIGN UP</Text>
</TouchableOpacity>
    
    {/* LOG IN Link */}
    <View style={styles.loginContainer}>
        <Text style={styles.loginText}>Alread Have an Account?</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={styles.loginLink}>LOG IN Now</Text>
        </TouchableOpacity>
      </View>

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
    marginBottom: 5,
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 30,
  },
  name: {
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
    marginBottom: 20,
  },
  confirm: {
    height: 50,
    width: '90%', 
    borderWidth: 1,
    borderColor: '#000', 
    borderRadius: 8, 
    paddingHorizontal: 10, 
    fontSize: 16,
    color: '#000',
    marginBottom: 30,
  },
  signupbutton: {
    width: '30%',
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000',
    borderRadius: 5,
    marginBottom: 20,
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
    fontSize: 14,
    color: '#000',
  },
  loginLink: {
    fontSize: 14,
    color: '#007BFF',
    fontWeight: 'bold',
    marginLeft: 5,
  },

  
});

