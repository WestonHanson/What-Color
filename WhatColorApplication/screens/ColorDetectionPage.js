import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image, TextInput, TouchableOpacity, Alert, Modal } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native'; // Import useNavigation
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';  

export default function ColorDetectionPage() {
    const route = useRoute();
    const { paramName } = route.params || {};

    const printFunction = () => {
        console.log("paramName: " + paramName);
    }   
    return (
        <View style={styles.container}>
            <Image source={{ uri: paramName }} style={{ width: 300, height: 200, marginRight: 0, padding: 0}} />
        </View>
      );
};

const styles = StyleSheet.create ({ 
    container: {
        flex: 1,
        backgroundColor: '#ffff',
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 20,
    },
    plusButton: {
        width: 70,
        height: 70,
        borderRadius: 70/2,
        borderWidth: 1.5,
        borderColor: 'black',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#f1f1f1',
        padding: 0,
        margin: 0
    },
    iconStyle: {
        color: 'black', // Set icon color to white or your preferred color
        fontSize: 40, // Set icon size if needed
        padding: 0,
        margin: 0,
        textAlign: 'center',
        lineHeight: 44, 
    },
});