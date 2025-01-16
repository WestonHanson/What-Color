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
    const [message, setMessage] = useState(''); // Error or success message from API
    const [coordinates, setCoordinates] = useState({ x: 0, y: 0 }) // Coordinate variable that will be sent to API

    // Function that gets the coordinates from where user clicks on uploaded image
    const getClickCoordinate = (event) => {
        const { locationX, locationY } = event.nativeEvent;
        setCoordinates({ x: parseFloat(locationX.toFixed(0)), y: parseFloat(locationY.toFixed(0)) });
        console.log(`Clicked at: (${locationX.toFixed(0)}, ${locationY.toFixed(0)})`);
    };

     // Function to process the selected image - sends image to API with coordinates and fetches the result
     const processImageColors = async () => {
        if (!imageURI) {
            setMessage('Please select an image first.');
            return;
        }

        const formData = new FormData(); // Creates form data to send to AIP
        formData.append('image', {
            uri: imageURI,
            type: 'image/jpeg',  // Adjust the type based on the image format
            name: 'image.jpg',
        });
        formData.append('coordinates', JSON.stringify(coordinates))

        try { // Calls API and sends form data
            const response = await fetch("http://192.168.x.x:8000/api/detect_color/", {
                method: "POST",
                body: formData,
            });

            // Log the response to check its contents
            console.log("Response: ");
            console.log(response.data);

            if (response.status === 200) {
                const { message, image_path } = response.data;
                setMessage(message);  // Show the success message from Flask
            }
        } catch (error) {
            setMessage('Error processing the image.');
            console.error(error);
        }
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