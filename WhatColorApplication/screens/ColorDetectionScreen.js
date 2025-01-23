import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image, TextInput, TouchableOpacity, Alert, Modal } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native'; // Import useNavigation
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';  

export default function ColorDetectionPage() {

    // Page after uploading an image from home page

    const route = useRoute(); // Uses route to get the URI sent in the parameter
    const { imageURI } = route.params || {}; // Sets image URI from parameters
    const [errorMessage, setErrorMessage] = useState(''); // Initialize error message variable
    const [coordinates, setCoordinates] = useState({ x: 0, y: 0 }) // Coordinate variable that will be sent to API

    const API_URL = 'https://sxm5qaamv3.execute-api.us-east-1.amazonaws.com/test/color-detection'; //AWS API URL

    // Function that gets the coordinates from where user clicks on uploaded image
    const getClickCoordinate = (event) => {
        const { locationX, locationY } = event.nativeEvent;
        setCoordinates({ x: parseFloat(locationX.toFixed(0)), y: parseFloat(locationY.toFixed(0)) });
        console.log(`Clicked at: (${locationX.toFixed(0)}, ${locationY.toFixed(0)})`);
    };

    // Function to process the selected image - sends image to API with coordinates and fetches the result
    const processImageColors = async () => {
        
        const userInformation = {
            url: imageURI,
            coordinates:{
                x: coordinates.x,
                y: coordinates.y,
            },
        };

        console.log(userInformation);

        const response = await axios.post(API_URL, userInformation)
        .then(response => {
            console.log('Response:', response.data);
            if (response.data.statusCode == "200"){
            } else if (response.data.statusCode == "401"){
                setErrorMessage("User does not exist");
                return;
            } else if (response.data.statusCode == "500"){
                setErrorMessage("Error in database");
                return;
            } else {
                setErrorMessage("Something went wrong");
                return;
            }
        })
        .catch(error => {
            console.error('Error:', error);
        })
    };

    return (
        <View style={styles.container}>
            <View>
                <TouchableOpacity // Uploaded image as a button so user can click it 
                    onPress={(event) => {
                        getClickCoordinate(event);
                        processImageColors();
                    }}
                    >
                <Image source={{ uri: imageURI }} style={{ width: 300, height: 200, marginRight: 0, padding: 0}} />
                </TouchableOpacity>
                <Text>Coordinates: ({coordinates.x.toFixed(2)}, {coordinates.y.toFixed(2)})</Text>
            </View>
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