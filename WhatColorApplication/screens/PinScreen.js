import React, { useState} from 'react';
import {StyleSheet, View, Image, TextInput, TouchableOpacity, Text} from 'react-native';
import logo from '../assets/wclogo.png';
import { useNavigation } from '@react-navigation/native'; // Import useNavigation
export default function PinScreen() {


    const navigation = useNavigation(); // Initialize navigation

    const [pin, setpin] = useState(''); // Initialize email variable

    return (
        <View style={styles.container}>
        {/* LOGO */}
        <Image source={logo} style={styles.logo} />

        <TextInput 
            style={styles.pin}
            placeholder="Please Enter Access Pin"
            placeholderTextColor="#000"
            autoCapitalize="none"
            value={pin}
            onChangeText={text => setpin(text)}
          />

    <TouchableOpacity onPress={() => navigation.navigate('Login')}>
        <Text style={styles.EnterText}>Enter</Text>
          </TouchableOpacity>



        <View style={styles.PinContainer}>
            <Text style={styles.LoginText}>Already have an account?</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.LoginLink}>Login In Now</Text>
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
        marginBottom:5,
      },
      pin: {
        height: 50,
        width: '60%', 
        borderWidth: 2,
        borderColor: '#000', 
        borderRadius: 8, 
        paddingHorizontal: 10, 
        fontSize: 16,
        color: '#000',
        marginBottom: 20,

      },
      PinContainer: {
        marginTop: 20,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
      },
      LoginText: {
        fontSize: 14,
        color: '#000',
      },
      LoginLink: {
        fontSize: 14,
        color: '#007BFF',
        fontWeight: 'bold',
        marginLeft: 5,
      },
      EnterText: {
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
    });